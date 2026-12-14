import type { GeneratedImage } from '../types';

export async function generateImages(
  prompt: string,
  count = 1
): Promise<GeneratedImage[]> {
  const res = await fetch('/api/image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, count }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || err.error || `生成失败 ${res.status}`);
  }

  const data = (await res.json()) as { images: GeneratedImage[] };
  return data.images;
}
