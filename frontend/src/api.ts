import { useAuth } from "./store/auth";
import type {
  AiRole,
  ConversationDetail,
  ConversationSummary,
  Manifest,
  TopicContent,
  User,
} from "./types";

const BASE = "/api";

function authHeaders(): Record<string, string> {
  const token = useAuth.getState().token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error ?? `请求失败 (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  async register(username: string, password: string) {
    const res = await fetch(`${BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    return handle<{ token: string; user: User }>(res);
  },

  async login(username: string, password: string) {
    const res = await fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    return handle<{ token: string; user: User }>(res);
  },

  async getManifest() {
    const res = await fetch(`${BASE}/content/manifest`);
    return handle<Manifest>(res);
  },

  async getTopic(topicId: string) {
    const res = await fetch(`${BASE}/content/topics/${topicId}`);
    return handle<TopicContent>(res);
  },

  async getRoles() {
    const res = await fetch(`${BASE}/chat/roles`);
    return handle<AiRole[]>(res);
  },

  async getConversations() {
    const res = await fetch(`${BASE}/chat/conversations`, { headers: authHeaders() });
    return handle<ConversationSummary[]>(res);
  },

  async getConversation(id: number) {
    const res = await fetch(`${BASE}/chat/conversations/${id}`, { headers: authHeaders() });
    return handle<ConversationDetail>(res);
  },

  async deleteConversation(id: number) {
    const res = await fetch(`${BASE}/chat/conversations/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    return handle<{ ok: boolean }>(res);
  },
};

export interface StreamHandlers {
  onMeta?: (conversationId: number) => void;
  onDelta: (text: string) => void;
  onDone?: () => void;
  onError?: (message: string) => void;
}

/**
 * 调用流式问答接口，逐字接收 AI 回答。
 */
export async function streamChat(
  body: { conversationId?: number; role?: string; topicId?: string; message: string },
  handlers: StreamHandlers,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch(`${BASE}/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => ({}));
    handlers.onError?.((data as { error?: string }).error ?? "请求失败");
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const data = trimmed.slice("data:".length).trim();
      if (!data) continue;
      try {
        const json = JSON.parse(data);
        if (json.type === "meta") handlers.onMeta?.(json.conversationId);
        else if (json.type === "delta") handlers.onDelta(json.content);
        else if (json.type === "done") handlers.onDone?.();
        else if (json.type === "error") handlers.onError?.(json.message);
      } catch {
        // 忽略解析错误
      }
    }
  }
}
