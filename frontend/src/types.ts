export interface User {
  id: number;
  username: string;
}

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

export interface TopicContent {
  topicId: string;
  title: string;
  markdown: string;
}

export interface AiRole {
  id: string;
  name: string;
  description: string;
}

export interface ChatMessage {
  id?: number;
  sender: "user" | "ai";
  content: string;
}

export interface ConversationSummary {
  id: number;
  title: string;
  role: string;
  topicId: string | null;
  updatedAt: string;
}

export interface ConversationDetail extends ConversationSummary {
  messages: ChatMessage[];
}
