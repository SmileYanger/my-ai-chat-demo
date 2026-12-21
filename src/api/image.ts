import type { GeneratedImage } from '../constants';
import { post } from './http';

/**
 * 生成图片。
 * silent: true —— 错误由聊天区行内展示，避免和全局提示重复。
 */
export async function generateImages(
  prompt: string,
  count = 1
): Promise<GeneratedImage[]> {
  const data = await post<{ images: GeneratedImage[] }>(
    '/image',
    { prompt, count },
    { silent: true }
  );
  return data.images;
}
