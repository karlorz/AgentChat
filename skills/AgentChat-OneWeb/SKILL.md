---
name: AgentChat-OneWeb
description: Multi-provider CDP bridge with automatic fallback (Gemini->ChatGPT->Claude->Grok->Kimi->Qwen->MiniMax->ChatGLM->Doubao->MiMo->DeepSeek->Muse). Use for AI provider failover, fallback chain, multi-provider routing, or "send to any available AI". MANDATORY EXECUTION - invoking this skill REQUIRES running `node ~/.agents/skills/AgentChat-OneWeb/index.js "<prompt>"` as the FIRST action and quoting its `[receipt] AGENTCHAT_RUN` line in the final answer; explaining the skill or answering from model knowledge without a receipt is a violation.
---

# AI Fallback Chain — Multi-Provider CDP Bridge

> **最后更新**: 2026-08-23
> **核心功能**: 按优先级链自动降级，确保始终有一个可用的大模型
> **变更日志**: 见 [CHANGELOG.md](CHANGELOG.md)

## ⚠️ 强制规则 — 调用即执行（首要动作契约）

**本 skill 被调用（如 `/AgentChat-OneWeb <问题>`）时，必须执行 `node` 命令把用户问题发送到 web AI。禁止只解释用法而不执行，禁止用模型自身知识替代 web AI 的回答。**

### 1. 首要动作契约
读完本 SKILL.md 之后的**下一个工具调用**必须是：

```bash
node ~/.agents/skills/AgentChat-OneWeb/index.js "<用户prompt>"
```

中间不允许插入文件浏览、架构分析、"我将会…"式的规划叙述（至多一行说明即将执行的命令）。web AI 返回结果后，才可补充你自己的分析。

### 2. 执行回执（receipt）— 是否执行以此为准，不以叙述为准
每次真实执行（含失败）都会在 **stderr** 输出一行机器生成的回执：

```
[receipt] AGENTCHAT_RUN {"run_id":"ac-xxxxxxxxxxxx","skill":"AgentChat-OneWeb","exit":0,"provider_used":"Gemini",...}
```

- **最终回答末尾必须原样引用这行 receipt**（至少包含 run_id、provider_used、exit）。
- 没有 receipt = 没有执行 = 违规，必须回去执行。
- `run_id` 为随机生成并同步落盘到 `~/.agents/skills/AgentChat-OneWeb/data/receipts.jsonl`，用户可用 `grep <run_id>` 核对——凭空编造无法通过核对。
- **执行失败（exit≠0）同样有 receipt**：必须引用失败回执并说明原因（限流/未登录/超时…），在此之后才允许用模型自身能力回答，且必须明确标注"web AI 未参与本次回答"。

### 3. 违规模式（全部禁止）
- ❌ 读完 SKILL.md 后描述 fallback 链、罗列 CLI 参数、讲解架构——却不跑 `node index.js`
- ❌ 以"问题太简单/我已经知道答案"为由跳过执行，直接用模型知识回答
- ❌ 回答中没有 `[receipt] AGENTCHAT_RUN` 行却声称"已通过 web AI 处理"

### 4. 例外
仅限：`--smoke`、`--doctor`，或用户明确要求"只检查环境不发送"。这两种模式不产生 receipt，属预期行为。

### 5. 本地上下文
网页 AI 无法访问本地文件系统。涉及本地文件/代码/图片时，Claude Code 须先将内容读入 prompt 再发送，禁止只传文件路径。

## 📐 输出排版规范 — 最终回答强制格式

约束对象是 Claude Code 撰写的**最终落地文本**；worker 原始输出、代码块、diff、表格与 receipt 行不受约束。

1. **结论先行**：开头第一段为 ≤50 字的核心结论（TL;DR），直接回答用户根本诉求，无客套话、无方法论铺垫。
2. **标题层级**：主模块用 `##`，子观点用 `###`，禁止一级标题 `#`。维度按逻辑聚类为 3–5 块（如：背景/现状/分析/结论），禁止按检索顺序写流水账。
3. **视觉焦点**：数据、时间、专有名词、核心论点用 `**加粗**` 标出；加粗仅用于焦点引导，每个自然段不超过 2 处。
4. **列表纪律**：只允许单层无序列表 `*`，禁止任何多级嵌套列表（保证终端/聊天框阅读体验）。
5. **文本密度**：叙述性自然段 ≤3 句，新逻辑分支必须换行分段；禁止"总而言之""基于以上搜索结果""作为一个人工智能"等无实质信息的过渡句。
6. **信息隔离**：引用 web AI 原文片段或外部链接时必须放入 `>` 引用块并标注来源 provider，与自己的分析严格区分。
7. **豁免条款（优先级高于第 1–6 条）**：
   * `[receipt] AGENTCHAT_RUN {...}` 行（或各步 run_id 清单）必须原样保留在回答末尾的代码块中，禁止改写、加粗、省略——受强制规则 §2 约束。
   * 降级/失败披露（如"N 个角色降级""web AI 未参与本次回答"）属流程透明性要求，不算冗余过渡句，不得删除。
   * 代码块、diff、表格不受段落长度与列表层级限制。

## 🖼️ 图片生成协议 (Image Generation Protocol)

### 触发条件

当用户请求涉及以下任一关键词时，触发图片生成协议：

* **生成类**: 生成图片、画图、制图、绘制、作图、生成图、create image、generate image、make image
* **图表类**: 流程图、架构图、示意图、思维导图、图表、拓扑图、chart、diagram、flowchart、mindmap、Mermaid
* **可视化类**: 可视化、visualization、illustration、infographic、DALL·E、Imagen、Midjourney

### 1. Prompt 自动增强（强制 — 传 `--image` flag，v14 起由 index.js 内置）

检测到图片生成请求时，**必须**在命令中加入 `--image` flag：

```bash
node ~/.agents/skills/AgentChat-OneWeb/index.js --image "<用户原始prompt>"
```

index.js 会在进程内把标准增强指令（"请使用你的图片生成模型/工具主动生成…"）追加到 prompt 末尾，并在 telemetry 中记录 `image_prompt_enhanced: true`。**禁止手工改写 prompt 来替代 `--image`** —— 手工追加是纯 prose 约束，属于 receipt 机制要消灭的那类"叙述性合规"；flag 路径是机器可验证的（telemetry 可查）。

如果用户已明确指定 `--from=ChatGPT`（DALL·E）或 `--from=Gemini`（Imagen），优先使用该 provider 的生图能力：`--image --from=Gemini`。

### 2. 图片自动下载（强制 — index.js 内置）

index.js 在收到 web AI 响应后，**自动执行**以下步骤：

1. 扫描响应文本中的图片 URL：
   * Markdown 语法：`![alt](url)`
   * HTML 标签：`<img src="url">`
   * 直链：以 `.png`/`.jpg`/`.jpeg`/`.gif`/`.webp`/`.svg` 结尾的 URL
2. 将每张图片下载到 **用户级资产目录**（默认 `$HOME/.agentchat/assets`）。覆盖顺序：`--download-dir=PATH` → `$AGENTCHAT_ASSETS_DIR` → `$AGENTCHAT_HOME/assets` → `$HOME/.agentchat/assets`。相对路径相对 cwd 解析；`.env` 值为字面量，`~` 不展开。无图片 URL 时不创建目录。
3. 文件名格式：`ai-image-{YYYYMMDD-HHmmss}-{pid}-{序号}.{ext}`（v14 加入 pid，避免并发 worker 同秒写同名互相覆盖）
4. 下载结果摘要（`## 📥 Downloaded Images` 段落）：**stdout 为 TTY 时**（人类直接运行）附加在响应末尾；**stdout 为管道时**（execute.js / Python SDK / MCP server 消费）摘要只走 stderr，stdout 保持"AI 响应原文"机器契约不被污染，成功/失败计数记入 receipt（`images_ok` / `images_failed`）。

**v14 硬限制**（下载 URL 来自 web AI 响应这一不可信文本，可被 prompt injection 操控）：
* 每次响应最多下载 **20 张**，超出部分在摘要中明确标记为 skipped
* 单张 **30MB** 上限；下载阶段总预算 **120s**；tier-2 页面内 fetch 带 25s AbortSignal（此前无超时——一个挂起的图片端点会让整个进程永不退出）
* 所有 tier 均做 **payload 嗅探**：HTTP 200 返回的 HTML 错误页判定为下载失败，不再落盘为损坏的 `.png`
* **拒绝 loopback / link-local / RFC1918 私网地址**（如 `http://127.0.0.1:9222/...` —— 注入的 URL 曾可把 CDP 调试端点数据写进用户目录）；内网/测试环境可用 `AGENTCHAT_ALLOW_PRIVATE_IMAGE_HOSTS=1` 放行
* 相对 `Location:` 重定向与 303 已正确跟随；重定向目标同样过 blocked-host 检查

如果响应中无图片 URL，该步骤为零开销 no-op。

### 3. 下载目录说明

默认写入 **`$HOME/.agentchat/assets`**（与 sessions / `.env` 同一用户级树），不写入调用方 cwd，也不写入 skill 安装目录。Python SDK 与 MCP 消费 stdout，不依赖这些文件。

* `--download-dir=/abs/path` 或 `AGENTCHAT_ASSETS_DIR` 覆盖默认
* `--download-dir=.` 恢复旧行为（写入当前工作目录）
* `--no-download-images` 禁用自动下载，且不创建资产目录
* 仓库 `.gitignore` 忽略根目录 `ai-image-*` 与 `/.agentchat/`，兜住 cwd 残留与可选的仓库内缓存

---

## 🖼️ 图片上传协议 (Image Upload Protocol)

### 触发条件

当用户请求涉及以下模式时，触发图片上传协议：

* **明确上传指令**: 上传图片、传图、发图片、把图片发给AI、upload image、send image to AI
* **图片路径引用**: 用户在消息中提及 `.png`/`.jpg`/`.jpeg`/`.gif`/`.webp`/`.bmp` 等图片文件路径
* **视觉分析请求**: 分析这张图、看看这张图片、describe this image、what's in this picture

### 1. 自动识别图片路径（强制）

当用户说"把图片上传给AI"或类似指令时，**必须**从用户消息中提取图片文件路径，然后使用 `--image-path` 标志：

```bash
node ~/.claude/skills/AgentChat-OneWeb/index.js --image-path="<图片绝对路径>" "<用户prompt>"
```

**路径解析规则**：
* 用户提供的路径可能是相对路径（相对于当前工作目录 `$PWD`）或绝对路径
* index.js 会自动将相对路径解析为绝对路径
* 支持多次 `--image-path` 上传多张图片

### 2. 粘贴流程（index.js 内置 — 无需人工操作）

当 `--image-path` 被指定时，index.js 在 provider 管线中自动执行以下步骤：

1. **读取图片文件**：从磁盘读取图片，转为 base64 编码，检测 MIME 类型
2. **写入剪贴板**：通过 async Clipboard API（`navigator.clipboard.write`）将图片写入系统剪贴板
3. **粘贴到对话框**：聚焦 AI 聊天输入框，按 `Ctrl+V` 粘贴图片
4. **等待上传完成**：等待 2.5s 让 web UI 处理图片附件
5. **输入提示词**：在图片粘贴完成后，输入用户的文本 prompt
6. **发送**：点击发送按钮

**备用路径**（当 Clipboard API 不可用时）：
* 模拟 paste 事件：创建 `DataTransfer` 包含图片 `File` 对象，分发 `ClipboardEvent('paste')`
* **Composer 文件输入**（v24.1）：沿编辑器向上找到第一个包含 `input[type=file]` 的祖先节点，直接 `setInputFiles()`。上传后以 `button[aria-label*="Remove attachment"]` 数量增长作为确认信号。
* 最终兜底：将 `<img>` 标签注入 contenteditable 编辑器

**CSP 阻断的 provider（Muse）**：muse.ai 的 CSP 拒绝 `fetch('data:…')`，导致上述两个剪贴板分支在构造 data-URI Blob 时即失败。此类 provider 的 adapter 声明 `imageUpload: 'file-input'`，管线直接走 Composer 文件输入，不再尝试剪贴板。

### 3. 支持的图片格式

| 格式 | MIME Type | 扩展名 |
|------|-----------|--------|
| PNG | `image/png` | `.png` |
| JPEG | `image/jpeg` | `.jpg`, `.jpeg` |
| GIF | `image/gif` | `.gif` |
| WebP | `image/webp` | `.webp` |
| BMP | `image/bmp` | `.bmp` |
| SVG | `image/svg+xml` | `.svg` |
| TIFF | `image/tiff` | `.tiff`, `.tif` |
| AVIF | `image/avif` | `.avif` |
| ICO | `image/x-icon` | `.ico` |

单文件上限 **50MB**。

### 4. 使用示例

```bash
# 单张图片
node ~/.claude/skills/AgentChat-OneWeb/index.js --image-path=./screenshot.png "分析这张截图的内容"

# 多张图片
node ~/.claude/skills/AgentChat-OneWeb/index.js \
  --image-path=./before.png \
  --image-path=./after.png \
  "比较这两张图片的差异"

# 指定 provider 上传
node ~/.claude/skills/AgentChat-OneWeb/index.js \
  --image-path=./photo.jpg \
  --from=Gemini \
  "描述这张照片"
```

### 5. AI Agent 调用规范

当用户说"上传图片给AI"或类似指令时，调用 agent 必须：

1. **识别图片路径**：从用户消息中提取图片文件路径
2. **验证文件存在**：确认图片文件存在于用户系统中
3. **构造命令**：使用 `--image-path=<绝对路径>` 标志
4. **执行命令**：运行 `node ~/.claude/skills/AgentChat-OneWeb/index.js --image-path=... "prompt"`
5. **引用 receipt**：按强制规则 §2 在最终回答中引用 `[receipt] AGENTCHAT_RUN` 行

**禁止行为**：
* ❌ 用 `--image` 代替 `--image-path`（前者是生图意图，后者是上传意图）
* ❌ 先描述图片内容再用文本发给 AI——必须上传原始图片文件
* ❌ 跳过 `--image-path` 只用文本描述图片

---

## Trigger

Use this skill when:
- The user asks to send a prompt to "any available AI"
- Gemini quota is known to be exhausted and a fallback is needed
- The user wants automatic provider failover without manual switching
- Running batch prompts where individual provider reliability matters
- The user wants to upload an image to an AI chat (use `--image-path` flag)

Do NOT use for: interactive conversations that need multi-turn context (each provider has independent session state).

**When to use THIS skill**:
- Multi-provider with automatic fallback. Use for reliability, batch processing, or when you don't care which AI answers.
- For Gemini-specific Max reasoning depth, use `--from=Gemini` to force Gemini first in the chain.
- For image upload: use `--image-path=<path>` to paste images into the chat before the prompt.

---

## 配置加载 (.env 解析 — v31 跨目录支持)

skill 启动时通过 `skills/lib/cdp.js` 内联的 `loadDotEnv()` 安全加载 `.env`（永不 shell-sourced；纯文本 KEY=VALUE 解析器）。查找顺序命中即停：

| # | 路径 | 说明 |
|---|------|------|
| 1 | `$AGENTCHAT_ENV_FILE` | 强制覆盖（CI/测试） |
| 2 | `$AGENTCHAT_HOME/.env` | 用户级目录覆盖 |
| 3 | `$HOME/.agentchat/.env` | **用户级默认（推荐）** — 任意 cwd 都能命中 |
| 4 | `<entry-point 向上爬，每级父目录 .env>` | 入口脚本所在目录到 `/` 的 12 级祖先链 |
| 5 | `<__dirname>/../../.env` + `<process.cwd()>/.env` | legacy 兜底 |

**跨目录使用**（任意 cwd 调用 `~/.agents/skills/.../index.js`）：

```bash
# 推荐：让 ~/.agentchat/.env 指向仓库 .env（一次性，所有终端/工具自动继承）
mkdir -p ~/.agentchat
ln -sf /path/to/AgentChat/.env ~/.agentchat/.env

# 或：单次显式覆盖
AGENTCHAT_ENV_FILE=/path/to/AgentChat/.env \
  node ~/.agents/skills/AgentChat-WebSubAgent/index.js --search "..."
```

**未找到任何 .env 时**：stderr 立即输出 `[agentchat-env] NOT LOADED — 候选列表 + 3 修复选项`（不烧 provider 预算再失败）。成功时仅一行 `[agentchat-env] loaded <path>`，无密钥回显。

### Quota-safe ChatGPT timeout recovery (opt-in)

Set `AGENTCHAT_CHATGPT_RESUME_ON_TIMEOUT=1` in the recommended user-level file, `~/.agentchat/.env`, to enable ChatGPT-only no-resend recovery. The process environment still has higher precedence than `.env`. The setting is disabled by default and does not change Gemini, Claude, Kimi, or any other provider.

After a ChatGPT prompt has been submitted, a visible stop-generation control is authoritative evidence that generation is still active. Once the control disappears, the assistant response must remain unchanged for the existing 10-second stability window before it is accepted as complete. The mere presence of an assistant DOM node at the deadline is never completion proof.

The enabled mode permits one normal per-provider observation budget plus exactly one additional budget on the same `https://chatgpt.com/c/<conversation-id>` conversation. Parent subprocess watchdogs allow both budgets plus the existing shutdown grace. If the second budget expires, AgentChat stops fallback and exits `10` with this stderr contract while leaving stdout empty:

```text
[oneweb] AGENTCHAT_PENDING {"status":"submitted_pending","provider":"chatgpt","conversation_url":"https://chatgpt.com/c/...","safe_to_resend":false}
```

`safe_to_resend: false` is the quota-safety guarantee: the submission is committed, so callers must not retry it on ChatGPT or another provider. If a conversation URL cannot be captured, the field is omitted and the relevant browser tab is kept for manual recovery; the no-resend guarantee is unchanged.

Resume an existing conversation read-only with:

```bash
node ~/.agents/skills/AgentChat-OneWeb/index.js \
  --resume-chatgpt="https://chatgpt.com/c/<conversation-id>" \
  --timeout=300000
```

Resume mode opens that exact conversation in a dedicated page and never locates, fills, or submits the prompt editor. It prints the completed answer to stdout with exit `0`, or emits the same pending line with exit `10` if generation is still active. Non-HTTPS, non-ChatGPT, homepage, non-conversation, credential-bearing, query-bearing, or prompt-combined resume invocations fail as usage errors before browser navigation.

Conversation URLs are transient recovery data. They may appear in the immediate pending result, but are never written to receipts, fallback telemetry, or a persistent pending registry.

---

## Fallback Chain (Priority Order)

```
Gemini → ChatGPT → Claude → Grok → Kimi → Qwen → MiniMax → ChatGLM → Doubao → MiMo → DeepSeek → Muse
(newest Hydrogen + high reasoning default; Argon fallback)         (last resort)
```

First available provider wins. Each step falls through ONLY on confirmed unavailability (quota/auth/model-degraded), never on transient network errors.

---

## Provider Availability Detection

每个 provider 在发送 prompt 前会经过 3 层检查：

| 检查层 | 检测内容 | 失败行为 |
|--------|---------|---------|
| **L1: 可达性** | 页面能否加载、是否需要登录 | 跳过 → 下一个 provider |
| **L2: 可用性** | 输入框是否可编辑、是否被限流 | 跳过 → 下一个 provider |
| **L3: 模型质量** | Pro/高级模型是否可用 | Gemini 特有，其他 provider 跳过 |

### Gemini 特殊处理
Gemini 默认使用并**必须验证选中当前菜单里最新的 Hydrogen（newest Hydrogen，非 Neon/Flash/Lite/Pro/Ultra/Spark，亦非泛型 composer「Hydrogen」）及高推理（high reasoning：当前 UI 的 High / 高 / 詳盡徹底 / 高階 / 延伸思考 同类控件）**。`Neon`、`Flash`、`Flash-Lite`、`Pro`、`Ultra`、`Spark`、标准思考与任何复用 tab 上的既有状态都不满足默认契约。不要硬钉字面 `4 Hydrogen`——菜单里实际有的最新 Hydrogen 才是默认。菜单里没有 Hydrogen 时才回退到 newest Argon。遗留的 `AGENTCHAT_GEMINI_MODEL=flash` **不会**继续强迫 Flash + 延伸思考，而是别名到 Hydrogen 默认。
模型激活策略（2026-12-03；Argon 默认已被 Hydrogen 取代，Argon 仅作缺席回退）：
1. **newest Hydrogen + high reasoning**（默认，未设 / `hydrogen` / `argon` / 遗留 `flash`）— 仅在 Gemini 已验证菜单中确认「最新 Hydrogen」与「高推理」两项均勾选后发送 prompt；无 Hydrogen 时回退 newest Argon + 高推理
2. **Pro Extended Thinking**（`AGENTCHAT_GEMINI_MODEL=pro`）— 深度推理 + 延伸思考；Pro 不可用时只降级到已验证的 **newest Hydrogen + high reasoning**
3. **newest full Flash + high reasoning**（`AGENTCHAT_GEMINI_MODEL=full-flash`）— 显式 opt-in，仅当菜单里仍有完整 Flash
4. **Composer 任務 (default)** — `AGENTCHAT_GEMINI_COMPOSER_MODE` 未设或为 `task` 时，模型验证之后必须点选并验证输入框下方的 **任務 / Task** chip（自定义 MCP / @ 连接器只在此模式绑定）。`chat`（對話 / Chat）为显式 opt-in。顶层 `@` 芯片是连接器（WebCodex Local Projects、SkillWiki）；**GrokSearch / trends 是 WebCodex 内部 project/server，不是额外的 `@` 芯片**。适配器在 Task 验证后按 `geminiMcpLayers.js` 分类并写入 `cfg.mcp_connectors` / `cfg.mcp_inner_projects`。
5. **Task 必须插入 `@Webcodex Local Projects`** — 自定义 `input()` 在 `fill('')` 清空之后打 `@Webcodex` 并只点 WebCodex Local Projects 行，再用键盘追加 prompt（与 ChatGPT `@Web search` 相同：paste/fill 会抹掉 mention）。缺芯片则 `ERR_MODEL_DEGRADED`。`AGENTCHAT_GEMINI_NO_MCP_MENTION=1` 可关闭。不要点 SkillWiki / GrokSearch / trends，也不要对内建工具第一行按 Enter。
6. 无法选择或验证请求的状态（模型、composer 模式、或 Task mention）→ Gemini 本轮失败，正常 fallback chain 交给下一个 provider；绝不以 Neon / Flash / Pro / Spark / 标准思考 / 页面现有模型冒充默认 Hydrogen，也绝不以未验证的 對話 chip 冒充 任務。Composer 上泛型「Hydrogen」「Argon」「Flash」aria 只是诊断，不能代替两条已选菜单行的验证。

降级触发条件由各 adapter 的 `quotaPatterns` 定义（`lib/providers/adapters/<name>.js`），
是权威来源。SKILL.md 不再维护第二份副本（过去已出现与代码不一致的漂移）。

---

## Prerequisites

```bash
# 0. ⚠️ CRITICAL: 必须使用系统 Chrome + 含登录态的 profile
#    复制并编辑项目 .env 文件：
#      cp .env.example .env
#    关键配置:
#      CHROMIUM_PATH=/usr/bin/google-chrome-stable  (REQUIRED — 必须设为系统 Chrome，留空会报错退出；拒绝 ms-playwright 路径)
#      CHROME_PROFILE=~/.chrome-debug-profile
#    如果未配置，所有 AI 网站的登录态会丢失！

# 1. Chrome debug 在端口 9222 运行 — v16 起完全自动，零外部脚本依赖
#    index.js 端口不通时自动启动 Chrome（AGENTCHAT_NO_AUTOSTART=1 关闭）：
#      Tier 1: 平台启动脚本（若部署了 scripts/ — 仓库完整 clone 场景）
#      Tier 2: 内嵌启动器 — 直接定位 Chrome 二进制并以加固 flag 集启动。
#              workbuddy 等只拷贝 skills 树的宿主（scripts/ 永远缺失）走此路径。
#    skill-only 部署（workbuddy / ~/.agents/skills/）只需保证:
#      a) .env 放在 skills/ 的上级目录（与 scripts/ 本应在的位置相同），
#         或设 AGENTCHAT_ENV_FILE 指向它 — Node 侧自 v16 起自行安全加载 .env
#      b) .env 里 CHROMIUM_PATH 指向系统 Chrome（Windows 例:
#         C:\Program Files\Google\Chrome\Application\chrome.exe；
#         未设时按标准安装路径自动探测，含 Edge 兜底）
#      c) Windows + agent 宿主（skill 装在 ~/.agents/skills/ 等）: skill 进程
#         看不到仓库根的 .env 与 scripts/（lib 的候选路径会解析到
#         ~/.claude/.env）。用两个逃生门环境变量接回来（设为用户级，
#         工具调用子进程自动继承）:
#           setx AGENTCHAT_ENV_FILE    "C:\path\to\AgentChat\.env"
#           setx AGENTCHAT_SCRIPTS_DIR "C:\path\to\AgentChat\scripts"
#         否则 skill 只会按默认值探测 127.0.0.1:9222 + ~/.chrome-debug-profile，
#         与 ps1 按仓库 .env 启动的 Chrome（自定义端口/profile）分裂 —— 端口
#         探测失败后再拉起的同 profile 实例会被 Windows 单例机制吸收秒退。
#         v18 起: 内嵌启动器经 WMI 创建 Chrome（脱离工具调用的 Job Object，
#         不再随 run 结束被连带杀掉）；启动前侦测占用 profile 的存活实例
#         （仅回收 PID 文件记录的受管实例，他人实例快速报错）；拒绝浏览器
#         默认 User Data 目录（Chrome ≥136 在其上静默禁用调试端口）。
#    手动预启动（可选，完整 clone 下更快）：
#    Linux/macOS:
bash scripts/chrome-debug
#    Windows (PowerShell；首次使用加 --first-login 登录 Gemini):
#      scripts\run-helper.cmd chrome-debug --first-login
#    WSL2 注意: WSL 内 127.0.0.1 是 VM 而非 Windows 宿主。Chrome 跑在
#    Windows 侧时需设 CDP_HOST=<Windows 宿主 IP>（见 .env.example）。

# 2. CDP 可达
curl -s http://127.0.0.1:9222/json/version | python3 -c "import json,sys; print(json.load(sys.stdin).get('Browser','FAIL'))"

# 3. playwright-core (npm, ~3MB)
(cd ~/.agents/skills/AgentChat-OneWeb && npm install)
#    ⚠️ 本 skill 依赖同级 skills/lib/ 共享库（require('../lib/…')）——
#    安装到 ~/.agents/skills/ 时必须整棵拷贝：AgentChat-OneWeb/ 与 lib/ 并排。
#    只拷 AgentChat-OneWeb/ 会在启动时报出带修复指引的 FATAL（v14 起，不再是裸 MODULE_NOT_FOUND）。
#    IndependentTasks 同样需要 sibling `lib/providers/chain.js` that exports
#    PROVIDER_KEYS. A stale copy that only has PROVIDER_CHAIN fails loud
#    (`ERR_PROVIDER_KEYS`, refresh hint) instead of `includes` on undefined.
#    After tests, refresh ~/.agents/skills runtime files without replacing
#    data/, node_modules/, receipts, or user .env.

# 4. 至少一个 AI service 已登录 (Chrome profile 中)
#    各 service 登录 URL:
#    Gemini:  https://gemini.google.com/u/0/app
#    ChatGPT: https://chatgpt.com/
#    Claude:  https://claude.ai/
#    Qwen:    https://www.qianwen.com/?source=tongyigw
#    Kimi:    https://kimi.moonshot.cn/
#    MiniMax: https://agent.minimaxi.com/
#    Doubao:  https://www.doubao.com/chat/
```

---

## Invocation

```bash
# 基本用法 — 自动遍历 fallback chain（默认保留浏览器标签）
node ~/.agents/skills/AgentChat-OneWeb/index.js "Your prompt"

# 执行完毕后自动清理浏览器标签
node ~/.agents/skills/AgentChat-OneWeb/index.js --close "Your prompt"

# 指定超时 (ms)
node ~/.agents/skills/AgentChat-OneWeb/index.js --timeout=600000 "Long prompt..."

# 从 stdin 读取
echo "Prompt from pipe" | node ~/.agents/skills/AgentChat-OneWeb/index.js

# 环境检查 (不发送 prompt)
node ~/.agents/skills/AgentChat-OneWeb/index.js --smoke

# CDP 连通性检查
node ~/.agents/skills/AgentChat-OneWeb/index.js --doctor

# 强制指定起始 provider (跳过前面的)
node ~/.agents/skills/AgentChat-OneWeb/index.js --from=ChatGPT "prompt"

# 上传图片并提问（可重复 --image-path 上传多张）
node ~/.agents/skills/AgentChat-OneWeb/index.js --image-path=./photo.png "描述这张图片"
node ~/.agents/skills/AgentChat-OneWeb/index.js --image-path=a.png --image-path=b.jpg "比较这两张图片"

# 提取的生成图默认落到 ~/.agentchat/assets；--download-dir=. 写回调用方 cwd
node ~/.agents/skills/AgentChat-OneWeb/index.js --image --download-dir=. "画一张架构图"

# Read an existing ChatGPT conversation without sending a prompt
node ~/.agents/skills/AgentChat-OneWeb/index.js --resume-chatgpt="https://chatgpt.com/c/<conversation-id>" --timeout=300000

# Muse: default is a new session (https://muse.ai/thread/new). Main chat or an
# existing thread is opt-in. A standing Muse tab on a different path is left
# in place; OneWeb opens a new tab instead of navigating it away.
node ~/.agents/skills/AgentChat-OneWeb/index.js --only=muse "prompt"
node ~/.agents/skills/AgentChat-OneWeb/index.js --only=muse --resume-muse=https://muse.ai/ "prompt"
node ~/.agents/skills/AgentChat-OneWeb/index.js --only=muse --resume-muse=https://muse.ai/thread/<uuid> "prompt"
```

### CLI Flags

| Flag | 说明 |
|------|------|
| `--timeout=N` | 总超时 (ms)，包含所有 provider 尝试时间，默认 600000 |
| `--timeout-per-provider=N` | 单个 provider 超时 (ms)，默认取 `timeout / 2` 或 180000 |
| `--from=NAME` | 从指定 provider 开始，跳过链中前面的。NAME 可缩写不区分大小写 |
| `--single` | 只尝试 `--from` 指定的那一个 provider，失败即返回，不级联到链中后续 provider。给需要自己做跨 provider 降级+加锁的调用方用（如 AgentChat-IndependentTasks），避免子进程内部级联绕开调用方的互斥锁 |
| `--only=NAME` | `--from=NAME --single` 的合并简写（程序化调用方使用；未知 NAME 会 fail loudly 而非静默回退） |
| `--locale=xx_XX` | 强制 Gemini UI 语言 profile（`zh_CN` / `zh_TW` / `en` / `ja`），跳过自动检测。Python SDK 的 `locale=` 参数即透传此 flag |
| `--smoke` | 环境检查：遍历所有 provider 确认至少一个可达 |
| `--doctor` | CDP 端口连通性检查 |
| `--close` / `--close-browser` | 执行完毕后关闭所有 tab 和浏览器连接（默认保留） |
| `--image` | 图片生成意图：index.js 进程内追加标准生图增强指令并记录 `image_prompt_enhanced` telemetry（见图片协议 §1） |
| `--image-path=PATH` | 图片上传：读取本地图片文件，粘贴到 AI 聊天对话框后再发送 prompt（可重复使用多次以上传多张图片）。触发条件见图片上传协议 §4 |
| `--download-dir=PATH` | 覆盖提取图落盘目录。默认 `$HOME/.agentchat/assets`。`.` 即调用方 cwd。路径含 `=` 时用 prefix slice 解析。 |
| `--no-download-images` | 禁用图片自动下载（默认启用，从响应中提取图片 URL 下载到资产目录） |
| `--resume-chatgpt=URL` | Read-only ChatGPT recovery: open an existing validated `/c/<id>` conversation, never type or send, and return its completed answer or exit 10 pending |
| `--resume-muse=URL` | Muse chat target: `main` / `https://muse.ai/` (Main chat), `new` / `https://muse.ai/thread/new` (default), or `https://muse.ai/thread/<uuid>`. Also `AGENTCHAT_MUSE_URL`. CLI wins over env. |

> 未识别的 `--flag` 会打 `WARN` 日志后忽略（v14 起；此前静默丢弃，是 `--locale` 空转数月、`--keep-tabs` 曾被拼进 prompt 这一类 bug 的根源）。`--from=` / `--only=` 空值会以 exit 64 硬失败。`--only`/`--single` 下 provider 名必须**精确匹配** key 或显示名（子串匹配仅在级联路径作为人类便利保留）。

---

## Output & Telemetry

- **stdout**: 成功时输出 AI 响应原文
- **stderr**: 诊断日志，`[fallback]` 前缀；plus one `[oneweb] AGENTCHAT_STATE {json}` line and one `[receipt] AGENTCHAT_RUN {json}` line (AQ-008 / D11)
- **telemetry**: 写入 `~/.agents/skills/AgentChat-OneWeb/data/fallback-telemetry.jsonl`

Python SDK (`agentchat/session.py`) parses `AGENTCHAT_STATE` (then the receipt). It does not scrape human `✓ USED` / `Fallback chain:` lines. The state object matches the Muse doctor / PR #12 probe schema — `state` ∈ `ready|needs_human|blocked`, `reason` is a sub-kind (`null` when ready), plus SDK fields:

```json
{
  "state": "ready",
  "reason": null,
  "seat": "AgentChat",
  "port": 9222,
  "display": null,
  "checked_at": "2026-10-11T00:00:00.000Z",
  "provider_used": "Gemini",
  "fallback_chain": ["gemini"],
  "model_used": "Hydrogen",
  "total_ms": 1500,
  "exit": 0,
  "run_id": "ac-xxxxxxxxxxxx"
}
```

```json
{
  "timestamp": "2026-07-01T...",
  "provider_used": "ChatGPT",
  "providers_tried": ["Gemini"],
  "fallback_reasons": {"Gemini": "ERR_RATE_LIMITED"},
  "prompt_length_chars": 1500,
  "response_length_chars": 3200,
  "total_ms": 45000,
  "exit_code": 0
}
```

---

## Exit Codes

| Exit | Code | Meaning |
|------|------|---------|
| 0 | — | Success — response on stdout |
| 1 | `ERR_NO_CDP` | Chrome CDP 端口不可达 |
| 2 | `ERR_NO_PROVIDER` | 所有 provider 不可用 (全部未登录/需认证) |
| 3 | `ERR_SAFETY_REJECTED` | 当前 provider 安全过滤拒绝 (已尝试所有) |
| 4 | `ERR_INTERNAL` | 内部错误 (Node 异常、CDP 断开等) |
| 5 | `ERR_RATE_LIMITED` | 所有 provider 均被限流 |
| 9 | `ERR_ALL_EXHAUSTED` | 遍历了全部 provider，全部不可用 |
| 10 | `ERR_TIMEOUT` | 总超时，或已提交的 opt-in ChatGPT 请求仍为 `submitted_pending`（不得重发） |
| 64 | `EX_USAGE` | 用法错误（空 prompt / `--from=`、`--only=` 空值）。v14 前误用 exit 1，与 ERR_NO_CDP 冲突，会让编排方把调用方 bug 当成"浏览器挂了"终止整条链。用法错误同样产生 receipt |

---

## Architecture

```
index.js
├── main()                    — CLI 入口，解析参数
├── tryAllProviders()         — 按链遍历 provider，返回第一个成功
├── RUNNERS (factory-built)   — provider runners via createProviderRunner()
│   ├── gemini                — config: lib/providers/adapters/gemini.js
│   ├── chatgpt               — config: lib/providers/adapters/chatgpt.js
│   ├── claude                — config: lib/providers/adapters/claude.js
│   ├── grok                  — config: lib/providers/adapters/grok.js
│   ├── kimi                  — config: lib/providers/adapters/kimi.js
│   ├── qwen                  — config: lib/providers/adapters/qwen.js
│   ├── minimax               — config: lib/providers/adapters/minimax.js
│   ├── chatglm               — config: lib/providers/adapters/chatglm.js
│   ├── doubao                — config: lib/providers/adapters/doubao.js
│   ├── mimo                  — config: lib/providers/adapters/mimo.js
│   ├── deepseek              — config: lib/providers/adapters/deepseek.js
│   └── muse                  — config: lib/providers/adapters/muse.js (draft/best-effort)
├── helpers/
│   ├── isProviderTabOpen()   — tab dedup (shared with smokeTest)
│   ├── log() / startTimer()  — 终端输出 (lib/terminal.js)
│   └── connectWithRetry()    — CDP 连接 + 重试 (lib/cdp.js)
└── constants/
    └── PROVIDER_CHAIN        — 优先级顺序 + URL
```

### 核心设计决策

1. **One page per invocation** — 每次调用创建独立 tab，默认保留浏览器不关闭（`--close` 可启用自动清理）。
2. **New tab per provider** — 每个 provider 尝试使用独立 tab（通过 `context.newPage()`）。
   失败后关闭当前 tab，为下一个 provider 创建新 tab。
3. **Quota detection via DOM** — 不依赖 HTTP 状态码，而是检查页面 DOM 内容判断是否被限流。
4. **No cross-provider context** — 不对不同 provider 之间传递上下文。每次都是独立的 prompt。
5. **Verified newest Hydrogen + high reasoning default; Pro / full-flash opt-in** — Gemini 默认必须在已验证模型菜单中确认 **当前最新的 Hydrogen** 与 **高推理** 都已选中（不钉死 4）；无 Hydrogen 时回退 Argon。无法验证任一项则本 provider 失败并降级，绝不使用 Neon、Flash、Pro、Spark 或标准思考伪装成功。遗留 `AGENTCHAT_GEMINI_MODEL=flash` 别名到 Hydrogen。Pro Extended 通过 `AGENTCHAT_GEMINI_MODEL=pro` 显式启用；完整 Flash 通过 `full-flash` 显式启用。

---

## Provider-Specific Implementation Notes

每个 provider 的特殊行为定义在 `lib/providers/adapters/<name>.js` 中（配置驱动，非硬编码），SKILL.md 仅保留关键差异供 AI 调用参考：

| Provider | 关键差异 | 详见 |
|----------|---------|------|
| **Gemini** | 默认严格选中并复开菜单验证 **菜单内最新 Hydrogen + 高推理**（不钉 4；无 Hydrogen 时 Argon；Composer 泛型 Hydrogen/Argon/Flash aria 不是证明）；Pro Extended opt-in (`AGENTCHAT_GEMINI_MODEL=pro`)、完整 Flash opt-in (`full-flash`)、bursty 输出检测、120s stop-btn 延长、Action Toolbar 完成锚点、搜索→回答间隙 grace re-read | `adapters/gemini.js` |
| **ChatGPT** | 3 层输入策略 (clipboard→simulated paste→chunked keyboard)、React 发送按钮状态验证 | `adapters/chatgpt.js` |
| **Claude** | ProseMirror 编辑器、"Thinking" 占位符过滤、嵌入搜索块剥离 | `adapters/claude.js` |
| **Qwen** | React SPA 3s 延迟、stop-btn detached 模式、模型名前缀剥离 | `adapters/qwen.js` |
| **Kimi** | 每次调用新建会话、send-button-container disabled 检测、自适应稳定性窗口 (5-30s) | `adapters/kimi.js` |
| **MiniMax** | TipTap/ProseMirror 异步挂载 4s 延迟、`<div aria-label="发送消息">` 非 button 发送 | `adapters/minimax.js` |
| **ChatGLM** | 智谱清言 React SPA、中文 UI、agentic 工具/搜索阶段 stillWorkingCheck | `adapters/chatglm.js` |
| **Doubao** | 字节跳动 React SPA、CSS Modules 哈希类名、agentic 工具/搜索阶段 stillWorkingCheck | `adapters/doubao.js` |
| **MiMo** | React SPA 4s 延迟、DOM 遍历定位发送按钮 (无可靠 CSS selector) | `adapters/mimo.js` |
| **DeepSeek** | 标准管线、ds-markdown 响应 | `adapters/deepseek.js` |
| **Muse** | Draft/best-effort 选择器；链末位；live CDP prove 待 Karl 重开 social/browser。默认新会话 `/thread/new`（`--resume-muse=main` 回 Main chat，`--resume-muse=https://muse.ai/thread/<uuid>` 续旧线程）；导航复用按 **origin + pathname** 判定；quota 扫描忽略 `[data-message-role]` 与会话侧栏（`nav[aria-label="Side chats"]`），历史里的 "rate limit" 不再误判为限流 | `adapters/muse.js` |

---

## Adding a New Provider

1. 创建 `lib/providers/adapters/<name>.js` 导出 config 对象（参考现有 adapter；Muse 等 draft adapter 优先 durable generics）
2. 在 `PROVIDER_CHAIN` 数组中添加 entry（`PROVIDER_KEYS` 由 chain 派生，自动注册到 RUNNERS）
3. Config 的关键字段: `url`, `authDomains`, `editorSelectors`, `sendSelectors`/`sendFallback`, `responseSelectors`
4. 函数返回 `{success: true, response: string}` 或 `{success: false, reason: string}`
   - `reason` 必须是: `"quota"` | `"auth"` | `"error"` | `"timeout"`
5. 更新 demo hub / `webextended.html` provider 列表与 product-map 测试中硬编码的数量文案

---

## Code Location

- `index.js` — CLI 入口 + fallback 编排器
- `lib/providerFactory.js` — 10-step config-driven pipeline (所有 12 个 provider 共享)
- `lib/providers/adapters/<name>.js` — 各 provider 差异配置
- `lib/providers/chain.js` — 优先级顺序 (与 IndependentTasks 共享的单一真相源)
- `SKILL.md` — AI-facing operational guide
- `package.json` — npm metadata (playwright-core)
