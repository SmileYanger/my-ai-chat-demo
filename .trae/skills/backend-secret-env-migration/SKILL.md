---
name: backend-secret-env-migration
description: 将第三方 API 密钥从前端代码或根目录 .env 迁移收敛到后端专属 server/.env，并执行不回显密钥的验证、重启与冒烟。当用户要求迁移或归位 API key、处理 VITE_ 前缀变量、密钥疑似暴露、后端读不到 GLM_KEY 等环境变量、或为新增第三方服务配置密钥时使用。不用于编写业务功能或普通页面开发。
---

# 后端密钥环境变量迁移

本工作区是 Vue 3 + Vite 前端（根目录 `src/`）加 Express 5 ESM 后端（`server/`）。本技能规定第三方长期密钥（模型 Key、第三方服务 Token 等）的落点、迁移步骤与安全验证清单。目标只有一个：**密钥只存在于后端 `server/.env`，前端产物与根目录 `.env` 不持有长期密钥**。

## 安全红线（每次都遵守）

1. 不在对话、日志、提交信息、报告中回显完整密钥；需要确认一致性时只用键名、布尔值、长度或前后 2–4 位脱敏片段。
2. 不读取、扫描用户私人目录寻找密钥；只在用户明确指定的本项目文件内操作。读取 `server/.env` 前先想是否必要，优先用 `Test-Path`、列键名、健康检查布尔值或 `import config` 后只打印 `Boolean(config.KEY)`。
3. 后端密钥**不要加 `VITE_` 前缀**。Vite 只会把源码中被 `import.meta.env.VITE_XXX` 实际引用的变量静态替换进客户端包；未被引用时在浏览器 DevTools 里找不到属正常，不代表变量安全。任何 `VITE_` 密钥一旦被引用就进入可下载的前端产物。
4. 不自动 `git commit`，除非用户明确要求；不改动与任务无关的用户文件（如未跟踪的 `原理.md`）。
5. 若密钥曾被粘贴到对话、截图、投屏或外发，迁移文件不能消除泄露：明确建议用户去服务商控制台**轮换密钥**，新值只更新 `server/.env`。

## 目标结构（本仓库当前事实，若代码演进以实际为准）

- `server/.env`：后端密钥唯一真源，现有键为 `GLM_KEY`、`GLM_BASE`、`GLM_MODEL`，可选 `PORT`。该文件被 `.gitignore` 的 `.env` 规则忽略。
- `server/config.js`：用 `fileURLToPath(import.meta.url)` + `dirname` 定位本文件目录，再 `dotenv.config({ path: join(__dirname, '.env') })` 显式加载，不依赖启动 node 时的工作目录。不要恢复成裸 `import 'dotenv/config'`（那会按 cwd 找 `.env`）；残留的注释行可删但无害。
- `server/index.js` 导入 `server/config.js` 并监听 `config.PORT`（默认 3001）；`server/routes/health.js` 只返回 `hasKey` 布尔，绝不返回密钥。
- `server/services/llm.js` 用 `config.KEY/BASE/MODEL` 请求上游；`server/routes/chat.js` 透传 SSE 事件（`delta`、`tool_start`、`tool_result`、`error`、`done`）。
- `vite.config.ts` 只把 `/api` 代理到 `http://localhost:3001`，不使用 `loadEnv` 注入密钥。
- 前端 dev server 端口 5173，后端端口 3001；包管理器为 pnpm（用 `pnpm.cmd`）。

## 执行清单

### 1. 盘点现状（只看键名和引用，不打印值）

- 用 Grep 在 `src/`、`server/`、`vite.config.ts`、根配置中搜索旧变量名与 `import.meta.env`、`GLM_KEY`、`DEEPSEEK_KEY`、`VITE_` 等，确认运行时真实读取点。
- 确认 env 文件位置（用 Glob 或 `Test-Path`，不要直接 Read 密钥文件）：

```powershell
Test-Path .\.env
Test-Path .\server\.env
```

- 只列出某个 env 文件里的**键名**（不输出等号右侧值）：

```powershell
Get-Content .\server\.env |
  Where-Object { $_ -match '^\s*[A-Za-z_][A-Za-z0-9_]*\s*=' } |
  ForEach-Object { ($_ -split '=',2)[0].Trim() }
```

- 确认 Git 从未跟踪 env 文件，并检查忽略规则：

```powershell
git ls-files | Select-String -Pattern '(^|/)\.env$'   # 期望无输出
git check-ignore -v server/.env                        # 期望命中 .gitignore 的 .env 规则
git status --short                                     # 确认改动范围与用户自己的未跟踪文件
```

若 `.env` 已被 Git 跟踪：删除文件不会清除历史。先向用户说明风险，经确认后用 `git rm --cached <path>` 移出索引（不自动 commit），并建议轮换密钥。

### 2. 把密钥收敛到后端唯一真源

- 优先让**用户自己粘贴/移动密钥值**到 `server/.env`，避免密钥进入对话；助手负责非密钥代码、结构与验证。
- 若密钥目前被前端直接用于请求第三方（浏览器直连），仅移动 env 文件不够：需要新增或复用后端路由（本仓库已有 `/api/chat`、`/api/image` 模式），由 `server/services/*` 携带密钥请求上游，前端改为调用同源 `/api/*`。这属于功能改动，先向用户说明方案再动手。
- 若根目录 `.env` 仅含后端使用的变量（如 `GLM_KEY`），确认无 `src/` 代码依赖后删除根 `.env`，变量全部归入 `server/.env`，键名保持无 `VITE_` 前缀。
- 改 `server/config.js` 前必须先 Read 拿到真实内容，再用 Edit 精确替换；保持 `KEY = process.env.GLM_KEY || process.env.DEEPSEEK_KEY` 这类现有 provider 回退逻辑，不擅自更换服务商。

### 3. 静态验证

```powershell
node --check .\server\config.js
"check_exit=$LASTEXITCODE"
git check-ignore -v server/.env
```

语法检查退出码必须为 0；`server/.env` 必须被忽略。

### 4. 重启后端（Windows / PowerShell 5）

- 查占用 3001 的 PID：

```powershell
netstat -ano | Select-String 'LISTENING' | Select-String ':3001'
```

- 停旧进程前先确认该 PID 确为本项目 node 后端（结合启动时间或后台任务记录），然后 `Stop-Process -Id <PID> -Force`；若是助手通过 Shell `run_in_background` 启动的命令，优先用 `StopCommand` 停对应 command id。
- 在工作区根目录用后台方式启动（`cwd` 设为 `f:\2026 Study\ai-chat-demo`）：`pnpm.cmd run server`（等价 `node server/index.js`）。
- 启动日志必须出现类似 `◇ injected env (N) from server\.env`（N 与键数量一致）和 `✅ 后端已启动: http://localhost:3001`，且没有“未检测到 GLM_KEY”之类告警。
- 提醒端口归属：助手启动的后台实例会持续占用 3001；用户若要在自己的终端运行 `pnpm run server`，必须先停掉该后台实例或对应 PID，否则 `EADDRINUSE`。同时不要重复启动前端 dev server，先查 5173 是否已有 LISTENING。

### 5. 运行时冒烟（不回显密钥）

健康检查（直连与 Vite 代理各一次；PowerShell 用 `Invoke-RestMethod`，不要用 `curl` 别名）：

```powershell
Invoke-RestMethod http://localhost:3001/api/health -UseBasicParsing
Invoke-RestMethod http://localhost:5173/api/health -UseBasicParsing
```

期望返回 `hasKey: true`。该接口只给布尔值，不构成泄密。

**鉴别 401 与限流**：当对话失败时，用一次性 Node 命令直连上游做非流式诊断（从工作区根运行；只打印状态码与响应体前 400 字符，上游错误体不含密钥）：

```powershell
node --input-type=module -e "import dotenv from 'dotenv'; dotenv.config({path:'server/.env'}); const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),25000);try{const r=await fetch(process.env.GLM_BASE+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+process.env.GLM_KEY},body:JSON.stringify({model:process.env.GLM_MODEL,messages:[{role:'user',content:'ping'}],stream:false}),signal:ctrl.signal});console.log('UPSTREAM_STATUS='+r.status);const txt=await r.text();console.log('UPSTREAM_BODY='+txt.slice(0,400).replace(/\s+/g,' '));}catch(e){console.log('UPSTREAM_ERR='+e.name+':'+e.message)}clearTimeout(t);process.exit(0);"
```

判读：

- `401/403`：密钥错误、失效或 `GLM_BASE` 不对，进入下一节“来源优先级排查”，不要误改成 `VITE_` 变量。
- `429` 且体含 `code":"1305"` / “该模型当前访问量过大”：密钥**已通过鉴权**，是上游模型限流/繁忙。可稍后重试，或让用户在 `server/.env` 更换其账号可用的 `GLM_MODEL`；这不是迁移失败。
- 请求超时无响应：可能是上游在限流期间挂住连接，先用上面的非流式直连诊断区分，不要急着改业务代码。

**SSE 冒烟**：对 `/api/chat` 发最小请求，按行打印 `data:` 事件与相对耗时（20 秒超时自动退出）：

```powershell
node --input-type=module -e "const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),20000);const t0=Date.now();try{const r=await fetch('http://127.0.0.1:3001/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:'ping'}]}),signal:ctrl.signal});console.log('STATUS='+r.status+' at '+(Date.now()-t0)+'ms');const reader=r.body.getReader();const dec=new TextDecoder();let buf='';while(true){const {done,value}=await reader.read();if(done){console.log('STREAM_DONE at '+(Date.now()-t0)+'ms');break;}buf+=dec.decode(value,{stream:true});const lines=buf.split(String.fromCharCode(10));buf=lines.pop()||'';for(const ln of lines){if(ln.startsWith('data:'))console.log('EVENT at '+(Date.now()-t0)+'ms: '+ln.slice(0,300));}}}catch(e){console.log('END='+e.name+' at '+(Date.now()-t0)+'ms')}clearTimeout(t);process.exit(0);"
```

限流时正常表现是数百毫秒内收到 `{"type":"error",...上游错误 429...}` 后流正常结束；恢复后应收到 `delta` 与 `done`。

### 6. 收尾报告

用中文汇报：根 `.env` 与 `server/.env` 的最终落点（不贴值）、`config.js` 加载方式、gitignore 与 git 跟踪状态、重启证据（旧 PID 已停、新后台命令 id/PID、注入日志）、健康检查与上游状态码判读、后台进程占用 3001 的提醒、以及按需轮换密钥的安全建议。不提交 commit。

## 401 或“改了 .env 仍不生效”：来源优先级排查

依据经验，这类问题的根因通常是**配置写入点与运行时读取点不一致**，或旧进程/系统环境变量覆盖：

1. 以启动日志、`server/config.js` 的实际读取逻辑、`/api/health` 的 `hasKey` 为准，而不是以“我改了哪个文件”为准。
2. dotenv **默认不覆盖已存在的 `process.env`**。若系统/用户环境变量里预设了同名 `GLM_KEY`，`server/.env` 的新值不会生效。在启动 node 的同一 shell 中检查（只打印是否预设，不打印值）：

```powershell
node -e "console.log(process.env.GLM_KEY ? 'PRESET_IN_ENV' : 'NO_PRESET')"
```

若为 `PRESET_IN_ENV`，清除该 shell/系统环境变量或在 `dotenv.config` 时按用户决策处理覆盖策略，并向用户解释取舍。
3. 全局反查旧密钥变量名与可能的残留配置载体（根 `.env`、`server/.env`、其他目录 `.env`、`vite.config.ts`、系统环境变量），收敛为 `server/.env` 单一真源。
4. Node 后端不热更新：改完 `server/.env` 或 `config.js` 必须重启进程；重启后核对 3001 上的 PID/启动时间确实是新进程，避免旧进程仍在服务。
5. 若存在凭证缓存/连接池类客户端（本项目当前没有），同步清理缓存条目，避免继续使用旧 token。

## PowerShell 5 与命令环境注意

- 不支持 `&&` / `||`：顺序执行用 `;`，条件执行用 `if ($LASTEXITCODE -eq 0) { ... }`。
- 脚本策略可能阻止 `pnpm.ps1`/`npm.ps1`：优先调用 `pnpm.cmd`、`npm.cmd`；不要自动修改执行策略。
- 不要用 `curl`（是 `Invoke-WebRequest` 的别名，参数不兼容）；用 `Invoke-RestMethod -UseBasicParsing` 或 Node `fetch`。
- `node --input-type=module -e "..."` 外层用双引号、脚本内部只用单引号，避免 PowerShell 变量插值（脚本中不要出现 `$`）；长脚本引号脆弱时可写入系统临时目录的 `.mjs` 运行，不要在工作区遗留一次性脚本，除非用户明确要求。
- 路径含空格（`f:\2026 Study\...`）：工具调用优先用 `cwd` 参数；命令行中路径用引号包裹并使用 `&` 调用运算符。
