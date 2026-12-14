import type { Message } from '../types';

export interface StreamHandlers {
  onDelta: (text: string) => void;
  onToolStart?: (names: string[]) => void;
  onToolResult?: (name: string, result: string) => void;
  onError?: (msg: string) => void;
}

export async function streamChat(
  messages: Message[],
  handlers: StreamHandlers,
  signal?: AbortSignal
): Promise<void> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
    signal,
  });

  if (!res.ok) throw new Error(`请求失败: ${res.status}`);
  if (!res.body) throw new Error('响应体为空');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const t = line.trim();
      if (!t.startsWith('data:')) continue;
      const payload = t.slice(5).trim();
      if (payload === '[DONE]') return;

      let evt: Record<string, unknown>;
      try {
        evt = JSON.parse(payload);
      } catch {
        continue;
      }

      switch (evt.type) {
        case 'delta':
          handlers.onDelta(String(evt.content ?? ''));
          break;
        case 'tool_start':
          handlers.onToolStart?.(
            (evt.tools as Array<{ name: string }>).map((x) => x.name)
          );
          break;
        case 'tool_result':
          handlers.onToolResult?.(String(evt.name), String(evt.result));
          break;
        case 'error':
          handlers.onError?.(String(evt.message));
          break;
        case 'done':
          return;
      }
    }
  }
}
