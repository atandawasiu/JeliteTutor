import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";
import {
  ArrowUp,
  BookOpenText,
  BrainCircuit,
  Check,
  Compass,
  Copy,
  Lightbulb,
  LogIn,
  RotateCcw,
  Sparkles,
  Square,
  Target,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useEliteAiChat, type ChatMessage } from "@/hooks/useEliteAiChat";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/chat")({
  component: ChatPage,
});

const capabilities: { icon: LucideIcon; title: string; copy: string }[] = [
  {
    icon: BrainCircuit,
    title: "Explain any question",
    copy: "Step-by-step working, not just the final answer",
  },
  {
    icon: Target,
    title: "Plan your preparation",
    copy: "A weekly plan built around your subjects and exam date",
  },
  {
    icon: Compass,
    title: "Admission guidance",
    copy: "Courses, cut-off marks and subject combinations",
  },
  {
    icon: BookOpenText,
    title: "Revise faster",
    copy: "Summary notes and practice prompts for any topic",
  },
];

const starters: { icon: LucideIcon; prompt: string }[] = [
  {
    icon: Lightbulb,
    prompt: "Explain the law of conservation of energy with a JAMB-style example",
  },
  {
    icon: Target,
    prompt: "Build me a 4-week JAMB study plan for Physics, Chemistry and Biology",
  },
  {
    icon: Compass,
    prompt: "What subject combination do I need for Computer Science at UNILAG?",
  },
  {
    icon: BookOpenText,
    prompt: "Give me 5 practice questions on simultaneous equations with solutions",
  },
];

const markdownClass =
  "text-sm leading-relaxed [&_p]:my-1.5 [&_ul]:my-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-0.5 [&_strong]:font-semibold [&_h1]:my-2 [&_h1]:font-display [&_h1]:text-base [&_h1]:font-bold [&_h2]:my-2 [&_h2]:font-display [&_h2]:text-base [&_h2]:font-semibold [&_h3]:my-1.5 [&_h3]:font-semibold [&_code]:rounded [&_code]:bg-background/70 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.85em] [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-background [&_pre]:p-3 [&_blockquote]:border-l-2 [&_blockquote]:border-primary/40 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_table]:my-2 [&_table]:w-full [&_th]:text-left [&_th]:font-semibold [&_td]:py-1";

function ChatPage() {
  const { user, loading: authLoading } = useAuth();
  const { messages, loading, send, stop, clear } = useEliteAiChat();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 176)}px`;
  }, [input]);

  const submitPrompt = async (raw: string) => {
    const text = raw.trim();
    if (!text || loading) return;
    if (!user) {
      toast.error("Sign in to chat with Elite AI");
      return;
    }
    setInput("");
    await send(text);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void submitPrompt(input);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    // Enter confirms CJK composition instead of sending while an IME is active.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    void submitPrompt(input);
  };

  const composerDisabled = authLoading || !user || loading;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="grid gap-6 lg:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)] xl:gap-8">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" />
              Elite AI
            </span>
            <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-foreground text-balance sm:text-3xl">
              Your AI study assistant
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              Ask about any topic, past question or admission requirement. Elite AI walks you
              through the reasoning step by step.
            </p>

            <ul className="mt-6 hidden flex-col gap-4 lg:flex">
              {capabilities.map((capability) => (
                <li key={capability.title} className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <capability.icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">
                      {capability.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      {capability.copy}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section
          aria-label="Chat with Elite AI"
          className="flex min-h-[34rem] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:h-[calc(100dvh-9.5rem)] lg:max-h-[52rem] lg:min-h-[38rem]"
        >
          <header className="flex items-center justify-between gap-3 border-b border-border bg-secondary/40 px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Sparkles className="size-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-foreground">
                  Elite AI
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  AI study assistant · explains step by step
                </p>
              </div>
            </div>
            {messages.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clear}
                className="shrink-0 gap-1.5 text-muted-foreground"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                New chat
              </Button>
            ) : null}
          </header>

          <p role="status" aria-live="polite" className="sr-only">
            {loading ? "Elite AI is writing a reply" : ""}
          </p>

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6"
          >
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Sparkles className="size-6" aria-hidden="true" />
                </span>
                <h2 className="mt-3.5 font-display text-lg font-bold text-foreground text-balance sm:text-xl">
                  Ask Elite AI anything about your exam prep
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                  Work through a past question, get a weekly study plan, or check the subject
                  combination for your dream course.
                </p>
                <ul className="mt-6 grid w-full max-w-2xl gap-2.5 sm:grid-cols-2">
                  {starters.map((starter) => (
                    <li key={starter.prompt}>
                      <button
                        type="button"
                        onClick={() => void submitPrompt(starter.prompt)}
                        disabled={composerDisabled}
                        className="group flex h-full w-full items-start gap-3 rounded-xl border border-border bg-background p-3 text-left transition-colors hover:border-primary/40 hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                          <starter.icon className="size-4" aria-hidden="true" />
                        </span>
                        <span className="text-sm font-medium leading-snug text-foreground">
                          {starter.prompt}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <ul className="flex flex-col gap-5">
                {messages.map((message, index) => (
                  <ChatBubble key={index} message={message} />
                ))}
                {loading ? (
                  <li className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex gap-1" aria-hidden="true">
                      {[0, 1, 2].map((dot) => (
                        <span
                          key={dot}
                          className="size-1.5 animate-bounce rounded-full bg-primary/70"
                          style={{ animationDelay: `${dot * 120}ms`, animationDuration: "0.9s" }}
                        />
                      ))}
                    </span>
                    Elite AI is thinking…
                  </li>
                ) : null}
              </ul>
            )}
          </div>

          {!user && !authLoading ? (
            <div className="flex flex-col gap-3 border-t border-border bg-secondary/50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="flex items-center gap-2 text-sm text-foreground">
                <LogIn className="size-4 shrink-0 text-primary" aria-hidden="true" />
                Sign in to start chatting with Elite AI.
              </p>
              <div className="flex shrink-0 gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link to="/login">Log in</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/signup">Create free account</Link>
                </Button>
              </div>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="border-t border-border bg-card px-4 py-3 sm:px-6">
            <label htmlFor="chat-composer" className="sr-only">
              Message Elite AI
            </label>
            <div className="flex items-end gap-2 rounded-2xl border border-border bg-background p-2 transition-colors focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-ring">
              <Textarea
                ref={textareaRef}
                id="chat-composer"
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                disabled={composerDisabled}
                placeholder={
                  user
                    ? "Ask a question, paste a past question, or request a study plan…"
                    : "Sign in to message Elite AI…"
                }
                className="max-h-44 min-h-11 flex-1 resize-none border-0 bg-transparent px-2 py-2.5 text-base shadow-none focus-visible:ring-0 sm:text-sm"
              />
              {loading ? (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={stop}
                  aria-label="Stop generating"
                  className="shrink-0 rounded-xl"
                >
                  <Square className="size-3.5" aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  size="icon"
                  disabled={composerDisabled || !input.trim()}
                  aria-label="Send message"
                  className="shrink-0 rounded-xl"
                >
                  <ArrowUp className="size-4.5" aria-hidden="true" />
                </Button>
              )}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Elite AI can make mistakes — double-check workings before your exam. Press Enter to
              send, Shift + Enter for a new line.
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Couldn't copy that reply");
    }
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}
    >
      {!isUser ? (
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Sparkles className="size-4" aria-hidden="true" />
        </span>
      ) : null}

      <div className={cn("min-w-0", isUser ? "max-w-[85%]" : "max-w-[90%] flex-1")}>
        <div
          className={cn(
            "text-sm",
            isUser
              ? "whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-2.5 leading-relaxed text-primary-foreground"
              : cn(markdownClass, "rounded-2xl rounded-bl-md border border-border bg-secondary/60 px-4 py-3"),
          )}
        >
          {isUser ? message.content : <ReactMarkdown>{message.content || "…"}</ReactMarkdown>}
        </div>
        {!isUser ? (
          <button
            type="button"
            onClick={() => void copy()}
            className="mt-1.5 inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            {copied ? (
              <Check className="size-3.5 text-primary" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy reply"}
          </button>
        ) : null}
      </div>
    </motion.li>
  );
}
