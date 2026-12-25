## 1. AbortController
signal 是 AbortSignal，用来中途取消。用户点"停止生成"时，外部调 controller.abort()，这里的 fetch 和后面的 reader.read() 都会抛 AbortError，整个循环退出。
- 为什么用 AbortController 来取消请求而不是自己设个flag？因为abort真正切断网络连接，省流量也省后端算例。flag只是个标志位，不会真正切断连接。
前端 stop() → controller.abort() → fetch 取消，TCP 断开
        → 后端 res 触发 close，!res.writableEnded → clientAbort.abort()
        → 传给 streamChatRound 的 signal 触发 → 上游 fetch 断开
        → reader.read() 抛 AbortError → catch 识别后直接 return
前端点停止，调用 `controller.abort()`，请求断掉，前端不再接收解析消息。
同时 HTTP 连接断开，后端监听到这个断开，同步取消发给大模型的请求，大模型就不再生成、扣 token。
如果不做这个处理，前端页面停了，大模型还在后台继续输出，浪费 token