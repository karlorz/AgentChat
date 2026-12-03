# AgentChat-OneWeb Changelog

## 2026-12-03 — Gemini default is newest Hydrogen + high reasoning
- **[P0] Overlay false block (`adapters/gemini.js`)**: live Gemini empty-state greeting `你有什麼需要幫手？` matches OVERLAY_SEL (`[class*="overlay"]`) with no close button. `overlay_check` returned `unrecognized overlay stuck` and Gemini exited 9 before the model picker ran (receipt `ac-6b11028f35467b4afacf209e`). Skip that greeting family and `skipUndismissableFurniture`, same as ChatGPT `What can I help with`.
- **[P0] Hydrogen default (`geminiModelSwitch.js`)**: live Gemini composer (2026-12-03) exposes **日常協助 / 4 Hydrogen** and **更深入的分析 / 4 Neon**, not Argon. Default now selects the **newest Hydrogen item in the verified model menu** plus **高 / 詳盡徹底**. Argon remains fallback when Hydrogen is absent. Neon is not the default. Composer generic "Hydrogen" aria is diagnostics only; checked menu rows are the proof.
- **[P0] `AGENTCHAT_GEMINI_MODEL` routing**: unset / `hydrogen` / `argon` / `default` / legacy `flash` all resolve to the Hydrogen daily path. Explicit opt-in remains `pro` and `full-flash`.
- **[fix] Receipt accuracy**: `model_used` reflects the verified daily model, reporting `Argon` when Hydrogen is absent and the Argon fallback is used.
- **[test]** `test_gemini_model_switch.js` live Hydrogen+Neon fixture; `test_gemini_overlay_furniture.js`.

## 2026-10-21 — Muse image upload via composer file input
- **[P0] CSP clipboard miss (`providerFactory.js`)**: muse.ai rejects `fetch('data:…')`, so both clipboard paste tiers died before an attachment existed. New `attachImagesViaFileInput` walks up from the editor to the first ancestor `input[type=file]`, `setInputFiles`s the paths in one call, and confirms against a page-wide attachment-chip count (baseline + N). Adapter `imageUpload: 'file-input'` skips clipboard; other providers keep clipboard first with file-input as fallback. Chip selector is `imageUploadConfirmSelector` on the adapter.
- **[test]** `test_muse_image_upload.js`.

## 2026-10-21 — Extracted images land in `~/.agentchat/assets`
- **[P1] Destination (`lib/assetsDir.js` + `index.js`)**: provider-extracted images no longer write to `process.cwd()`. Default is `$HOME/.agentchat/assets` (same user-level tree as `.env`). Override order: `--download-dir=PATH` → `$AGENTCHAT_ASSETS_DIR` → `$AGENTCHAT_HOME/assets` → `$HOME/.agentchat/assets`. `--download-dir=.` restores the old cwd dump. `--no-download-images` still skips the phase and does not create the directory.
- **[P1] Lazy mkdir**: `downloadAllImages` `mkdirSync`s only after the no-URL early return, so empty responses leave the dest uncreated. A non-directory dest throws; `main()` keeps the raw stdout and logs `Image download phase failed`.
- **[P2] Flag parse**: `--download-dir=` uses prefix slice so a path containing `=` is not truncated. `.env` values stay literal (`~` is not expanded).
- **[docs/test]** OneWeb SKILL.md download section + CLI table; `.env.example`; repo `.gitignore` `/ai-image-*` and `/.agentchat/`; `test_assets_dir.js`; v13 wiring assertion now checks `destDir` + `result.page`.
- **Not in this change**: Muse composer `imageUpload: 'file-input'` stays a separate commit.

## 2026-10-15 — Gemini required `@Webcodex Local Projects`
- **[P0] Mention after Task (`geminiMcpLayers.js` + Gemini `input`)**: live Gemini chat `13e5344e1cc51b40` stayed on Task + Argon but searched Drive/Gmail/VM because the composer had no `@Webcodex Local Projects` chip. Task mode now types `@Webcodex` (not bare `@`, so Avatar/Skills are not first), clicks only the WebCodex Local Projects menuitem, verifies the chip, then keyboard-appends the prompt. Factory/Gemini `fill('')` still runs first and would wipe a preInput mention. Do not pick SkillWiki, GrokSearch, or trends. Do not Enter the first built-in row. Leftover `@Webcodex` is Escape+Backspace on miss. Fail-closes `ERR_MODEL_DEGRADED`. Opt-out `AGENTCHAT_GEMINI_NO_MCP_MENTION=1`.
- **[test]** mention picker + adapter fill-then-mention contract in `test_gemini_mcp_layers.js`.

## 2026-10-15 — Gemini MCP connector vs inner project
- **[P1] Two-layer names (`geminiMcpLayers.js`)**: live Gemini/ChatGPT tables listed `GrokSearch` and `trends` as if they were extra `@` connectors. They are **inner projects/servers inside WebCodex Local Projects**. Top-level `@` chips are WebCodex Local Projects and SkillWiki only. After Task verify, the adapter scans composer chips, logs both layers, and stores `cfg.mcp_connectors` / `cfg.mcp_inner_projects`. Receipt `ac-6ad07d99292fadac24fa2cc0` (ephemeral Task tab) confirmed the split.
- **[test]** `test_gemini_mcp_layers.js`.

## 2026-10-15 — Gemini composer Task vs Chat
- **[P0] Composer mode (`geminiComposerMode.js`)**: live Gemini under the input is a 對話/任務 (Chat/Task) segmented pair. Custom MCP / @ chips bind in **任務**, not 對話. Default `AGENTCHAT_GEMINI_COMPOSER_MODE=task`; `chat` is explicit opt-in. Verify-by-effect: both chips present, requested chip exclusively selected (ancestor `selected` class or group `--gem-active-index`). Do not pin `gem-segmented-button-*` as identity. Fail-closes `ERR_MODEL_DEGRADED` if the requested chip cannot be verified, same as a model-picker miss.
- **[P0] Adapter**: `preInputHook` runs `ensureComposerMode` after the verified Argon/Pro/full-flash path.
- **[docs/test]** locales `composerChat`/`composerTask` for zh_CN, zh_TW, en, ja; `.env.example`; `test_gemini_composer_mode.js`.

## 2026-10-14 — Gemini default is newest Argon + high reasoning
- **[P0] Live follow-up (`geminiModelSwitch.js`)**: receipt `ac-6acee57714b5d172011de08a` selected **4 Argon** then fail-closed because the high-reasoning scan ran on a just-toggled menu before thinking rows filled. Stay on the already-open verified menu (do not click the picker again), poll up to 5s for high-reasoning text, expand a thinking-level parent if present, and dump visible menu rows on miss. Live dump `ac-6aceeb7846fcc0f8d180d658` showed the parent label is **思考水平** (not 思考程度). Receipt `ac-6aceebb5efa25010f590ada0` expanded that parent: High is **高 詳盡徹底** (Low **低 快捷高效** was still selected). Match `高 …` / 詳盡徹底, reject Low/Medium, and re-expand the parent on verify so the checked High row is visible.
- **[P0] Argon default (`geminiModelSwitch.js`)**: Live Gemini web composer (2026-10-14) exposes **Argon**, not newest full Flash + a Flash-era 延伸思考 row. Default now selects the **newest Argon item in the verified model menu** (no pinned version string) plus the current **high reasoning** control (High / 高階 / Extended Thinking family). Composer generic "Argon"/"Flash" aria is diagnostics only; checked menu rows are the proof. Reused tabs that are not verified latest Argon + high reasoning fail `ERR_MODEL_DEGRADED` instead of sending.
- **[P0] `AGENTCHAT_GEMINI_MODEL=flash` must not fight**: unset / `argon` / `default` / legacy `flash` all resolve to Argon. Explicit opt-in remains `pro` (Pro Extended, fallback to Argon+high) and `full-flash` (newest full Flash + high reasoning if still in the menu).
- **[P0] Shared switcher**: OneWeb, WebSubAgent, and IndependentTasks Gemini paths all go through `lib/geminiModelSwitch.js` + `adapters/gemini.js`. No Spark 任務 composer path.
- **[docs/test]** SKILL.md, `.env.example`, `test_gemini_model_switch.js`: default contract is newest Argon + high reasoning; Flash helpers remain as opt-in coverage.

## 2026-10-12 — ChatGPT homepage starter chips are not overlays
- **[P0] ChatGPT overlay false block**: chatgpt.com homepage suggestion chips (`Find emails I can unsubscribe from`, `Find the latest docs related to a project…`, `Prep me for my next meet`) match OVERLAY_SEL (`[class*="dialog"]` / `[class*="overlay"]`) but have no close button. `checkOverlays` then returned `unrecognized overlay stuck` and a logged-in ChatGPT session exited 9 (`ALL_EXHAUSTED`) at `overlay_check`.
- **Fix**: `adapters/chatgpt.js` `skipOverlayPatterns` for those chips plus `What can I help with`. Same pattern as MiMo's permanent footer skip.
- **Follow-up**: after the chip skip, overlay_check then stuck on a sidebar title (`Fix SSH Host Key`). `skipUndismissableFurniture` skips undismissable OVERLAY_SEL hits that are short single-line titles, or when `#prompt-textarea` is already visible. Real quota/auth overlay text still hard-blocks.
- **Stop-button drift**: add ChatGPT `stop-generating-button` / `Stop streaming` / `停止生成` selectors.
- **Response DOM drift (2026-10-12 live)**: chatgpt.com conversation turns no longer expose `.markdown` or `data-message-author-role`. Assistant text is in `[class*="MarkdownRoot"]`. Do not use `[data-markdown-copy]` — it also wraps the user bubble and echo-rejects the prompt as `submitted_pending`. Copy `chatgpt.js` and `providerFactory.js` into `~/.agents/skills/lib/` for skill-only installs.

## 2026-10-11 — AQ-008 / D11 machine JSON for the Python SDK
- **[P1] Tagged stderr state line**: every OneWeb ask() path (success and failure) now emits `[oneweb] AGENTCHAT_STATE {json}` in addition to the existing `[receipt] AGENTCHAT_RUN` line. Stdout stays the raw AI response.
- **[P1] PR #12 schema**: the state object always includes the Muse doctor 6-key probe fields `{state, reason, seat, port, display, checked_at}` (`state` ∈ `ready|needs_human|blocked`; `reason` is a sub-kind, `null` when ready; never a concatenated `needs_human:muse_login` string) plus SDK fields `provider_used`, `fallback_chain`, `model_used`, `total_ms`, `exit`, `run_id`.
- **[P1] Python SDK**: `agentchat/session.py` parses that JSON (STATE, then receipt). It no longer regex-scrapes human `✓ USED` / `Fallback chain:` / `Pro Extended` / `ms total` stderr.
- **[test]** `skills/lib/test/test_machine_json.js`, `test/test_session_parse.py`

## 2026-09-28 — Restore Gemini English Pro Extended menu parity
- **[P0] Current English locale detection**: recognize Gemini's `Open mode picker, currently ...` aria-label and discover it with case-insensitive model-button selectors. The visible model control remains authoritative when browser and page language differ.
- **[P0] Extended-thinking selection**: allow the English `Extended thinking` row even though it also matches the generic `Thinking` pattern; generic parent rows remain excluded. This restores the focused behavior from upstream PR #14 without merging unrelated old `dev` changes.
- **[test]** Expand `test_gemini_model_switch.js` with legacy/current English locale labels, cross-locale Extended-row contracts, and a source assertion against the old self-excluding predicate.

## 2026-09-15 — IndependentTasks PROVIDER_KEYS fail-loud + success telemetry length
- **[P0] IndependentTasks stale-install crash**: a `~/.agents/skills` copy of `lib/providers/chain.js` that exported only `PROVIDER_CHAIN` made `FALLBACK_CHAIN` undefined, then `FALLBACK_CHAIN.filter` threw `Cannot read properties of undefined (reading 'includes')` before send. IndependentTasks now `resolveProviderKeys()` at load: missing/empty keys throw `ERR_PROVIDER_KEYS` with a refresh hint (CLI exits 4). Keys are never silently derived from `PROVIDER_CHAIN`.
- **[P1] Success telemetry length**: `tryAllProviders` now sets `ctx.telemetry.response_length_chars` from the returned response on the normal success path (previously only the ChatGPT resume path wrote it; live Gemini shorts recorded 0 while stdout had the reply).
- **[test]** `test_provider_keys.js`, `test_oneweb_telemetry_length.js`
- **Install refresh**: copy changed runtime files into `~/.agents/skills` without replacing `data/`, `node_modules/`, receipts, or user `.env`. Include `lib/providers/chain.js` (`PROVIDER_KEYS` export) and IndependentTasks `index.js`.

## 2026-09-15 — Opt-in quota-safe ChatGPT timeout recovery
- **Incident reproduced**: a long ChatGPT response remained active at the local deadline, but the existing assistant DOM node was returned as a 214-character success. Later attempts opened additional ChatGPT conversations and consumed more usage instead of reading the already-submitted request.
- **ChatGPT-only completion proof**: when `AGENTCHAT_CHATGPT_RESUME_ON_TIMEOUT=1`, a visible stop-generation control means active generation; after it disappears, response text must remain stable for the existing 10-second window. A partial DOM node at the deadline cannot satisfy success.
- **Same-conversation recovery**: a proven submission receives exactly one additional per-provider observation budget on its validated `https://chatgpt.com/c/<id>` conversation. Context loss may reopen that exact URL within the same recovery clock; it never grants a third budget and never resubmits the prompt.
- **Committed pending contract**: second-budget expiry emits `[oneweb] AGENTCHAT_PENDING`, exits 10, sets `safe_to_resend:false`, and stops OneWeb, shared-executor, WebSubAgent, and IndependentTasks fallback for the affected request. Completed IndependentTasks siblings are preserved.
- **Read-only resume**: `--resume-chatgpt=<conversation-url>` observes an existing conversation without locating or operating the composer. Invalid or prompt-combined URLs fail before navigation.
- **Privacy and compatibility**: pending URLs are immediate result data only and are excluded from receipts and telemetry. The feature is disabled by default; non-ChatGPT providers and legacy ChatGPT timeout behavior are unchanged.

## 2026-08-23 (v36) — Gemini 默认改为菜单感知的 newest full Flash（取代 v34 的 3.6 钉死）
- **[P0] 菜单感知默认 Flash (`geminiModelSwitch.js`)**: 默认不再硬钉字面 **`3.6 Flash`**。`ensureFlash()` 在已验证的 Gemini 模型菜单中，于完整 Flash 候选项（`/\\bFlash\\b/i` 且不含 Lite/Pro/Ultra，且带前导版本号）里选取**版本号最新**的一项，再独立勾选 **延伸思考**。泛型 composer「Flash」、Flash-Lite、Pro、Ultra 一律拒绝。菜单里一个完整 Flash 都没有 → 与今日相同，返回 false / `ERR_MODEL_DEGRADED`
- **[P0] zh_TW 不再因缺 3.6 误失败**: 实况菜单若已下架 3.6、只剩如 `2.5 Flash` + Lite/Pro/泛型 Flash，现会选中 `2.5 Flash` + 延伸思考，而不是因为找不到字面 3.6 就降级
- **[P0] Pro 回退不变契约、只换目标**: `AGENTCHAT_GEMINI_MODEL=pro` 仍走 Pro Extended；Pro 不可用时回退到上述**已验证 newest full Flash + Extended Thinking**，不是任意 Flash
- **[docs] SKILL.md + index.js**: 默认描述改为「菜单内最新完整 Flash + 延伸思考」，不再写死 3.6。v34 历史条目保留，本条明确宣布 3.6 pin 已被取代
- **[test] `test_gemini_model_switch.js`**: 3.6 仍是合法完整 Flash 候选项；Lite/Pro/Ultra/泛型 Flash 仍拒绝；Lite+3.6+Pro 选 3.6；3.7+3.6 选 3.7；无 3.6 的 zh_TW fixture 选 2.5 Flash；延伸思考仍为 `isDefaultFlashExtendedMenuState` 必要条件


## 2026-08-13 (v35) — Chrome CDP 生命周期整合（共享引擎）
- **[重构] 单一生命周期引擎 (`scripts/lib/chrome-debug-lifecycle.cjs` 新增)**: 旧的 Python Playwright daemon（`start-chrome-debug.py`，disconnect 即重启）已删除；`start-chrome-debug.sh` / `start-chrome.ps1` / `chrome-debug.sh` 变为兼容委托，全部转发到共享引擎。跨平台命令契约: `bash scripts/chrome-debug`（POSIX）或 `scripts\run-helper.cmd chrome-debug`（Windows，经 Git Bash）
- **[行为] `lib/cdp.js` Tier-1 自动启动改走共享引擎**: `findStartScript()` 现返回 `run-helper.cmd`/`chrome-debug` 桥；默认一次性启动，仅 `AGENTCHAT_CHROME_DAEMON=1` 时追加 `--daemon`（显式 opt-in 监督模式）。内嵌启动器（Tier-2）保留为 skill-only 部署兜底
- **[行为] 用户退出 Chrome 不再重启**: daemon 监督模式下仅异常退出（非零 exit/信号）触发有界指数退避重启（默认最多 5 次）；正常退出结束监督并清理 ownership 状态。`--stop`/`--restart` 只作用于经验证归属（PID + 启动身份 + 引擎命令行匹配）的监督者子树，不用 pkill/端口扫描
- **[配置] `CHROME_PROFILE` > `CHROME_DEBUG_PROFILE`（兼容别名）；`CDP_PORT` > `CHROME_DEBUG_PORT`**；诊断（`--dry-run --json` / `--status`）报告配置来源
- **[test] 新增 `test_chrome_debug_lifecycle.js`（29 断言）与 `test_chrome_debug_dispatch.js`（34 断言）**: 零依赖 fake-Chrome fixture（临时目录 + 可控 exit code）；覆盖桥接分发、配置优先级、一次性启动、daemon 正常退出不重启、异常退出有界重启、归属 stop、stale 状态安全 no-op、Windows 适配器静态契约。全套 `npm test` 9 ran / 0 failed

## 2026-08-12 (v34) — Gemini 默认严格锁定 3.6 Flash + 延伸思考
- **[P0] 双状态默认契约 (`geminiModelSwitch.js`)**: 2026-08 Gemini 菜单将模型和思考模式拆成独立行；默认 `AGENTCHAT_GEMINI_MODEL=flash` 现仅在实际菜单同时勾选 **`3.6 Flash`** 与 **`延伸思考`** 后才发送 prompt。泛型 composer aria「Flash 延伸思考」仅作诊断，不能代替两条已选菜单项的验证
- **[P0] 选择与复验**: 精确选中 `data-mode-id` 对应的 `3.6 Flash` 后，重新打开已经过结构证明的 Gemini 模式菜单，选择延伸思考；再次复开菜单并轮询两项 `.selected` 状态。任一项找不到、不可点或未确认 → `ERR_MODEL_DEGRADED`，正常 fallback，不会在 Pro、Flash-Lite 或标准思考下误报成功
- **[P1] Pro 幂等性修正**: 所有模型现可使用延伸思考，故 Pro 早期判定从「aria 含延伸」改为「aria 同时含 Pro 和延伸」；`Flash 延伸思考` 不再被误认成 `Pro Extended`
- **[test] 双状态回归**: 新增 `3.6 Flash + 延伸思考` 成功、缺失延伸失败、`Pro + 延伸` 失败及 Flash Extended 不等于 Pro Extended 的单元契约；live CDP 复验确认实际菜单中 `3.6 Flash` 和 `延伸思考` 均为 `.selected`

## 2026-08-12 (v33) — Gemini 默认严格锁定 3.6 Flash（后由 v34 双状态契约取代）
- **[P0] 默认 Flash 精确模型契约 (`geminiModelSwitch.js`)**: `AGENTCHAT_GEMINI_MODEL` 未设或为 `flash` 时，Gemini 必须选择并在重新打开的模型菜单中验证勾选 **`3.6 Flash`**；不再将任意含「Flash」的按钮 aria 当成成功，也绝不降级到 `3.5 Flash-Lite`、`3.1 Pro` 或复用 tab 的既有模型
- **[P0] 缓存投毒修复**: 旧 `openModelMenu()` 把「任意含两个文本项的 overlay」当作模型菜单；Upload tools（`上載同工具`）因此被缓存为 `modelButton`，随后 Flash 切换在上传菜单找不到 Flash 后按 lenient policy 在 **3.1 Pro** 下继续回答。现菜单必须含至少两个可见 Gemini mode-option 结构（`data-mode-id` / `bard-mode-option-*`）才会被接受或写缓存；v2 cache schema 自动丢弃所有旧缓存项
- **[P0] 选择态验证**: 切换后不再依赖 composer 的泛型「Flash」文案（无法区分 3.6 与 Flash-Lite）；重新打开已验证模型菜单，读取 `.selected` mode item，并只接受文本精确匹配 `3.6 Flash`
- **[P1] 真诚失败策略**: 默认 3.6 Flash 无法选择或验证时抛 `ERR_MODEL_DEGRADED`，交由正常 fallback chain 继续；不再有 `policy=lenient` 下以页面当前 Pro / Flash-Lite 冒充成功的路径。Pro opt-in 不可用时也只降级到 v34 要求的已验证 **3.6 Flash + 延伸思考**
- **[test] 新增 `test_gemini_model_switch.js`**: 覆盖 3.6 精确目标匹配、Flash-Lite/Pro 排除、Gemini mode-menu 与 Upload tools overlay 区分，以及 `.selected` 选择态判定

## 2026-08-12 (v32) — Gemini 模型策略翻转 + Pro Extended 鲁棒性
- **[P0] 模型策略翻转 (`adapters/gemini.js` preInputHook)**: Gemini 默认从 Pro Extended Thinking 改为 **Flash 模型**（免费 tier、速度快）。Pro Extended 通过 `AGENTCHAT_GEMINI_MODEL=pro` 显式启用（需订阅、3-5 分钟深度推理）。此前每次 Gemini 调用都先尝试 Pro Extended，订阅不可用或 UI 漂移时浪费 ~20s 模型切换预算后才降级到 Flash；现默认路径直接 `ensureFlash()`，零 Pro 尝试开销
- **[P0] Pro Extended 预算提升 (`adapters/gemini.js` + `index.js`)**: Pro Extended + 网页搜索可耗时 3-5 分钟，默认 180s per-provider 预算在思考阶段耗尽 → 空回复/超时 → 降级到 ChatGPT。新增 `providerTimeoutOverride` 配置字段，`AGENTCHAT_GEMINI_MODEL=pro` 时提升到 360s；`index.js` 的 `perProvTimeout` 计算读取此覆盖。Flash 保持 180s 默认
- **[P0] 提取阶段 grace re-read (`adapters/gemini.js` postResponseHook)**: 搜索→回答间隙（搜索卡片折叠后、正文开始流式前）可导致稳定性轮询误判"完成"，提取到搜索状态文本 → `validateResponseComplete` 判 `search_only` → 返回空 → "Response too short or empty"。现 `postResponseHook` 在验证失败时执行有界 grace re-read（30s 内每 3s 重读响应元素），捕获延迟到达的正文文本；仅触发于当前失败路径，不影响成功提取
- **[P1] Pre-gen streak 上限提升 (`adapters/gemini.js` looksLikePreGeneration)**: `MAX_PREGEN_STREAK=8`（~16s）对 Pro Extended 思考阶段过低——仅产出 thinking 状态文本 60-180s 时提前耗尽 streak → 误判完成 → 空提取。Pro 模式下提升到 90（~180s），匹配提升后的预算；Flash 保持 8
- **[P1] locale 检测修复 (`geminiModelSwitch.js` + `locales/gemini.js`)**: Google 2026-08 将 zh-TW 按钮从「開啟模式挑選器」改为「開模式選擇器，目前係 <模型>」，旧检测正则只认「開啟|挑選」→ 误判 locale=en → Pro 项匹配 `Advanced` 失败（菜单实际是「3.1 Pro 進階數學和程式碼」）。新增 `開模式|選擇器|目前係|目前為` 等标记；启发式关键字补 `3.1`/`3.6`
- **[docs] SKILL.md + .env.example**: 更新 Gemini 特殊处理段（Flash 默认、Pro opt-in）、设计决策、Provider 差异表；.env.example 新增 `AGENTCHAT_GEMINI_MODEL` 配置项
- **不变量（v34 已取代）**: receipt 字段、exit code 集合和 CLI flags 不变；默认模型选择曾要求已验证的 `3.6 Flash`，v34 进一步要求同时验证 `延伸思考`；不再支持 `AGENTCHAT_GEMINI_MODEL_POLICY=strict/lenient` 的任意既有模型继续路径。
- **验证证据**:
  - **Superseded**: “Flash 默认 … 返回” was a false-positive validation: the model selector cache had been poisoned with the Upload tools button, selection failed, and lenient mode continued under the active **3.1 Pro** tab. v33 replaced this with a selected-menu-item proof for `3.6 Flash`; v34 additionally requires the separately selected Extended Thinking row.
  - Pro Extended: `AGENTCHAT_GEMINI_MODEL=pro --from=Gemini` 搜索 prompt → `gemini: Pro Extended Thinking active` → 118s 返回（locale 修复后 3.1 Pro + 延伸思考激活成功）
  - 回归套件: `node test/run.js` → 6 ran, 1 failed (pre-existing kimi hold cap drift, unrelated), 1 skipped

## 2026-08-12 (v31) — 跨目录 .env 查找 + 可操作加载诊断
- **[P0] 跨目录 .env 查找 (`skills/lib/cdp.js` v16 → v31)**: skill-only 部署 (`~/.agents/skills/`、`~/.claude/skills/`) 下，v16 的 `__dirname/../../.env` 解析到不存在的 `~/.agents/.env`，`process.cwd()/.env` 取决于调用方工程 — `AGENTCHAT_DISABLED`、`CHROME_PROFILE`、`PROXY_SERVER` 等关键环境变量全部静默回退到默认值，Qwen 绕过 `AGENTCHAT_DISABLED=qwen` 重新入链 → auth@auth_check 失败 + 3 分钟预算空烧。现查找顺序（命中即停）:
  1. `$AGENTCHAT_ENV_FILE`（强制覆盖，已存在）
  2. `$AGENTCHAT_HOME/.env`（用户级目录覆盖）
  3. `$HOME/.agentchat/.env`（**用户级默认**，跨部署/跨工程推荐）
  4. 入口脚本向上爬 12 级祖先目录的 `.env`（仓库布局自动命中根；部署布局在第 3 步或 null 终止）
  5. `<__dirname>/../../.env` + `<process.cwd()>/.env`（legacy 兜底）
- **[P1] 可操作加载诊断**: 第一次 `loadDotEnv()` 自动 emit 一行到 stderr —
  - 成功: `[agentchat-env] loaded <abs path>`（无密钥回显）
  - 失败: `[agentchat-env] NOT LOADED — none of the following paths exist:` + 完整候选列表 + 3 修复选项
  - 通过 `_announced` 模块级 guard 防多次 announce；通过 `_loadedOnce/_loadedPath/_loadedCandidates` 缓存让任何重入为 O(1) 不重复 fs 探测
  - **配置缺失立即可见，零 provider 预算消耗**（v16 行为：先烧 3 分钟再返回 exit 2）
- **[docs] OneWeb + WebSubAgent SKILL.md + .env.example**: 新增/更新「配置加载」段，记录 5 步查找顺序表 + 跨目录使用方案 + NOT-LOADED 输出示例；Prerequisites 段去除已过时的 `setx` 指引（v18 临时方案，被用户级默认覆盖）
- **不变量**: `process.env` wins（永远不覆盖已设变量）；receipt 字段不变；exit code 集合不变；`AGENTCHAT_ENV_FILE` 仍是第一位
- **验证证据** (handoff 报告同款):
  - `~/.agents/skills/AgentChat-WebSubAgent/index.js --smoke` 跨目录调用 → 65s 完成 3/4 provider
  - `~/.agents/skills/AgentChat-WebSubAgent/index.js --search "Respond with exactly: PONG"` 跨目录 → 16.4s kimi 返回 PONG
  - 仓库根 `--smoke` → 同结果，无回归
  - `HOME=/nonexistent-homedir --doctor` → 完整候选列表 + 3 修复选项，无密钥回显

## 2026-08-07 (v24) — 图片上传协议 (Image Upload Protocol)
- **[P1] 图片上传管线 (`index.js` + `lib/providerFactory.js`)**: 新增 `--image-path=PATH` CLI flag，支持在发送 prompt 前将本地图片文件粘贴到 AI 聊天对话框。流程：读取图片→base64编码→async Clipboard API 写入剪贴板→Ctrl+V 粘贴→等待上传→输入 prompt 文本。支持 png/jpg/gif/webp/bmp/svg/tiff/avif/ico 格式，单文件 50MB 上限
- **[P1] 双重备用粘贴路径 (`pasteImagesToEditor` / `fallbackPasteImage`)**: 主路径走 async Clipboard API + Ctrl+V；备用路径走模拟 ClipboardEvent + DataTransfer（进程内，无 OS 剪贴板竞争）；最终兜底走 contenteditable 直接注入 `<img>` 标签
- **[P2] 多图片支持**: `--image-path` 可重复使用，支持一次上传多张图片
- **[docs] SKILL.md**: 新增「图片上传协议」完整章节——触发条件、粘贴流程、支持格式、使用示例、AI Agent 调用规范；CLI flags 表新增 `--image-path` 行；Invocation 新增图片上传示例；Trigger 列表新增图片上传场景

## 2026-07-19 (v18) — Windows CDP 端口不可达四联修
- **[P0] Job Object 陪葬 (`lib/cdp.js` + `scripts/start-chrome.ps1`)**: agent 宿主的工具调用跑在 kill-on-close Job 里，Node `detached: true` 不设置 `CREATE_BREAKAWAY_FROM_JOB`，autostart/Start-Process 出来的 Chrome 在 skill 进程退出瞬间被连带杀掉——"回答完问题，下一轮 ERR_NO_CDP" 的直接成因。现: 内嵌启动器与 ps1 均经 WMI `Win32_Process.Create` 创建进程（父进程 WmiPrvSE.exe，位于任何调用方 Job 之外），同时拿到真实 PID 写入 PID 文件保持 `-Stop` 互操作；WMI 不可用时降级为 plain spawn 并显式告警
- **[P0] Windows 单例吸收 (`launchChromeDirect`)**: Windows Chrome 单例是命名 mutex/消息窗口而非 `Singleton*` 文件——v16 的删文件解锁在 Windows 上是 no-op，同 profile 已有存活实例时新 chrome.exe 被吸收秒退、端口永不绑定、傻等 45s 后报泛化失败。现: 启动前经 CIM 扫描持有 `--user-data-dir=<profile>` 的 chrome/msedge/chromium 进程；命中且为 PID 文件记录的受管实例 → `taskkill /T /F` 回收后重启，他人实例 → 快速 loud-fail 并给出 PID 与三条处置指引（POLICY 不变: 绝不动用户自己的 Chrome）。`Singleton*` 文件清理收窄至 POSIX
- **[P0] `index.js` 硬编码 `127.0.0.1` 无视 CDP_HOST**: OneWeb 自拼 CDP_URL 与 lib/cdp.js 分叉，WSL2 按 .env.example 配了 `CDP_HOST=<Windows 宿主 IP>` 仍探测 VM 内 loopback → 每轮 ERR_NO_CDP。现: 改用 lib 导出的 `CDP_URL` 单一事实源（CDP_HOST + CDP_PORT + v16 .env 加载全部生效）
- **[P1] 早退检测与诊断对齐 ps1 (`waitForPortOrDeath`)**: 内嵌启动器新增 PID 存活监视（1.5s 宽限 + 死亡后二次探测端口以容忍单例转交），launched 进程死亡即刻中止等待并给出定向 reason（单例吸收 / AV 拦截），不再烧满 45s；win32 失败路径追加 `netstat -ano | findstr :<port>` 诊断输出
- **[P1] Chrome ≥136 默认目录守卫**: `CHROME_PROFILE` 指向浏览器默认 User Data 目录（Win/Linux/macOS 三平台布局识别）时直接拒绝并说明——Chrome ≥136 在默认数据目录上静默禁用 `--remote-debugging-port`，旧行为是端口永不打开的无声超时
- **[docs] SKILL.md**: Windows agent 宿主部署段新增 `setx AGENTCHAT_ENV_FILE / AGENTCHAT_SCRIPTS_DIR` 逃生门——skill-only 布局下 lib 的 .env 候选路径解析到 `~/.claude/.env`，仓库根配置（CDP_PORT/CHROME_PROFILE/CHROMIUM_PATH/PROXY_SERVER/CDP_HOST）此前对 skill 进程完全不可见，是端口/profile 分裂的根源
- 新增 `test_v18_windows_cdp.js` — CDP_URL 接线断言（源级 + 子进程环境功能验证）、`winArgQuote` CommandLineToArgvW 语义、WMI 命令构造（PS 单引号转义）、`parseProfileHolders`（带引号/尾斜杠/大小写/非命中排除）、默认 User Data 目录识别三平台正反例、`isProcessAlive`、`waitForPortOrDeath` 死亡早退时间界

## 2026-07-17 (v17) — 反脆弱层：墙检测 / ARIA 定位层 / 浏览器级准入控制
- **[P0] 墙检测 (`lib/pageHealth.js` 新增)**: CAPTCHA / 登录墙 / 限流拦截页的单次 evaluate 检测——结构性证据 (reCAPTCHA/hCaptcha/Turnstile/Cloudflare/Arkose iframe、challenge form、可见 password 输入) 无条件判定; 文案证据受双门限 (页面无可见聊天编辑器 + body <1500 字符) 防误报。设计立场: **检测并交给人, 绝不绕过**。三处接线: 导航后 (同 URL 渲染的墙, URL 检查抓不到)、编辑器找不到时 (墙是 "no editor" 的头号真实成因)、响应等待超时时 (发送后弹出的会话过期/限流)。分类 captcha/login→`auth` (触发 recoveryHint)、ratelimit→`quota` (exit 5 重试语义), 替代原先烧完预算归 `error`/`timeout` 的静默模式
- **[P1] ARIA 定位层**: `findEditableElement` 在 CSS 列表全灭后、shadow-DOM 启发式之前插入 `getByRole('textbox')` 语义层 (主流抗漂移首选: role 定位在 class 重命名/hash class churn 下存活)。三层命中打 `_fsTier` 标签落入 `ctx.telemetry.editor_tier`——aria/heuristic 命中即 adapter selector 列表已漂移的早期告警, 无需等全灭
- **[P1] 浏览器级准入信号量 (`lib/locks.js`)**: `acquireBrowserSlot`/`releaseBrowserSlot` 复用既有原子锁全部竞态防护 (TOCTOU rename、死 PID 回收、30min TTL、orphan 恢复), 跨进程封顶同一 Chrome 内并发页面自动化数 (`AGENTCHAT_MAX_CONCURRENT_PAGES`, 默认 3, 上限 16)——provider 锁只序列化同 provider, 7 个 worker 打 7 个**不同** provider 的并发爆发此前不受任何约束。等待带 1.5–3s 抖动; 等待耗尽显式降级为不限流并告警 (准入控制不引入新死锁类); 获得 slot 后 0.3–1.2s 抖动打散屏障释放的同步爆发。主流程 try/finally 包裹, 崩溃路径由死 PID 回收兜底
- **[P2] auth 恢复提示全覆盖**: 无专属 recoveryHint 的 provider 现打通用指令 (在调试 Chrome 中手动完成登录/人机验证)
- 新增 `test_v17_resilience.js` — 33 断言 (三类墙判定、编辑器否决+长度门限误报防护、隐藏元素否决、slot 信号量语义与有界等待、8 组接线断言); 既有 57+19+15 断言全部保持通过

## 2026-07-17 (v14)
- **[P0] 图片下载阶段挂死修复**: tier-2 页面内 `fetch()` 此前无任何超时——一个挂起的图片端点让 `page.evaluate` 永久 pending, CDP socket 维持事件循环, 进程永不退出 (无 stdout flush、无 receipt); IndependentTasks 的 SIGTERM 看门狗随后把**答案已经完成**的 run 杀成 provider 失败。现: 页内 AbortSignal 25s + evaluate 外层 Promise.race 30s (late loser 吞掉避免 unhandledRejection) + 全阶段 120s 预算 + 单响应 20 张上限 (超出 loud-fail)
- **[P0] direct 下载 tier 补齐 payload 嗅探**: HTTP 200 返回的 HTML 错误页此前直接落盘为损坏 `.png` 且报 status:ok (v13 只修了 browser tier); 现 buffered + sniffImageExt 门禁, 并加 30MB 单张上限 (含 content-length 预检与流式计数中断)
- **[P0/安全] 响应内 URL 属不可信输入**: 拒绝 loopback/link-local/RFC1918 目标 (`![x](http://127.0.0.1:9222/json/list)` 注入曾可把 CDP 调试端点元数据——含所有 tab 的 debug websocket URL——写入用户 cwd, 且带 cookie 的 browser tier 可探测内网); `AGENTCHAT_ALLOW_PRIVATE_IMAGE_HOSTS=1` 放行 (测试/内网用)。重定向目标同检
- **[P1] 重定向修复**: 相对 `Location:`(极常见) 此前直接断链, 303 不跟随; 现 `new URL(loc, base)` 解析、仅跟 http(s)、上限 3 跳
- **[P1] 空 `--only=`/`--from=` 冒充修复**: `''.includes('')` 恒真 → 空值经子串回退静默解析到 chain[0]=Gemini, 在 --single 下运行与调用方持锁 provider 不同的实例 (正是 loud-fail 要防的互斥破坏); 现 parse 期 exit 64 硬失败; 且 --single/--only 下 provider 名必须精确匹配 (子串便利仅保留在级联路径)
- **[P1] stdout 机器契约去污染**: 管道模式下 "📥 Downloaded Images" 摘要不再追加进响应正文 (execute.js/SDK/MCP 逐字消费 stdout 作为 AI 回答, 摘要曾混入子代理裁决文本); 摘要改走 stderr, 计数入 receipt (`images_ok`/`images_failed`); TTY 人类直跑行为不变。downloadAllImages 返回值新增 `rawResponse`/`summary` 字段
- **[P1] 用法错误 exit 1 → 64 (EX_USAGE)**: 与 ERR_NO_CDP 解除冲突 (execute.js 的 conflation guard 所述问题), 且用法错误现在也产生 receipt
- **[P1] providerFactory 检查顺序**: overlay 处理提前到 body 级 quota 扫描之前——可关闭的升级弹窗 ("请升级…" 命中 COMMON_CN_QUOTA_PATTERNS) 曾把可用 provider 误判为 quota 整轮跳过
- **[P2] 未知 `--flag` WARN 而非静默丢弃** (--locale 空转/--keep-tabs 进 prompt 的 bug 类根除); 无效 timeout 值 WARN; `--image` flag: 生图增强指令由 index.js 进程内追加 (SKILL.md §1 从 prose 约束改为机器可验证), telemetry 记 `image_prompt_enhanced`
- **[P2] 其他**: 下载文件名加 pid (并发 worker 同秒覆盖) + `wx` 写入防клobber; DIRECT_URL_RE query 段不再吞尾随 `)`; smokeTest 空 context 给修复指引而非 TypeError→exit 4; 顶层 require 守卫 (playwright-core 未装 / 只拷了 OneWeb 没拷 skills/lib 时给出确切修复命令); stdout EPIPE 守卫 (父进程先死不再在 exit-0 receipt 后崩成 exit 4); `~/start-chrome-debug.sh` 路径漂移修正; test_providers_v10.js 硬编码 `/home/wangzi` 绝对路径改 `__dirname` (可移植); 新增 6 组 v14 回归断言 (test_v13_image_capture.js 15/15)

## 2026-07-16 (v11)
- **[P0] Kimi 联网搜索「获取网页」阶段截断修复** (实测: 45s/960 chars 截断于「正在获取网页...」, 78s/1522 chars 截断于「获取网页 5 个网页」)。三层复合根因:
  1. kimi.js `stillGeneratingCheck` 词表缺口 — `正在[搜索检索查询]` 不含「获取」, `\d+个结[果]` 不匹配「N 个网页」→ 抓取阶段 (5-30s 静默) 对检测器完全不可见, 8s stabilityWindow 到期即误判完成
  2. `$` 锚定的 tail 正则天生脆弱 (状态行后跟任何来源 chip 行即失配) 且硬编码 responseSelectors[0], factory 命中 fallback selector 时检测器读错元素而静默失效
  3. **factory 层 bug**: phase-3 只在 `text.length > lastLen` 时重置稳定时钟 — 搜索/思考卡片折叠导致 innerText 收缩时, 答案回升到峰值长度之前所有 poll 都被视为"stable", 窗口可在正文流式输出中途到期 (影响所有带可折叠工具 UI 的 provider)
- 新增 `lib/stillWorking.js` — 共享多信号"仍在生成"检测器: S1 零 CDP 开销分类 factory 已读文本 / S2 停止按钮可见 (语言与措辞无关) / S3 最后一条回复容器内 spinner 或其子树 tail 状态行; CN 动词全词表 (搜索|检索|查询|获取|抓取|读取|阅读|浏览|访问|打开|解析|分析|整理|归纳|总结|思考|推理|撰写|生成|调用|执行|等待|加载|联网) + 「N 个网页/结果/来源」计数行 + EN 动名词
- providerFactory phase-3 重写: 指纹 (length+tail-80) 变更检测取代纯增长检测, 新增 '~' tick (收缩/原位变更); `stillGeneratingCheck(page, {text, sinceChangeMs, elapsedMs})` 新签名 (向后兼容, 文本变化的 poll 不再调用 check — 每个增长 poll 省一次 CDP 往返); 新增 `stillGeneratingMaxHoldMs` (默认 90s, Gemini 300s, Kimi 180s) — ⚙ 重置自上次真实文本变化起有界, 误报从"烧光整个 provider 预算"降级为"有界延迟"
- Kimi/MiniMax/DeepSeek/Qwen/MiMo 全部接入共享检测器 (MiniMax agent 工具阶段、DeepSeek R1 深度思考折叠、Qwen 深度搜索属同一截断类); responseSelectors 提升为模块常量保证检测器与 factory 轮询同一容器族; ChatGPT/Claude 保持 stop-button phase-1 管线不变
- extractResponse 回声防护: 泛型 selector tail (`[class*="message"]` 等) 在 assistant 节点挂载缓慢时 `.last()` 会解析到用户自己的气泡 → 把 prompt 当响应返回 (silent-wrong-answer 类); 提取文本 ≈ prompt (±10-15% 长度且互相包含) 时判 EXTRACT 失败。短 prompt (<20 chars) 与"复述型"子串答案豁免
- checkOverlays 登录误判: 「退出登录」「免登录」「已登录」不再把已登录 provider 硬判为 'auth' (负向后顾); `\blog in\b`/`\bsign in\b` 词边界
- Claude editorSelectors 顺序: 页面级泛型 `[contenteditable="true"]` 从首位移到末位, 避免 `.first()` 绑定到对话重命名框/弹窗可编辑区
- 新增 test_still_working.js — 57 条断言 (含两条实测截断 tail 的端到端回归、收缩回归、⚙ 上限、回声防护、8 provider 接线); test_gemini_selectors.js 19 条全部保持通过

## 2026-07-03
- 新增 `--single` flag: 只尝试单个 provider 不级联，供 IndependentTasks 的跨 worker 锁使用
- checkOverlays(): 修掉一处死三元表达式 (`dismissable ? 'error' : 'error'`)
- waitForCompletion() 的 stopWaitMode='detached' 分支 (Qwen): 补上已耗时间扣减，避免单 provider 超预算
- Claude adapter postResponseHook: 去掉与 minResponseLength:5 矛盾的 30 字符门槛，短回答不再被误杀
- telemetry.js 日志轮转 off-by-one: `.2` 之前会被静默覆盖丢失，现在能正确落到 `.3`
- Kimi 响应检测: 字符串相等比较 → 元素计数+文本长度增长, 修复同文本不匹配 bug
- Kimi 新建会话: 每次调用前点击 `.new-chat-btn` 清空旧 DOM, 避免检测干扰
- Kimi 问候语识别: `oldCount===1 && oldText<30chars` → 视为空白页
- Kimi 稳定性窗口: 自适应 (5s/30s/20s/15s/8s), 短文不再等 30s
- Kimi 串行超时: selector 60s → 10s each, 45s 最坏 → 30s
- Gemini Pro Extended 长 prompt 超时: stop button 可见=仍在思考, 延长等待+120s
- Claude "Thinking" 占位符: 过滤 Thinking/Analyzing 空响应, 多重停止检测
- Promise.allSettled: IndependentTasks 单 worker 异常不再影响其他 worker
