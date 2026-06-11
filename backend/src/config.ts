import dotenv from "dotenv";

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`缺少必要的环境变量: ${name}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: required("JWT_SECRET", "dev-secret"),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  deepseek: {
    apiKey: process.env.DEEPSEEK_API_KEY ?? "",
    baseUrl: process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com",
    model: process.env.DEEPSEEK_MODEL ?? "deepseek-chat",
  },
  // 知识点 Markdown 目录，默认位于项目根的 content/（可用绝对路径覆盖）
  contentDir: process.env.CONTENT_DIR ?? "content",
};
