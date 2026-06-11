import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ChatPanel } from "../components/ChatPanel";

interface ChatNavState {
  topicId?: string;
  topicTitle?: string;
  prompt?: string;
  role?: string;
}

const DEFAULT_EXAMPLES = [
  "解方程 $x^2 - 5x + 6 = 0$，并写出完整步骤",
  "讲讲基本不等式的使用条件和常见易错点",
  "帮我出 3 道等差数列的练习题",
];

export function Chat() {
  const location = useLocation();
  const state = (location.state ?? {}) as ChatNavState;
  const params = new URLSearchParams(location.search);

  const topicId = state.topicId ?? params.get("topicId") ?? undefined;
  const topicTitle = state.topicTitle ?? params.get("topicTitle") ?? undefined;
  const prompt = state.prompt ?? params.get("prompt") ?? undefined;
  const role = state.role ?? params.get("role") ?? undefined;

  // 用 key 区分不同的入口，确保切换知识点/预填问题时重新初始化对话
  const panelKey = `${topicId ?? "general"}|${role ?? "direct"}|${prompt ?? ""}`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-lg text-white">
            🤖
          </span>
          <h1 className="text-2xl font-bold text-brand-800">AI 数学问答</h1>
        </div>
        <p className="mt-2 text-sm text-slate-500">
          这是本站的核心功能。选择一个解题风格，向 AI 提出你的数学问题，享受逐字流式作答与公式渲染。
        </p>

        {topicTitle && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-brand-100 bg-brand-50/70 px-4 py-2.5 text-sm text-brand-700">
            <span className="text-base">📎</span>
            <span>
              已引用知识点 <span className="font-semibold">《{topicTitle}》</span>
              ，AI 将结合该知识点回答。
            </span>
          </div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.05 }}
        className="mt-5 h-[calc(100vh-15rem)] min-h-[28rem] rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-brand-50"
      >
        <ChatPanel
          key={panelKey}
          topicId={topicId}
          topicTitle={topicTitle}
          initialRole={role}
          initialInput={prompt}
          examples={topicId ? undefined : DEFAULT_EXAMPLES}
        />
      </motion.div>
    </div>
  );
}
