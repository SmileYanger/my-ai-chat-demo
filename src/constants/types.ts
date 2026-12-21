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
  id:string;
  //消息唯一身份，由store在push时统一生成，组件和和流式回调都按照它寻址
  /**
   * id必填，意味着只要进列表就一定有身份
   * 为啥不用数组下标呢：下标时位置，不是身份。列表一旦支持删除、插入、中排，同一个下标会指向另一条消息，vue的key和流式更新都会认错对象
   */
}

export interface Description {
  title: string;
  subtitle: string;
}
export type Placeholder = {
  chat: string;
  img: string;
}
