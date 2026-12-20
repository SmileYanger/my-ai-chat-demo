export type Role = 'system' | 'user' | 'assistant';

export enum Mode {
  CHAT = 'chat',
  IMAGE = 'image',
}

export interface Message {
  role: Role;
  content: string;
}

export interface ChatRequest {
  messages: Message[];
}

/** SSE 流式返回的单条数据 */
export interface StreamChunk {
  choices?: Array<{
    delta?: {
      content?: string;
    };
  }>;
}

/** 图片生成结果 */
export interface GeneratedImage {
  url: string;
  revisedPrompt: string;
}

/** 消息里可能带图片 */
export interface ImageMessage extends Message {
  images?: GeneratedImage[];
}

/** 聊天列表项：在 Message 基础上允许携带图片 */
export interface ChatItem extends Message {
  images?: GeneratedImage[];
}
