"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, User, Sparkles } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { api, ChatMessage } from "@/lib/api";
import clsx from "clsx";

const SUGGESTED = [
  "Why did my cloud cost increase?",
  "Show me expensive resources.",
  "Which resources are publicly exposed?",
  "What can I optimize?",
  "Give me a governance summary.",
  "Explain my Azure network.",
];

export default function AiClient() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    if (!text.trim() || loading) return;
    setError(null);
    const next: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await api.aiChat(text, conversationId);
      setConversationId(res.conversation_id);
      setMessages([...next, { role: "assistant", content: res.reply }]);
    } catch (e) {
      setError(String((e as Error).message || e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <TopNav title="AI Assistant" subtitle="Your cloud copilot for cost, security and governance questions." />
      <div className="flex flex-col h-[calc(100vh-73px)]">
        <div className="flex-1 overflow-y-auto px-6 lg:px-8 py-6 space-y-4">
          {messages.length === 0 && (
            <div className="max-w-2xl mx-auto mt-10 text-center space-y-6">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center mx-auto">
                <Bot size={22} className="text-base-950" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Ask about your cloud environment</h2>
                <p className="text-sm text-gray-500 mt-1">
                  Answers are grounded in your live cost, governance and security data — not invented.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-2 text-left">
                {SUGGESTED.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="card text-sm text-gray-300 hover:border-cyan-500/30 hover:text-white transition-colors flex items-center gap-2"
                  >
                    <Sparkles size={13} className="text-cyan-400 shrink-0" />
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={clsx("flex gap-3 max-w-2xl", m.role === "user" ? "ml-auto flex-row-reverse" : "")}>
              <div
                className={clsx(
                  "h-7 w-7 rounded-lg flex items-center justify-center shrink-0",
                  m.role === "user" ? "bg-base-800" : "bg-gradient-to-br from-cyan-400 to-indigo-500"
                )}
              >
                {m.role === "user" ? <User size={14} className="text-gray-300" /> : <Bot size={14} className="text-base-950" />}
              </div>
              <div
                className={clsx(
                  "rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap",
                  m.role === "user" ? "bg-cyan-500/10 border border-cyan-500/20 text-gray-100" : "card"
                )}
              >
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 max-w-2xl">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center shrink-0">
                <Bot size={14} className="text-base-950" />
              </div>
              <div className="card text-sm text-gray-500">Thinking&hellip;</div>
            </div>
          )}

          {error && (
            <div className="max-w-2xl mx-auto text-sm text-rose-300 bg-rose-500/5 border border-rose-500/30 rounded-xl px-4 py-3">
              Couldn&apos;t reach the AI Assistant API. {error}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-border px-6 lg:px-8 py-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 max-w-2xl mx-auto"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about cost, security, governance…"
              className="flex-1 bg-base-850 border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:border-cyan-500/40 placeholder:text-gray-600"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 flex items-center justify-center disabled:opacity-40"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
