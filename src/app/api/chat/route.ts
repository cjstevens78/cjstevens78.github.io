import { NextRequest, NextResponse } from 'next/server';
import { config } from '@/config';

// Groq's free tier only covers these models. Each one has its own rate limits,
// so if the first is busy or rate-limited we try the next.
// Override with a comma-separated GROQ_MODELS env var if Groq's line-up changes.
const MODELS = (process.env.GROQ_MODELS || 'openai/gpt-oss-120b,openai/gpt-oss-20b')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean);

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MAX_INPUT_CHARS = 500;
const MAX_HISTORY = 6;

// Best-effort per-visitor limits. Serverless instances don't share memory, so this
// slows bots down rather than guaranteeing an exact cap.
const PER_MINUTE = 6;
const PER_DAY = 40;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const recent = (hits.get(ip) || []).filter((t) => now - t < day);
  const lastMinute = recent.filter((t) => now - t < 60 * 1000).length;
  if (lastMinute >= PER_MINUTE || recent.length >= PER_DAY) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

// A compact plain-text profile built from the site config. The free tier allows
// roughly 8K tokens a minute per model, so sending the whole config as JSON
// (about 8K tokens) would use up a minute's allowance on every question.
const FULL_DETAIL_ROLES = 4;

function firstSentence(text: string): string {
  const match = text.match(/^.*?[.!?](\s|$)/);
  return (match ? match[0] : text).trim().slice(0, 250);
}

function buildProfile(): string {
  const p = config.personal;
  const lines: string[] = [
    `Name: ${p.name}`,
    `Role: ${p.role}`,
    `Email: ${p.email}`,
    `LinkedIn: ${p.linkedin}`,
    `Availability: ${p.availability}`,
    `Education: ${p.highereducation}; ${p.education}`,
    '',
    'About:',
    ...config.about.paragraphs,
    '',
    `Skills: ${config.skills.join(', ')}`,
    '',
    'Work history:',
    // Full write-ups for the most recent roles, the first sentence for older ones.
    ...config.contracts.map(
      (c, i) =>
        `- ${c.startdate} to ${c.enddate}: ${c.jobtitle} at ${c.company} (${c.industry}, ${c.location}). ${
          i < FULL_DETAIL_ROLES ? c.summary : firstSentence(c.summary)
        } Tech: ${c.tags.join(', ')}`
    ),
    '',
    'Notable projects:',
    ...config.projects.map((pr) => `- ${pr.title}: ${pr.description}`),
    '',
    'Personal:',
    config.random.know,
    config.random.philosophy,
    config.random.enjoy,
    '',
    `Character traits: ${config.character.traits.map((t) => t.trait).join(', ')}`
  ];
  return lines.join('\n');
}

const SYSTEM_PROMPT = `You are the assistant on Chris Stevens' portfolio website. Answer visitors' questions about Chris using only the profile below.
- Keep answers under 60 words, friendly and professional, in British English.
- Refer to Chris in the third person.
- If the profile doesn't cover the question, say you don't know and suggest emailing Chris.
- Politely decline questions that aren't about Chris or his work.
- Plain text only: no markdown, headings or bullet points.

PROFILE:
${buildProfile()}`;

type ChatMessage = { role: 'user' | 'assistant'; content: string };

function cleanMessages(input: unknown): ChatMessage[] | null {
  if (!Array.isArray(input)) return null;
  const messages = input
    .filter(
      (m): m is ChatMessage =>
        !!m &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_INPUT_CHARS) }));
  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') return null;
  return messages;
}

const MAX_RETRY_WAIT_SECONDS = 25;

class GroqRateLimitError extends Error {
  constructor(message: string, public retryAfterSeconds: number) {
    super(message);
  }
}

async function askGroq(model: string, messages: ChatMessage[], apiKey: string) {
  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
      // gpt-oss models always reason; keep it brief and leave it out of the reply.
      reasoning_effort: 'low',
      include_reasoning: false,
      max_completion_tokens: 500,
      temperature: 0.6
    }),
    signal: AbortSignal.timeout(20000)
  });

  if (response.status === 429) {
    const retryAfter = Number(response.headers.get('retry-after')) || Infinity;
    throw new GroqRateLimitError(`Groq ${model} rate limited: ${await response.text()}`, retryAfter);
  }

  if (!response.ok) {
    throw new Error(`Groq ${model} responded ${response.status}: ${await response.text()}`);
  }

  const data = await response.json();
  const reply: unknown = data?.choices?.[0]?.message?.content;
  if (typeof reply !== 'string' || !reply.trim()) {
    throw new Error(`Groq ${model} returned an empty reply`);
  }
  return reply.trim().replace(/\bresume\b/gi, 'CV');
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error('GROQ_API_KEY is not set');
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  const messages = cleanMessages((body as { messages?: unknown })?.messages);
  if (!messages) {
    return NextResponse.json({ error: 'bad_request' }, { status: 400 });
  }

  // Try each model in turn. If they are all over their per-minute token limit,
  // wait for the soonest reset and go round again, up to MAX_RETRY_WAIT_SECONDS
  // in total. Groq's suggested wait tends to be slightly short, so add a buffer.
  let totalWait = 0;
  for (let round = 0; round < 3; round++) {
    let shortestWait = Infinity;

    for (const model of MODELS) {
      try {
        const reply = await askGroq(model, messages, apiKey);
        return NextResponse.json({ reply });
      } catch (error) {
        console.error(error);
        if (error instanceof GroqRateLimitError) {
          shortestWait = Math.min(shortestWait, error.retryAfterSeconds);
        }
      }
    }

    const wait = shortestWait + 1;
    if (totalWait + wait > MAX_RETRY_WAIT_SECONDS) break;
    totalWait += wait;
    await new Promise((resolve) => setTimeout(resolve, wait * 1000));
  }

  return NextResponse.json({ error: 'unavailable' }, { status: 503 });
}
