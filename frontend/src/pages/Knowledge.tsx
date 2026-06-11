import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "../api";
import type { Manifest, TopicContent } from "../types";
import { MarkdownView } from "../components/MarkdownView";
import { ChatPanel } from "../components/ChatPanel";

interface ChatPreset {
  prompt: string;
  role: string;
}

export function Knowledge() {
  const location = useLocation();
  const navigate = useNavigate();
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [content, setContent] = useState<TopicContent | null>(null);
  const [loading, setLoading] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [preset, setPreset] = useState<ChatPreset>({ prompt: "", role: "direct" });

  useEffect(() => {
    api.getManifest().then((m) => {
      setManifest(m);
      // 支持从首页“学习地图”带章节/知识点跳转
      const params = new URLSearchParams(location.search);
      const wantTopic = params.get("topic");
      const wantChapter = params.get("chapter");
      const fromTopic = wantTopic
        ? m.chapters.flatMap((c) => c.topics).find((t) => t.id === wantTopic)
        : undefined;
      const fromChapter = wantChapter
        ? m.chapters.find((c) => c.id === wantChapter)?.topics[0]
        : undefined;
      const first = fromTopic ?? fromChapter ?? m.chapters[0]?.topics[0];
      if (first) setActiveTopic(first.id);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  useEffect(() => {
    if (!activeTopic) return;
    setLoading(true);
    setShowChat(false);
    api
      .getTopic(activeTopic)
      .then(setContent)
      .finally(() => setLoading(false));
  }, [activeTopic]);

  const openChat = (p: ChatPreset) => {
    setPreset(p);
    setShowChat(true);
  };

  return (
    <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
      {/* 目录树 */}
      <aside className="hidden w-60 shrink-0 lg:block">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl bg-white p-4 shadow-sm ring-1 ring-brand-50">
          <h2 className="mb-2 text-sm font-semibold text-brand-700">
            {manifest?.subject ?? "知识点"}
          </h2>
          {manifest?.chapters.map((ch) => (
            <div key={ch.id} className="mb-3">
              <p className="mb-1 text-xs font-medium text-slate-400">{ch.title}</p>
              <ul className="space-y-0.5">
                {ch.topics.map((t) => (
                  <li key={t.id}>
                    <button
                      onClick={() => setActiveTopic(t.id)}
                      className={`w-full rounded-lg px-2 py-1.5 text-left text-sm transition ${
                        activeTopic === t.id
                          ? "bg-brand-50 font-medium text-brand-700"
                          : "text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {t.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      {/* 内容区 */}
      <section className="min-w-0 flex-1">
        {/* 移动端章节选择 */}
        <select
          className="mb-4 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm lg:hidden"
          value={activeTopic ?? ""}
          onChange={(e) => setActiveTopic(e.target.value)}
        >
          {manifest?.chapters.flatMap((ch) =>
            ch.topics.map((t) => (
              <option key={t.id} value={t.id}>
                {ch.title} · {t.title}
              </option>
            )),
          )}
        </select>

        <motion.div
          key={activeTopic ?? "empty"}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-50"
        >
          {loading ? (
            <p className="text-slate-400">加载中…</p>
          ) : content ? (
            <MarkdownView content={content.markdown} />
          ) : (
            <p className="text-slate-400">请选择一个知识点</p>
          )}
        </motion.div>

        {content && (
          <div className="mt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() =>
                  openChat({
                    prompt: `请讲解《${content.title}》这个知识点的核心内容，并举一个例子帮助我理解。`,
                    role: "guide",
                  })
                }
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-700"
              >
                讲解本节
              </button>
              <button
                onClick={() =>
                  openChat({
                    prompt: `请针对《${content.title}》这个知识点，给我出几道练习题。`,
                    role: "quiz",
                  })
                }
                className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-brand-700 ring-1 ring-brand-200 transition hover:bg-brand-50"
              >
                就本节出题练习
              </button>
              <button
                onClick={() => openChat({ prompt: "", role: "direct" })}
                className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-brand-700 ring-1 ring-brand-200 transition hover:bg-brand-50"
              >
                自由提问
              </button>
              <button
                onClick={() =>
                  navigate("/chat", {
                    state: {
                      topicId: content.topicId,
                      topicTitle: content.title,
                    },
                  })
                }
                className="ml-auto rounded-xl px-3 py-2 text-sm font-medium text-brand-600 transition hover:text-brand-700"
              >
                在问答页中打开 →
              </button>
            </div>

            <AnimatePresence>
              {showChat && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 h-[32rem] rounded-2xl bg-white/60 p-4 shadow-sm ring-1 ring-brand-50">
                    <ChatPanel
                      key={`${content.topicId}|${preset.role}|${preset.prompt}`}
                      topicId={content.topicId}
                      topicTitle={content.title}
                      initialRole={preset.role}
                      initialInput={preset.prompt}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
}
