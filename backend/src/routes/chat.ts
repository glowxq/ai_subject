import { Router } from "express";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { AI_ROLES, getRole } from "../roles.js";
import { getTopicContent } from "../services/content.js";
import { streamChat, type ChatMessage } from "../services/deepseek.js";

export const chatRouter = Router();

chatRouter.get("/roles", (_req, res) => {
  res.json(
    AI_ROLES.map((r) => ({ id: r.id, name: r.name, description: r.description })),
  );
});

chatRouter.get("/conversations", requireAuth, async (req, res) => {
  const conversations = await prisma.conversation.findMany({
    where: { userId: req.auth!.userId },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, role: true, topicId: true, updatedAt: true },
  });
  res.json(conversations);
});

chatRouter.get("/conversations/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const conversation = await prisma.conversation.findFirst({
    where: { id, userId: req.auth!.userId },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!conversation) {
    return res.status(404).json({ error: "对话不存在" });
  }
  res.json(conversation);
});

chatRouter.delete("/conversations/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const conversation = await prisma.conversation.findFirst({
    where: { id, userId: req.auth!.userId },
  });
  if (!conversation) {
    return res.status(404).json({ error: "对话不存在" });
  }
  await prisma.conversation.delete({ where: { id } });
  res.json({ ok: true });
});

const streamSchema = z.object({
  conversationId: z.number().int().optional(),
  role: z.string().optional(),
  topicId: z.string().optional(),
  message: z.string().min(1, "消息不能为空"),
});

chatRouter.post("/stream", requireAuth, async (req, res) => {
  const parsed = streamSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message ?? "参数错误" });
  }
  const { conversationId, message } = parsed.data;
  const userId = req.auth!.userId;

  // 获取或创建对话
  let conversation;
  if (conversationId) {
    conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, userId },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!conversation) {
      return res.status(404).json({ error: "对话不存在" });
    }
  } else {
    const role = parsed.data.role ?? "direct";
    const title = message.slice(0, 20);
    conversation = await prisma.conversation.create({
      data: { userId, role, topicId: parsed.data.topicId ?? null, title },
      include: { messages: true },
    });
  }

  const role = getRole(conversation.role);

  // 组装发送给模型的消息
  const aiMessages: ChatMessage[] = [{ role: "system", content: role.systemPrompt }];

  // 知识点上下文
  if (conversation.topicId) {
    const topic = await getTopicContent(conversation.topicId);
    if (topic) {
      aiMessages.push({
        role: "system",
        content: `以下是学生正在学习的知识点《${topic.title}》的内容，请结合它来回答学生的问题：\n\n${topic.markdown}`,
      });
    }
  }

  for (const m of conversation.messages) {
    aiMessages.push({
      role: m.sender === "ai" ? "assistant" : "user",
      content: m.content,
    });
  }
  aiMessages.push({ role: "user", content: message });

  // 保存用户消息
  await prisma.message.create({
    data: { conversationId: conversation.id, sender: "user", content: message },
  });

  // 建立 SSE
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  const send = (payload: unknown) => {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  send({ type: "meta", conversationId: conversation.id });

  try {
    const full = await streamChat(aiMessages, (delta) => {
      send({ type: "delta", content: delta });
    });

    await prisma.message.create({
      data: { conversationId: conversation.id, sender: "ai", content: full },
    });
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });

    send({ type: "done" });
  } catch (err) {
    const messageText = err instanceof Error ? err.message : "AI 服务异常";
    send({ type: "error", message: messageText });
  } finally {
    res.end();
  }
});
