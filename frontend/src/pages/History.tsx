import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../store/auth";
import type { ConversationDetail, ConversationSummary } from "../types";
import { ChatPanel } from "../components/ChatPanel";

export function History() {
  const { token } = useAuth();
  const [list, setList] = useState<ConversationSummary[]>([]);
  const [active, setActive] = useState<ConversationDetail | null>(null);
  const [loading, setLoading] = useState(false);

  const loadList = () => {
    api.getConversations().then(setList).catch(() => undefined);
  };

  useEffect(() => {
    if (token) loadList();
  }, [token]);

  const openConversation = async (id: number) => {
    setLoading(true);
    try {
      const detail = await api.getConversation(id);
      setActive(detail);
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    await api.deleteConversation(id);
    if (active?.id === id) setActive(null);
    loadList();
  };

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center text-slate-500">
        <p>登录后才能查看对话历史。</p>
        <Link to="/login" className="mt-3 inline-block text-brand-600 hover:underline">
          去登录
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
      <aside className="w-64 shrink-0">
        <h2 className="mb-2 text-sm font-semibold text-brand-700">我的对话</h2>
        <div className="space-y-2">
          {list.length === 0 && <p className="text-sm text-slate-400">暂无对话记录</p>}
          {list.map((c) => (
            <div
              key={c.id}
              onClick={() => openConversation(c.id)}
              className={`group cursor-pointer rounded-xl p-3 text-sm shadow-sm ring-1 transition ${
                active?.id === c.id
                  ? "bg-brand-50 ring-brand-200"
                  : "bg-white ring-brand-50 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="truncate font-medium text-slate-700">{c.title}</span>
                <button
                  onClick={(e) => remove(c.id, e)}
                  className="ml-2 text-xs text-slate-300 opacity-0 transition group-hover:opacity-100 hover:text-red-500"
                >
                  删除
                </button>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {new Date(c.updatedAt).toLocaleString("zh-CN")}
              </p>
            </div>
          ))}
        </div>
      </aside>

      <section className="min-w-0 flex-1">
        {loading ? (
          <p className="text-slate-400">加载中…</p>
        ) : active ? (
          <div className="h-[calc(100vh-9rem)] rounded-2xl bg-white/60 p-4 shadow-sm ring-1 ring-brand-50">
            <ChatPanel
              key={active.id}
              initialConversationId={active.id}
              initialMessages={active.messages}
              initialRole={active.role}
              topicId={active.topicId ?? undefined}
            />
          </div>
        ) : (
          <div className="grid h-64 place-items-center text-slate-400">
            选择左侧对话查看详情，或继续提问
          </div>
        )}
      </section>
    </div>
  );
}
