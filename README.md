# 数学知识学习 + AI 问答网站

面向高中数学的知识点学习网站，接入 DeepSeek 大模型，支持多种 AI 角色的问答辅导。详见 [PRD.md](./PRD.md)。

## 技术栈

- 前端：React 18 + Vite + TypeScript + Tailwind CSS + Framer Motion + KaTeX
- 后端：Node + TypeScript + Express + Prisma + JWT
- 数据库：Docker MySQL 8
- AI：DeepSeek（OpenAI 兼容接口，SSE 流式输出）

## 目录结构

```
ai-subject/
├── docker-compose.yml     # MySQL 服务
├── content/               # 高中数学知识点（Markdown，按章节组织）
├── backend/               # 后端 API 服务
└── frontend/              # 前端站点
```

## 快速开始

### 1. 启动数据库

```bash
docker compose up -d
```

MySQL 连接信息（本地）：

| 项 | 值 |
|----|----|
| Host | 127.0.0.1 |
| Port | **3307**（映射到容器 3306，避免与本机已有 MySQL 冲突）|
| Database | ai_subject |
| 应用账号 | ai_subject / `AiSubject@2026` |
| root 密码 | `Root@AiSubject2026` |

### 2. 启动后端

```bash
cd backend
cp .env.example .env        # 填入 DEEPSEEK_API_KEY
npm install
npm run db:push             # 初始化数据表
npm run dev                 # 默认 http://localhost:4000
```

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev                 # 默认 http://localhost:5173
```

打开 http://localhost:5173 即可使用。

## 环境变量（backend/.env）

| 变量 | 说明 |
|------|------|
| `DATABASE_URL` | MySQL 连接串 |
| `JWT_SECRET` | JWT 签名密钥 |
| `DEEPSEEK_API_KEY` | DeepSeek API Key（你提供）|
| `DEEPSEEK_BASE_URL` | 默认 `https://api.deepseek.com` |
| `DEEPSEEK_MODEL` | 默认 `deepseek-chat` |
| `PORT` | 后端端口，默认 4000 |
