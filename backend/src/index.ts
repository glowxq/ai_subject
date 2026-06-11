import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { authRouter } from "./routes/auth.js";
import { contentRouter } from "./routes/content.js";
import { chatRouter } from "./routes/chat.js";

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRouter);
app.use("/api/content", contentRouter);
app.use("/api/chat", chatRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "接口不存在" });
});

app.listen(config.port, () => {
  console.log(`后端服务已启动: http://localhost:${config.port}`);
});
