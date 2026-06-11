import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../api";
import type { AiRole, Manifest } from "../types";

const features = [
  { icon: "📖", title: "系统知识点", desc: "高中数学按章节梳理，公式用 KaTeX 清晰渲染" },
  { icon: "🤖", title: "AI 实时答疑", desc: "接入大模型，流式逐字作答，解题思路一目了然" },
  { icon: "🎭", title: "多种解题风格", desc: "直答、引导、严师、鼓励、冲刺，按需切换" },
  { icon: "📝", title: "知识点出题", desc: "针对任意知识点一键生成练习题，边学边练" },
];

const steps = [
  { no: "1", title: "浏览知识点", desc: "在知识点页按章节学习，公式与例题一应俱全" },
  { no: "2", title: "选择 AI 角色", desc: "挑选适合你的解题风格，获得个性化辅导" },
  { no: "3", title: "提问 / 练习", desc: "针对本节提问，或让 AI 出题，巩固所学" },
];

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.5 },
};

export function Home() {
  const navigate = useNavigate();
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [roles, setRoles] = useState<AiRole[]>([]);

  useEffect(() => {
    api.getManifest().then(setManifest).catch(() => undefined);
    api.getRoles().then(setRoles).catch(() => undefined);
  }, []);

  const topicCount = manifest?.chapters.reduce((sum, c) => sum + c.topics.length, 0) ?? 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* 主视觉 */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-6 py-16 text-center text-white shadow-lg sm:px-12"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <h1 className="relative text-4xl font-bold sm:text-5xl">
          学数学，<span className="text-brand-100">问 AI</span>
        </h1>
        <p className="relative mx-auto mt-4 max-w-xl text-brand-50/90">
          面向高中数学的知识学习与 AI 答疑平台。浏览知识点，遇到不懂的随时提问，
          还能让 AI 针对知识点出题练习。
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/knowledge"
            className="rounded-xl bg-white px-6 py-3 font-medium text-brand-700 shadow-sm transition hover:bg-brand-50"
          >
            开始学习
          </Link>
          <Link
            to="/chat"
            className="rounded-xl border border-white/40 bg-white/10 px-6 py-3 font-medium text-white backdrop-blur transition hover:bg-white/20"
          >
            立即提问
          </Link>
        </div>
        <div className="relative mt-10 flex justify-center gap-8 text-sm text-brand-50/90">
          <Stat value={`${manifest?.chapters.length ?? 0}`} label="章节" />
          <Stat value={`${topicCount}`} label="知识点" />
          <Stat value={`${roles.length || 5}`} label="AI 角色" />
        </div>
      </motion.section>

      {/* 价值主张 */}
      <motion.section {...fadeUp} className="mt-16">
        <SectionTitle title="为什么用本站" subtitle="把知识学习和 AI 辅导拧成一股绳" />
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.06 * i }}
              className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-50"
            >
              <div className="text-3xl">{f.icon}</div>
              <h3 className="mt-3 text-lg font-semibold text-brand-700">{f.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* 学习地图 */}
      <motion.section {...fadeUp} className="mt-16">
        <SectionTitle title="学习地图" subtitle="覆盖高中数学主干章节，点击直达" />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {manifest?.chapters.map((ch, i) => (
            <motion.button
              key={ch.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0.03 * i }}
              onClick={() => navigate(`/knowledge?chapter=${ch.id}`)}
              className="group flex items-center justify-between rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-brand-50 transition hover:-translate-y-0.5 hover:ring-brand-200"
            >
              <div>
                <p className="font-medium text-brand-800">{ch.title}</p>
                <p className="mt-0.5 text-xs text-slate-400">{ch.topics.length} 个知识点</p>
              </div>
              <span className="text-brand-300 transition group-hover:translate-x-0.5 group-hover:text-brand-600">
                →
              </span>
            </motion.button>
          ))}
          {!manifest && <p className="text-sm text-slate-400">加载章节中…</p>}
        </div>
      </motion.section>

      {/* AI 角色展示 */}
      <motion.section {...fadeUp} className="mt-16">
        <SectionTitle title="选择你的 AI 老师" subtitle="不同风格，对症下药" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(roles.length ? roles : []).map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0.04 * i }}
              className="rounded-2xl border border-brand-50 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-600">
                  🎓
                </span>
                <h3 className="font-semibold text-brand-700">{r.name}</h3>
              </div>
              <p className="mt-2 text-sm text-slate-500">{r.description}</p>
            </motion.div>
          ))}
          {!roles.length && <p className="text-sm text-slate-400">加载角色中…</p>}
        </div>
      </motion.section>

      {/* 使用步骤 */}
      <motion.section {...fadeUp} className="mt-16">
        <SectionTitle title="三步开始" subtitle="几分钟即可上手" />
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          {steps.map((s, i) => (
            <motion.div
              key={s.no}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0.06 * i }}
              className="relative rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-50"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 font-bold text-white">
                {s.no}
              </span>
              <h3 className="mt-3 font-semibold text-brand-700">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* 行动号召 */}
      <motion.section
        {...fadeUp}
        className="mt-16 rounded-3xl bg-brand-50 px-6 py-12 text-center ring-1 ring-brand-100"
      >
        <h2 className="text-2xl font-bold text-brand-800">准备好攻克数学难题了吗？</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
          从一个知识点开始，或者直接把你的题目丢给 AI。
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/knowledge"
            className="rounded-xl bg-brand-600 px-6 py-3 font-medium text-white shadow-sm transition hover:bg-brand-700"
          >
            浏览知识点
          </Link>
          <Link
            to="/chat"
            className="rounded-xl border border-brand-200 bg-white px-6 py-3 font-medium text-brand-700 transition hover:bg-white/70"
          >
            去 AI 问答
          </Link>
        </div>
      </motion.section>
    </div>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="text-center">
      <h2 className="text-2xl font-bold text-brand-800">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-brand-50/80">{label}</p>
    </div>
  );
}
