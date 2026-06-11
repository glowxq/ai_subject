## 1. 内容扩充（knowledge-catalog）

- [x] 1.1 规划高中数学主干章节与知识点清单（章节、知识点 id/标题/文件名）
- [x] 1.2 更新 `content/manifest.json`，扩充章节与知识点条目
- [x] 1.3 为每个新增知识点创建 `content/<chapter>/<topic>.md`，含核心要点、关键公式（LaTeX）、典型例题
- [x] 1.4 自测：启动后逐章节点击，确认每个知识点内容与公式正常渲染、目录树可滚动
- [x] 1.5 移动端确认下拉选择可正常切换所有知识点

## 2. AI 角色与后端联动（knowledge-ai-integration）

- [x] 2.1 在 `backend/src/roles.ts` 新增"出题练习"角色（quiz），systemPrompt 约束"先出分层题、作答后再点评"，并重申 LaTeX 格式要求
- [x] 2.2 确认 `backend/src/routes/chat.ts` 在带 `topicId` 时正确注入知识点上下文（沿用现有逻辑，必要时校验）
- [x] 2.3 校验出题模式下首轮回答以题目为主、不直接给出完整答案（手动验证 prompt 效果）

## 3. AI 问答独立核心页（ai-chat-experience）

- [x] 3.1 升级 `frontend/src/pages/Chat.tsx`：舒展布局 + 页面标题/简介
- [x] 3.2 新增角色选择画廊组件（卡片式展示 `/chat/roles`，含简介）
- [x] 3.3 新增示例提问组件，点击将文案填入输入框
- [x] 3.4 `ChatPanel` 支持外部预填问题（initialInput/prompt 预设）与引用知识点（topicId/topicTitle）初始化
- [x] 3.5 问答页顶部显示"当前引用知识点"提示（若有），未登录发问跳转 `/login`
- [x] 3.6 自测：选择角色 → 示例提问 → 流式回答与公式渲染正常

## 4. 知识点与 AI 联动入口（knowledge-ai-integration）

- [x] 4.1 在 `frontend/src/pages/Knowledge.tsx` 增加"讲解本节""就本节出题练习"一键动作（预填问题 + 内嵌或跳转对话）
- [x] 4.2 实现"去问答页提问"：通过路由 state/查询参数携带 `topicId` 与预填问题
- [x] 4.3 在 `Chat.tsx` 读取携带的 `topicId`/预填问题并初始化 `ChatPanel`（带兜底，缺失时退化为普通问答）
- [x] 4.4 必要时在 `frontend/src/api.ts`/`types.ts` 调整 streamChat 参数传递（role=quiz、topicId、预填问题）
- [x] 4.5 自测：从知识点点击"出题练习" → 进入对话生成针对该知识点的题目

## 5. 首页内容充实（landing-page）

- [x] 5.1 重写 `frontend/src/pages/Home.tsx` 为多板块结构（主视觉 + CTA）
- [x] 5.2 新增"学习地图"板块：基于 manifest 渲染章节概览，点击跳转 `/knowledge` 对应章节
- [x] 5.3 新增"AI 角色展示"板块：展示各角色名称与简介
- [x] 5.4 新增"使用步骤 / 行动号召"板块
- [x] 5.5 拆分首页 section 组件，保持蓝色主题与 Framer Motion 适度动画
- [x] 5.6 响应式校验：窄屏单列、宽屏多列，无横向溢出

## 6. 验收与收尾

- [x] 6.1 前端 `npm run build`/类型检查通过，无 lint 报错
- [x] 6.2 后端类型检查/启动正常，`/chat/roles` 含新角色
- [x] 6.3 端到端走查四项需求：首页饱满、问答独立页、知识点扩充、知识点↔AI 联动
- [x] 6.4 如有必要同步更新 `PRD.md` / `README.md` 对应描述
