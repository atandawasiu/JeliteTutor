import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

export type ChatMessage = { role: "user" | "assistant"; content: string };

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
const MAX_HISTORY = 60;

const historyKey = (userId?: string) => `elite-ai-page-${userId ?? "anon"}`;

/**
 * Streaming chat against the `ai-chat` edge function, shared by the full-page
 * assistant. History is kept per signed-in user so a replying session survives
 * reloads on the same device.
 */
export function useEliteAiChat() {
  const { user, session } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const loadedUserId = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (loadedUserId.current === user?.id) return;
    loadedUserId.current = user?.id;
    try {
      const raw = localStorage.getItem(historyKey(user?.id));
      const parsed = raw ? (JSON.parse(raw) as ChatMessage[]) : [];
      setMessages(Array.isArray(parsed) ? parsed : []);
    } catch {
      setMessages([]);
    }
  }, [user?.id]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  const persist = useCallback(
    (next: ChatMessage[]) => {
      try {
        localStorage.setItem(historyKey(user?.id), JSON.stringify(next.slice(-MAX_HISTORY)));
      } catch {
        // Storage can be unavailable in private browsing; the chat still works in memory.
      }
    },
    [user?.id],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    try {
      localStorage.removeItem(historyKey(user?.id));
    } catch {
      // ignore
    }
  }, [user?.id]);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || loading) return;

      const userMessage: ChatMessage = { role: "user", content: text };
      const base = messages;
      const requestMessages = [...base, userMessage];
      setMessages(requestMessages);
      persist(requestMessages);
      setLoading(true);

      const controller = new AbortController();
      abortRef.current = controller;
      const authToken = session?.access_token ?? SUPABASE_ANON_KEY;

      try {
        const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
            apikey: SUPABASE_ANON_KEY,
          },
          body: JSON.stringify({ messages: requestMessages }),
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          const failure = await response.json().catch(() => ({ error: "Request failed" }));
          if (response.status === 401 || response.status === 403) {
            toast.error("Authentication error — please sign out and sign back in.");
          } else if (response.status === 429) {
            toast.error("Too many requests — please slow down.");
          } else if (response.status === 402) {
            toast.error("AI credits exhausted. Contact support.");
          } else {
            toast.error((failure as { error?: string }).error || "AI request failed");
          }
          setMessages(base);
          persist(base);
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let assistantText = "";
        let streamDone = false;

        const appendChunk = (chunk: string) => {
          assistantText += chunk;
          setMessages([...requestMessages, { role: "assistant", content: assistantText }]);
        };

        while (!streamDone) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let newlineIndex: number;
          while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
            let line = buffer.slice(0, newlineIndex);
            buffer = buffer.slice(newlineIndex + 1);
            if (line.endsWith("\r")) line = line.slice(0, -1);
            if (line.startsWith(":") || line.trim() === "") continue;
            if (!line.startsWith("data: ")) continue;
            const payload = line.slice(6).trim();
            if (payload === "[DONE]") {
              streamDone = true;
              break;
            }
            try {
              const parsed = JSON.parse(payload);
              const content = parsed.choices?.[0]?.delta?.content as string | undefined;
              if (content) appendChunk(content);
            } catch {
              buffer = `${line}\n${buffer}`;
              break;
            }
          }
        }

        if (assistantText) {
          persist([...requestMessages, { role: "assistant", content: assistantText }]);
        }
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          toast.error("Connection lost — check your network and try again.");
        }
      } finally {
        setLoading(false);
        abortRef.current = null;
      }
    },
    [loading, messages, persist, session?.access_token],
  );

  return { messages, loading, send, stop, clear };
}
