import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { api, streamChat } from "../api";
import { useAuth } from "../store/auth";
import type { AiRole, ChatMessage } from "../types";
import { MarkdownView } from "./MarkdownView";

interface ChatPanelProps {
  topicId?: string;
  topicTitle?: string;
  initialConversationId?: number;
  initialMessages?: ChatMessage[];
  initialRole?: string;
  initialInput?: string;
  examples?: string[];
}

export function ChatPanel({
  topicId,
  topicTitle,
  initialConversationId,
  initialMessages,
  initialRole,
  initialInput,
  examples,
}: ChatPanelProps) {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [roles, setRoles] = useState<AiRole[]>([]);
  const [role, setRole] = useState(initialRole ?? "direct");
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages ?? []);
  const [input, setInput] = useState(initialInput ?? "");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<number | undefined>(
    initialConversationId,
  );
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.getRoles().then(setRoles).catch(() => undefined);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    if (!token) {
      navigate("/login");
      return;
    }
    setError(null);
    setInput("");
    setMessages((prev) => [...prev, { sender: "user", content: text }, { sender: "ai", content: "" }]);
    setLoading(true);

    await streamChat(
      { conversationId, role, topicId, message: text },
      {
        onMeta: (id) => setConversationId(id),
        onDelta: (delta) => {
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (last && last.sender === "ai") {
              next[next.length - 1] = { ...last, content: last.content + delta };
            }
            return next;
          });
        },
        onError: (msg) => {
          setError(msg);
          setMessages((prev) => prev.slice(0, -1));
        },
      },
    ).catch((e) => setError(e instanceof Error ? e.message : "发送失败"));

    setLoading(false);
  };

  const currentRole = roles.find((r) => r.id === role);

  return (
    <div className="flex h-full flex-col">
      {/* 角色选择 */}
      <div className="flex flex-wrap gap-2 border-b border-brand-100 pb-3">
        {roles.map((r) => (
          <button
            key={r.id}
            onClick={() => setRole(r.id)}
            disabled={conversationId !== undefined}
            title={r.description}
            className={`rounded-full px-3 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${
              role === r.id
                ? "bg-brand-600 text-white shadow-sm"
                : "bg-brand-50 text-brand-700 hover:bg-brand-100"
            }`}
          >
            {r.name}
          </button>
        ))}
      </div>
      {currentRole && (
        <p className="mt-2 text-xs text-slate-400">{currentRole.description}</p>
      )}

      {/* 消息列表 */}
      <div className="mt-3 flex-1 space-y-4 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="grid h-full place-items-center text-center text-sm text-slate-400">
            <div className="w-full max-w-md px-2">
              <p className="text-base text-slate-500">
                {topicTitle ? `针对《${topicTitle}》提问吧` : "向 AI 提一个数学问题吧"}
              </p>
              <p className="mt-1">选择上方角色，体验不同的解题风格</p>
              {examples && examples.length > 0 && (
                <div className="mt-5 flex flex-col gap-2">
                  <p className="text-xs text-slate-400">试试这些问题</p>
                  {examples.map((ex) => (
                    <button
                      key={ex}
                      onClick={() => setInput(ex)}
                      className="rounded-xl border border-brand-100 bg-brand-50/50 px-3 py-2 text-left text-sm text-brand-700 transition hover:bg-brand-50"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  m.sender === "user"
                    ? "bg-brand-600 text-white"
                    : "bg-white shadow-sm ring-1 ring-brand-50"
                }`}
              >
                {m.sender === "ai" ? (
                  m.content ? (
                    <MarkdownView content={m.content} />
                  ) : (
                    <span className="inline-flex gap-1">
                      <Dot /> <Dot delay={0.2} /> <Dot delay={0.4} />
                    </span>
                  )
                ) : (
                  <span className="whitespace-pre-wrap">{m.content}</span>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}

      {/* 输入框 */}
      <div className="mt-3 flex items-end gap-2 border-t border-brand-100 pt-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send();
            }
          }}
          rows={2}
          placeholder={token ? "输入你的问题，Enter 发送，Shift+Enter 换行" : "请先登录后再提问"}
          className="flex-1 resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
        />
        <button
          onClick={() => void send()}
          disabled={loading || !input.trim()}
          className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-700 disabled:opacity-50"
        >
          {loading ? "回答中" : "发送"}
        </button>
      </div>
    </div>
  );
}

function Dot({ delay = 0 }: { delay?: number }) {
  return (
    <motion.span
      className="inline-block h-2 w-2 rounded-full bg-brand-300"
      animate={{ opacity: [0.3, 1, 0.3] }}
      transition={{ duration: 1, repeat: Infinity, delay }}
    />
  );
}
