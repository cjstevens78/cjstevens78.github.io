export const blogPosts = [
  {
    "title": "AI-Generated UI and Accessibility: Trust, but Verify",
    "slug": "ai-generated-ui-accessibility",
    "date": "2026-11-18",
    "author": "Chris Stevens",
    "tags": ["accessibility", "ai tools", "a11y", "front-end"],
    "content": [
      {
        "type": "paragraph",
        "text": "AI tools can now produce a working component, a full page layout, or even a whole prototype from a sentence or a screenshot. As someone who cares a great deal about accessibility, I find that both exciting and a little worrying. These tools learned from the web as it is, not as it should be, and the web as it is has a lot of `div`s with click handlers on them."
      },
      {
        "type": "paragraph",
        "text": "In my experience, AI-generated front-end code is usually fine on the basics and unreliable on the details. You will often get a sensible heading structure and alt attributes on images. What you will not reliably get is everything that only shows up when someone actually uses the interface with a keyboard or a screen reader. The problems I see most often:"
      },
      {
        "type": "list",
        "items": [
          "**Clickable `div`s and `span`s** instead of real `button` and `a` elements, so they cannot be reached or activated from the keyboard.",
          "**ARIA used as decoration**: `role` and `aria-*` attributes added because they look thorough, sometimes contradicting the native semantics of the element.",
          "**Missing focus management** in modals, menus and drawers: focus is not moved in, not trapped and not returned when the component closes.",
          "**Alt text that describes the file, not the purpose**, such as 'image of logo' on a link that should be announced as 'Home'.",
          "**Colour contrast that looks fine on a designer's monitor** but fails WCAG once you measure it, particularly for grey placeholder and helper text.",
          "**Form errors that are only shown visually**, with no `aria-describedby` or live region to announce them."
        ]
      },
      {
        "type": "paragraph",
        "text": "The fix is not to stop using the tools. It is to bring the same discipline you would bring to any code you did not write yourself. Start by asking for it: prompts that say 'use semantic HTML, native elements over ARIA, and make every interaction keyboard accessible' produce noticeably better output than prompts that only describe the visuals. If your tool supports a project instructions file, put your accessibility standards there so you do not have to repeat them every time."
      },
      {
        "type": "paragraph",
        "text": "Then verify. Automated checks catch a useful share of problems, so run them: `eslint-plugin-jsx-a11y` in your editor, `jest-axe` in your unit tests, and axe or Lighthouse against the rendered page. AI assistants are good at fixing what these tools report, too. Paste in an axe violation and you will usually get a sensible fix with an explanation."
      },
      {
        "type": "paragraph",
        "text": "But automated tools only see part of the picture, and AI review has the same blind spot: neither of them actually uses the interface. Unplug your mouse and tab through the page. Turn on VoiceOver or NVDA and listen to what is announced. Zoom to 200% and check nothing overlaps. Ten minutes of manual testing will find problems that no linter or language model will."
      },
      {
        "type": "paragraph",
        "text": "Used well, AI can make accessible development easier than it has ever been: it can explain WCAG criteria in plain language, suggest the right ARIA pattern for a complex widget, or retrofit labels across an old codebase in minutes. Used carelessly, it can produce inaccessible interfaces faster than ever. The difference is whether a human who understands accessibility is still checking the result."
      }
    ]
  },
  {
    "title": "Reviewing AI-Written Code Like a Pull Request from a New Colleague",
    "slug": "reviewing-ai-written-code",
    "date": "2026-10-29",
    "author": "Chris Stevens",
    "tags": ["ai tools", "code review", "typescript", "best practices"],
    "content": [
      {
        "type": "paragraph",
        "text": "The most useful mental model I have found for working with AI coding tools is to treat everything they produce as a pull request from a capable new colleague. They are quick, they know a lot of APIs, and they write tidy code. They also do not know your codebase's history, they occasionally misunderstand the task, and they sound equally confident whether they are right or wrong. You would not merge that colleague's work without reading it, and the same applies here."
      },
      {
        "type": "paragraph",
        "text": "The good news is that the review habits we already have carry straight over. When I review AI-written front-end code, these are the things I check first:"
      },
      {
        "type": "list",
        "items": [
          "**Does it do what I asked, and only that?** Assistants sometimes 'improve' nearby code you did not mention. Unrequested changes are where surprises hide.",
          "**Do the APIs actually exist?** Invented functions, props and config options are less common than they used to be, but they still turn up, especially for libraries that changed recently.",
          "**Is it current for my versions?** Training data contains years of older examples. Next.js, React and many other libraries have changed their recommended patterns, so check that the code matches the version in your `package.json`.",
          "**Are the types honest?** Watch for `any`, unnecessary type assertions and non-null `!` operators that quietly silence the compiler instead of handling the case.",
          "**Are errors handled, or just caught?** An empty `catch` or a `console.error` is not error handling.",
          "**Is it secure?** Look closely at anything touching user input, `dangerouslySetInnerHTML`, environment variables, or API routes that call third-party services."
        ]
      },
      {
        "type": "paragraph",
        "text": "Tooling does a lot of the heavy lifting. Strict TypeScript, ESLint and a decent test suite catch many of these issues automatically, and they work just as well on AI output as on human output. Better still, agentic tools can run them for you: asking an agent to 'make the change, then run the type checker, linter and tests, and fix anything that fails' turns a single guess into a short feedback loop. I now ask for that by default."
      },
      {
        "type": "paragraph",
        "text": "Size matters too. A focused 30-line diff is easy to review properly, while a 600-line change touching fifteen files tends to get skimmed. Breaking work into small, well-defined steps gives better results from the tool and makes reviewing it practical. It is the same advice we give about human pull requests, for the same reasons."
      },
      {
        "type": "paragraph",
        "text": "Finally, make sure you understand the code before you ship it. If an assistant has produced something that works but you could not explain how, ask it to walk you through the change, or rewrite the part you do not understand yourself. You are the one who will be debugging it at 5pm on a Friday, and 'the AI wrote it' is not a satisfying answer for a colleague or a client."
      }
    ]
  },
  {
    "title": "Giving AI Coding Tools the Context They Need",
    "slug": "ai-coding-tools-context",
    "date": "2026-10-08",
    "author": "Chris Stevens",
    "tags": ["ai tools", "productivity", "web development", "prompting"],
    "content": [
      {
        "type": "paragraph",
        "text": "When an AI coding tool gives a poor answer, the cause is usually not the model. It is missing context. The tool does not know that your team uses Tailwind rather than CSS modules, that you are on the App Router, that the design system already has a `Button` component, or that the client needs to support older browsers. It fills those gaps with the most common answer from the internet, which is often not the right one for your project."
      },
      {
        "type": "paragraph",
        "text": "The tools have changed a lot here. Early assistants worked one file at a time and relied on whatever you pasted in. Modern agentic tools can search a repository, read related files, run commands and check their own work, so they can gather much of the context themselves. They still benefit enormously from being pointed in the right direction, though, and a few habits make a big difference."
      },
      {
        "type": "paragraph",
        "text": "**Write a project instructions file.** Most AI coding tools now read a markdown file from the root of your repository with project-level guidance. Mine covers the framework and versions, how to run the dev server, tests and linting, folder conventions, styling approach, accessibility expectations and anything the tool should never do, such as committing directly to the main branch. It takes half an hour to write and pays for itself within a day."
      },
      {
        "type": "paragraph",
        "text": "**Describe the goal, not just the change.** 'Add a loading state to the contact form' will get you a spinner. 'Users are double-submitting the contact form on slow connections; stop that and make the in-progress state clear to screen reader users' gets you a disabled button, a guard against duplicate requests and an `aria-live` announcement. The extra sentence of context changes the solution."
      },
      {
        "type": "paragraph",
        "text": "**Point at examples.** Saying 'build this the same way as `ContractsDisplay.tsx`' is the fastest way to get code that fits in with the rest of your codebase. Existing code is the best style guide you have."
      },
      {
        "type": "paragraph",
        "text": "**Share the real error.** Paste the full error message, stack trace or failing test output rather than summarising it. Details you might strip out as noise, such as file paths, version numbers or a line about Node versions, are often exactly what the tool needs."
      },
      {
        "type": "paragraph",
        "text": "**Say what done looks like.** 'Done means the type check, lint and production build all pass' gives an agent something concrete to check against, rather than stopping as soon as the code looks plausible."
      },
      {
        "type": "paragraph",
        "text": "None of this is really new. It is the same context you would give a contractor joining your project on their first day. The difference is that AI tools take you at your word immediately, so the quality of what you put in shows up straight away in what you get back. Time spent writing a good brief is rarely wasted, whoever the brief is for."
      }
    ]
  },
  {
    "title": "Level Up Your Web: Discovering the A11Y Project",
    "slug": "a11y-project-discovery",
    "date": "2024-10-27",
    "author": "Chris Stevens",
    "tags": ["accessibility", "a11y", "web development", "inclusive design"],
      "content": [
      {
        "type": "paragraph",
        "text": "In today's digital world, the internet is more than just cat videos and online shopping; it's a vital tool for communication, education, and access to information. But what happens when a significant portion of the population can't fully participate? That's where accessibility, often shortened to a11y (a clever numeronym where 11 represents the eleven letters between 'a' and 'y'), comes in. And at the forefront of championing web accessibility is the incredible A11Y Project."
      },
      {
        "type": "paragraph",
        "text": "The A11Y Project isn't a single entity but a vibrant, collaborative community of developers, designers, writers, and accessibility advocates. Their shared mission? To make the web more accessible to everyone, regardless of disability. They believe that accessibility isn't just a technical requirement; it's a fundamental human right."
      },
      {
        "type": "paragraph",
        "text": "So, what exactly *is* web accessibility? It's about designing and developing websites that can be used by people with a wide range of disabilities, including visual, auditory, motor, cognitive, and neurological impairments. This might involve ensuring proper use of semantic HTML, providing alternative text for images, offering keyboard navigation, and designing with sufficient color contrast."
      },
      {
        "type": "paragraph",
        "text": "The A11Y Project provides a treasure trove of resources to help you on your accessibility journey. Whether you're a seasoned developer or just starting out, their website (a11yproject.com) is a goldmine of information. Here are just a few highlights:"
      },
      {
        "type": "list",
        "items": [
          "**The A11y Style Guide:** This comprehensive guide offers practical advice and best practices for creating accessible web content. It covers everything from writing clear and concise content to designing accessible forms and interactive elements.",
          "**Checklist and Tools:** The project provides handy checklists and tools to help you evaluate the accessibility of your website. These resources can guide you through the process of identifying and fixing accessibility issues.",
          "**Community and Support:** The A11Y Project fosters a welcoming and supportive community where you can connect with other accessibility enthusiasts, ask questions, and share your knowledge. Their Slack channel and social media presence are great places to engage with the community.",
          "**Articles and Blog Posts:** The project publishes a wealth of articles and blog posts on various accessibility topics, keeping you up-to-date with the latest trends and best practices."
        ]
      },
      {
        "type": "paragraph",
        "text": "Why should you care about web accessibility? Beyond the ethical imperative of inclusivity, there are also practical benefits. Accessible websites are often better for everyone, not just people with disabilities. For example, clear and well-structured content benefits all users, regardless of their abilities. Improved navigation makes websites easier to use for everyone. And, increasingly, accessibility is becoming a legal requirement in many jurisdictions."
      },
      {
        "type": "paragraph",
        "text": "Getting started with accessibility might seem daunting, but the A11Y Project makes it approachable. They break down complex concepts into digestible chunks and provide practical examples to illustrate best practices. They emphasize a progressive approach, encouraging you to start with small changes and gradually improve the accessibility of your website over time."
      },
      {
        "type": "paragraph",
        "text": "The A11Y Project reminds us that the web is for everyone. By embracing accessibility, we can create a more inclusive and equitable digital world where everyone can participate and thrive. So, take some time to explore the A11Y Project website and join the movement to make the web a better place for all. Your users will thank you for it."
      }
    ]
    },
    {
      "title": "Semantic HTML: The Foundation of Accessible Web Design",
      "slug": "semantic-html-accessibility",
      "date": "2023-05-15",
      "author": "Chris Stevens",
      "tags": ["accessibility", "html", "semantic web"],
      "content": [
        {
          "type": "paragraph",
          "text": "Semantic HTML is the bedrock of accessible web design. It's about using HTML elements for their intended purpose, providing meaning and structure to your content. This not only benefits search engines but, more importantly, assistive technologies used by people with disabilities."
        },
        {
          "type": "paragraph",
          "text": "For example, instead of using a `<div>` styled to look like a heading, use `<h1>` to `<h6>` for headings.  Use `<nav>` for navigation sections, `<article>` for independent content pieces, and `<aside>` for related but separate information.  This provides screen readers with the necessary context to understand the page structure."
        },
        {
          "type": "paragraph",
          "text": "Key benefits include improved screen reader navigation, better SEO, and easier maintenance.  Start by reviewing your existing HTML and replacing generic `<div>` and `<span>` elements with more meaningful semantic tags."
        }
      ]
    },
    {
      "title": "ARIA Attributes: Bridging the Gap in Web Accessibility",
      "slug": "aria-attributes-accessibility",
      "date": "2023-11-02",
      "author": "Chris Stevens",
      "tags": ["accessibility", "aria", "web development"],
      "content": [
        {
          "type": "paragraph",
          "text": "ARIA (Accessible Rich Internet Applications) attributes enhance accessibility for dynamic content and complex widgets.  They provide additional semantic information to assistive technologies, filling in the gaps where standard HTML might fall short."
        },
        {
          "type": "paragraph",
          "text": "Use ARIA judiciously.  Only use it when native HTML elements can't provide the necessary semantic information.  Common use cases include dynamic content updates, custom UI components, and complex web applications.  Focus on `role` attributes to define the purpose of elements, `aria-label` or `aria-labelledby` to provide accessible names, and `aria-describedby` to provide additional descriptions."
        }
      ]
    },
    {
      "title": "Keyboard Navigation: Building Accessible Interactions",
      "slug": "keyboard-navigation-accessibility",
      "date": "2022-08-19",
      "author": "Chris Stevens",
      "tags": ["accessibility", "keyboard navigation", "web development"],
      "content": [
        {
          "type": "paragraph",
          "text": "A significant number of users rely on keyboard navigation, either due to motor impairments or personal preference.  Ensuring your website is fully keyboard accessible is crucial."
        },
        {
          "type": "paragraph",
          "text": "Test your website thoroughly using only the keyboard (Tab, Enter, Arrow keys).  Make sure all interactive elements, such as links, buttons, and form fields, are reachable and usable.  Pay attention to focus indicators, ensuring they are visible and clearly show which element has focus.  Avoid keyboard traps, where users get stuck in a section of the page and can't navigate out."
        }
      ]
    },
    {
      "title": "Accessible Forms: Best Practices and Common Pitfalls",
      "slug": "accessible-forms",
      "date": "2024-03-08",
      "author": "Chris Stevens",
      "tags": ["accessibility", "forms", "web development"],
      "content": [
        {
          "type": "paragraph",
          "text": "Forms are essential for user interaction, but they can also be a major accessibility barrier. When not properly implemented, forms can prevent users with disabilities from completing crucial tasks like signing up, making purchases, or submitting information. This is why understanding and implementing accessible form design is a fundamental skill for any web developer."
        },
        {
          "type": "paragraph",
          "text": "The foundation of accessible form design starts with proper HTML structure. Semantic HTML elements like `<form>`, `<fieldset>`, `<legend>`, and `<label>` aren't just tags – they're powerful tools that communicate form structure and relationships to assistive technologies. Each form control should be properly labeled using the `<label>` element with a 'for' attribute that matches the input's ID. This creates a programmatic association that screen readers can understand and allows users to click the label to focus the input."
        },
        {
          "type": "list",
          "items": [
            "Use `<label>` elements to associate labels with form fields.  This is crucial for screen readers.",
            "Provide clear and concise instructions for each field.",
            "Use appropriate input types (e.g., `type=\"email\"`, `type=\"tel\"`).",
            "Group related form fields using `<fieldset>` and `<legend>`.",
            "Provide error messages that are clear, specific, and programmatically associated with the relevant field.",
            "Ensure that form fields have sufficient color contrast.",
            "Avoid using placeholder text as a substitute for labels."
          ]
        },
        {
          "type": "paragraph",
          "text": "Error handling is another critical aspect of form accessibility. When users make mistakes, they need to know what went wrong and how to fix it. Error messages should be clear, specific, and programmatically associated with the relevant form field using `aria-describedby`. Visual indicators of errors should not rely solely on color – use icons, text, and other visual cues to ensure the message is clear to all users, including those with color blindness. Additionally, error messages should appear in real-time when possible, rather than waiting for form submission, giving users immediate feedback about their input."
        },
        {
          "type": "paragraph",
          "text": "Form validation and feedback mechanisms need careful consideration. Client-side validation can provide immediate feedback, but it should never be the only line of defense. Server-side validation is essential, and the responses need to be equally accessible. Success messages should be announced to screen reader users, potentially using ARIA live regions. Required fields should be clearly indicated both visually and programmatically using the 'required' attribute and appropriate visual indicators. The goal is to create a form that guides users through the completion process while accommodating different abilities and interaction methods."
        },
        {
          "type": "paragraph",
          "text": "Finally, consider the overall form layout and design. Long forms should be broken into manageable sections using `<fieldset>` and `<legend>` to group related fields. The tab order should be logical and follow the visual layout of the form. Provide clear instructions at the beginning of the form about required fields, time limits (if any), and what information users need to have ready. Remember that some users may need more time to complete forms, so avoid unnecessary time limits or provide clear ways to extend them. By following these practices and regularly testing with various assistive technologies, you can create forms that are truly accessible to all users."
        }
      ]
    },
    {
      "title": "Image Accessibility: Writing Effective Alt Text",
      "slug": "image-accessibility-alt-text",
      "date": "2023-01-22",
      "author": "Chris Stevens",
      "tags": ["accessibility", "images", "alt text"],
      "content": [
        {
          "type": "paragraph",
          "text": "Alternative text (alt text) is essential for making images accessible to people who can't see them.  Screen readers read alt text aloud, providing users with a description of the image."
        },
        {
          "type": "paragraph",
          "text": "Write alt text that is concise, descriptive, and contextually relevant.  Describe the image's content and purpose.  If the image is purely decorative, use an empty alt attribute (`alt=\"\"`).  Avoid keyword stuffing.  If an image is complex, consider providing a longer description using `aria-describedby` or a separate text description."
        }
      ]
    },
    {
      "title": "Color Contrast and Accessibility: Choosing Accessible Color Palettes",
      "slug": "color-contrast-accessibility",
      "date": "2022-09-05",
      "author": "Chris Stevens",
      "tags": ["accessibility", "color contrast", "design"],
      "content": [
        {
          "type": "paragraph",
          "text": "Sufficient color contrast between text and background is crucial for users with low vision.  WCAG (Web Content Accessibility Guidelines) defines specific contrast ratios that must be met."
        },
        {
          "type": "paragraph",
          "text": "Use online color contrast checkers to verify that your color choices meet WCAG requirements.  Pay attention to the contrast between text and background, as well as the contrast between interactive elements and their background.  Consider offering high contrast themes for users who need them."
        }
      ]
    },
    {
      "title": "Testing for Accessibility: Tools and Techniques",
      "slug": "accessibility-testing",
      "date": "2024-06-18",
      "author": "Chris Stevens",
      "tags": ["accessibility", "testing", "web development"],
      "content": [
        {
          "type": "paragraph",
          "text": "Testing is an integral part of ensuring web accessibility.  Use a combination of automated tools and manual testing techniques."
        },
        {
          "type": "paragraph",
          "text": "Automated tools, such as WAVE and axe, can identify many common accessibility issues.  However, they can't catch everything.  Manual testing, using a keyboard and screen reader, is essential for identifying issues that automated tools might miss.  Involve people with disabilities in your testing process to get valuable feedback."
        }
      ]
    },
    {
      "title": "Accessibility and Performance: Balancing User Experience",
      "slug": "accessibility-performance",
      "date": "2023-02-28",
      "author": "Chris Stevens",
      "tags": ["accessibility", "performance", "web development"],
      "content": [
        {
          "type": "paragraph",
          "text": "Some developers worry that implementing accessibility features might negatively impact website performance.  However, this is often not the case.  In many instances, accessibility best practices align with performance best practices."
        },
        {
          "type": "paragraph",
          "text": "For example, using semantic HTML can improve both accessibility and SEO, which can lead to better performance.  Optimizing images for accessibility (by providing alt text) also means optimizing images for file size, which improves page load times.  Focus on writing clean, efficient code, and you'll likely find that accessibility and performance go hand in hand."
        }
      ]
    },
    {
      "title": "Accessibility in React: Building Accessible Components and Applications",
      "slug": "accessibility-react",
      "date": "2024-07-12",
      "author": "Chris Stevens",
      "tags": ["accessibility", "react", "javascript"],
      "content": [
        {
          "type": "paragraph",
          "text": "React has revolutionized how we build web applications, but with great power comes great responsibility. As React developers, we must ensure our applications are accessible to all users, including those who rely on assistive technologies. The good news is that React's component-based architecture actually makes it easier to implement and maintain accessibility features when done correctly."
        },
        {
          "type": "paragraph",
          "text": "The foundation of accessible React development starts with semantic HTML. Just because we're working with JSX doesn't mean we should forget HTML best practices. In fact, React's virtual DOM makes it even more important to use the right semantic elements. Instead of div-soup, use semantic elements like `<nav>`, `<main>`, `<article>`, `<section>`, and `<aside>`. These elements provide crucial context to assistive technologies and improve the overall structure of your application. Remember, a `<button>` element with proper keyboard handling is always better than a `<div>` with an onClick event."
        },
        {
          "type": "paragraph",
          "text": "ARIA attributes play a crucial role in React applications, especially for dynamic content and custom components. React's JSX syntax makes it straightforward to add ARIA attributes, but there are some gotchas to watch out for. For example, instead of `aria-label`, you need to use `aria-label={string}` in JSX. When state changes affect content visibility or functionality, make sure to update relevant ARIA attributes accordingly. Use `aria-live` regions to announce dynamic content changes, `aria-expanded` for collapsible sections, and `aria-selected` for tabbed interfaces. The `@react-aria` library from Adobe provides excellent React hooks for complex ARIA implementations."
        },
        {
          "type": "list",
          "items": [
            "Use `eslint-plugin-jsx-a11y` to catch common accessibility issues during development",
            "Implement keyboard navigation with focus management using `useRef` and `focus()`",
            "Utilize React's `useEffect` to manage focus when content changes dynamically",
            "Consider using established component libraries like `@reach/ui` or `@chakra-ui` that prioritize accessibility",
            "Test components with screen readers and keyboard navigation regularly",
            "Implement skip links for keyboard users to bypass repetitive content",
            "Use React.Fragment to avoid unnecessary DOM elements while maintaining semantic structure"
          ]
        },
        {
          "type": "paragraph",
          "text": "Focus management is particularly challenging in React applications, especially with single-page applications (SPAs). When content updates dynamically, we need to ensure that focus is managed appropriately. This might mean returning focus to a trigger button after closing a modal, moving focus to new content after a route change, or maintaining a logical tab order in a complex form. React's `useRef` hook combined with the `focus()` method is your friend here. For route changes, consider using a focus management library like `react-focus-lock` or implementing a focus management system using React Router's hooks."
        },
        {
          "type": "paragraph",
          "text": "Forms in React require special attention to accessibility. While controlled components are the React way, we need to ensure they work well with assistive technologies. Use the `htmlFor` attribute (React's version of 'for') to associate labels with form controls. Implement proper error handling that announces errors to screen readers using `aria-invalid` and `aria-describedby`. Consider using form libraries like Formik or React Hook Form, but verify they produce accessible markup and handle keyboard interactions appropriately. Remember to maintain state for both the form data and any error messages that need to be communicated to assistive technologies."
        },
        {
          "type": "paragraph",
          "text": "Testing accessibility in React applications should be an integral part of your development process. Tools like Jest and React Testing Library encourage testing that mirrors how users actually interact with your application. React Testing Library's queries like `getByRole` and `getByLabelText` help ensure your components are accessible by default. Consider implementing automated accessibility testing using tools like `jest-axe` for unit tests and Cypress with `cypress-axe` for end-to-end testing. Regular manual testing with screen readers like VoiceOver or NVDA is also essential, as automated tools can't catch everything."
        }
      ]
    }
  ];
