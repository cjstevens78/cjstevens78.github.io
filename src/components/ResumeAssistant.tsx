"use client";

import { forwardRef, useState, useRef, useEffect } from "react";
import { config } from "@/config";
import { Bot } from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
};

const GREETING: Message = {
  role: "assistant",
  content: "Hello! I'm an AI assistant Chris built to answer questions about him. Feel free to ask me anything about his work and experience."
};

const ERROR_MESSAGES: Record<string, string> = {
  rate_limited: "You've asked a lot of questions in a short time, so I'm taking a breather. Try again in a minute, or",
  default: "Sorry, I'm not available right now. Please try again later, or"
};

const ResumeAssistant = forwardRef<HTMLInputElement>((props, ref) => {
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const actualInputRef = ref || inputRef;

  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMessage: Message = { role: "user", content: text };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // Send the conversation without the greeting or any error notices.
          messages: newMessages
            .filter((m) => m !== GREETING && !m.isError)
            .map(({ role, content }) => ({ role, content }))
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || typeof data.reply !== "string") {
        throw new Error(data.error || "default");
      }

      setMessages([...newMessages, { role: "assistant", content: data.reply }]);
    } catch (error) {
      const code = error instanceof Error ? error.message : "default";
      setMessages([
        ...newMessages,
        { role: "assistant", content: ERROR_MESSAGES[code] || ERROR_MESSAGES.default, isError: true }
      ]);
    }
    setLoading(false);
  };

  useEffect(() => {
    const chatContainer = chatContainerRef.current;
    if (!chatContainer) return;

    setTimeout(() => {
      const messageElements = Array.from(chatContainer.children).filter(
        (child) => !(child as HTMLElement).classList.contains("italic")
      );
      const lastMessageElement = messageElements[messageElements.length - 1] as HTMLElement | undefined;

      if (lastMessageElement) {
        const lastMessageTop = lastMessageElement.offsetTop;
        const lastMessageHeight = lastMessageElement.clientHeight;
        const chatContainerHeight = chatContainer.clientHeight;

        if (lastMessageHeight > chatContainerHeight) {
          chatContainer.scrollTop = lastMessageTop;
        } else {
          chatContainer.scrollTop = lastMessageTop + lastMessageHeight - chatContainerHeight;
        }
      }
    }, 0);
  }, [messages]);

  return (
    <div className="w-full p-4 border rounded-lg shadow-lg bg-white text-black">
      <div
        ref={chatContainerRef}
        className="h-64 overflow-y-auto p-2 border-b"
        role="log"
        aria-live="polite"
        aria-label="Conversation with the AI assistant"
      >
        {messages.map((msg, index) => (
          <div key={index} className={`my-2 ${msg.role === "user" ? "text-right" : "text-left"}`}>
            <p
              className={`${
                msg.role === "user" ? "bg-blue-200" : msg.isError ? "bg-amber-100 border border-amber-300" : "bg-gray-200"
              } p-2 rounded-lg inline-block`}
            >
              {msg.content}
              {msg.isError && (
                <>
                  {" "}
                  <a href={`mailto:${config.personal.email}`} className="underline text-blue-800">
                    email Chris directly
                  </a>
                  .
                </>
              )}
            </p>
          </div>
        ))}
        {loading && <p className="text-gray-500 italic">Hold tight - thinking...</p>}
      </div>
      <form
        className="mt-2 flex"
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage();
        }}
      >
        <input
          className="w-full flex-1 border p-2 rounded-l-lg"
          value={input}
          ref={actualInputRef}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder="Ask a question..."
          aria-label="Ask the AI assistant a question about Chris"
        />
        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-r-lg" disabled={loading}>
          {loading ? "..." : "Send"}
        </button>
      </form>
      <div className="mt-2 flex items-center">
        <Bot className="w-4 h-4 mr-1" aria-hidden="true" />
        <p>Stuck for ideas? Try &quot;What motivates him?&quot;</p>
      </div>
    </div>
  );
});

ResumeAssistant.displayName = "ResumeAssistant";

export default ResumeAssistant;
