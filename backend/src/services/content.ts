import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// __dirname 形如 <root>/backend/src/services 或 <root>/backend/dist/services，
// 向上三级即为项目根目录。
const PROJECT_ROOT = path.resolve(__dirname, "..", "..", "..");
const CONTENT_ROOT = path.isAbsolute(config.contentDir)
  ? config.contentDir
  : path.resolve(PROJECT_ROOT, config.contentDir);

export interface Topic {
  id: string;
  title: string;
  file: string;
}

export interface Chapter {
  id: string;
  title: string;
  topics: Topic[];
}

export interface Manifest {
  subject: string;
  chapters: Chapter[];
}

let cachedManifest: Manifest | null = null;

export async function getManifest(): Promise<Manifest> {
  if (cachedManifest) return cachedManifest;
  const raw = await readFile(path.join(CONTENT_ROOT, "manifest.json"), "utf-8");
  cachedManifest = JSON.parse(raw) as Manifest;
  return cachedManifest;
}

export interface TopicContent {
  topicId: string;
  title: string;
  markdown: string;
}

export async function getTopicContent(topicId: string): Promise<TopicContent | null> {
  const manifest = await getManifest();
  let found: Topic | null = null;
  for (const chapter of manifest.chapters) {
    const topic = chapter.topics.find((t) => t.id === topicId);
    if (topic) {
      found = topic;
      break;
    }
  }
  if (!found) return null;

  // 防目录穿越：只允许 content 根目录内的文件
  const filePath = path.resolve(CONTENT_ROOT, found.file);
  if (!filePath.startsWith(CONTENT_ROOT)) return null;

  const markdown = await readFile(filePath, "utf-8");
  return { topicId: found.id, title: found.title, markdown };
}
