import type { Message } from '../constants';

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
  //signal用来中途取消请求，比如用户停止生成时
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
    signal,
  });

  if (!res.ok) throw new Error(`请求失败: ${res.status}`);
  if (!res.body) throw new Error('响应体为空');
// 我们代码里面的stream.getReader()拿到读取器reader,用来一点点读取流式数据
 
//拿到流式读取器，开始循环读取数据
  const reader = res.body.getReader();

  //解码器，用来将二进制数据解析为字符串
  const decoder = new TextDecoder();
  /**
   * 网络分片不一定刚好是一行完整的 `data:xxx`。有可能一条 SSE 消息被切成两半，分两次传过来。
所以我们设置了一个 `buffer` 缓冲区：

- 收到文本先放进 buffer
- 用换行符分割行
- 完整的行拿出来处理；不完整的那一段留在 buffer，和下一次收到的数据拼在一起。
   */
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

// 使用 TextDecoder 以流式模式解码当前接收到的二进制数据块，
// 保留解码器状态以处理跨块的多字节字符，并将解码后的文本追加到缓冲区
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
