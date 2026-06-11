import { Router } from "express";
import { getManifest, getTopicContent } from "../services/content.js";

export const contentRouter = Router();

contentRouter.get("/manifest", async (_req, res) => {
  try {
    const manifest = await getManifest();
    res.json(manifest);
  } catch {
    res.status(500).json({ error: "无法读取知识点目录" });
  }
});

contentRouter.get("/topics/:topicId", async (req, res) => {
  try {
    const content = await getTopicContent(req.params.topicId);
    if (!content) {
      return res.status(404).json({ error: "知识点不存在" });
    }
    res.json(content);
  } catch {
    res.status(500).json({ error: "无法读取知识点内容" });
  }
});
