import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { signToken, requireAuth } from "../middleware/auth.js";

export const authRouter = Router();

const credentialsSchema = z.object({
  username: z.string().min(2, "用户名至少 2 个字符").max(32),
  password: z.string().min(6, "密码至少 6 个字符").max(64),
});

authRouter.post("/register", async (req, res) => {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message ?? "参数错误" });
  }
  const { username, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    return res.status(409).json({ error: "用户名已存在" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { username, passwordHash } });
  const token = signToken({ userId: user.id, username: user.username });
  return res.json({ token, user: { id: user.id, username: user.username } });
});

authRouter.post("/login", async (req, res) => {
  const parsed = credentialsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message ?? "参数错误" });
  }
  const { username, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) {
    return res.status(401).json({ error: "用户名或密码错误" });
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ error: "用户名或密码错误" });
  }

  const token = signToken({ userId: user.id, username: user.username });
  return res.json({ token, user: { id: user.id, username: user.username } });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  return res.json({ user: req.auth });
});
