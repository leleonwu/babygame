# 系统架构说明（ARCHITECTURE）

## 1. 设计原则
1. **零后端、零前端框架、零构建门槛**：直接双击 `index.html`（`file://` 协议）或部署至任意静态 HTTP(S) 服务即可运行。
2. **脚本坚持经典 `<script>` 标签**：避免 ES `import` 在 `file://` 下触发 CORS 错误，保证本地与远程完全一致。
3. **数据与渲染分离**：新增古诗、绘本或关卡只需改内容文件与音频映射，无需改动引擎代码。
4. **离线优先、平滑演进**：向 `v4.0` 在线网页版 + 薄壳 APK 迁移时，前端业务逻辑保持同一套代码。

## 2. 脚本加载顺序（不可随意调换）

| 顺序 | 文件 | 职责 |
| :--- | :--- | :--- |
| 1 | `js/v3-audio-map.js` | 定义 `V3_AUDIO`（`lang|text -> mp3 hash` 映射表，供 `core.js` 查询） |
| 2 | `js/core.js` | 基础工具（`$`、`rand`、`shuffle`）、`APP_VERSION`、双模语音队列 `Voice`、WebAudio 轻音效 `Sfx` |
| 3 | `js/store.js` | `localStorage` 持久化、v2→v3 平滑迁移、掌握度、花园/贴纸、JSON 导入/导出、周报裁剪 |
| 4 | `js/bank.js` | v2 静态题库（由 `tools/build.py` 生成，**不要手改**） |
| 5 | `js/v3-data.js` | v3 核心内容：首批 6 首古诗、1 本绘本、象形字、Phonics、花园商店、核心动态生成器 |
| 6 | `js/v3-extra.js` | v3 扩充内容：追加 8 首古诗、2 本绘本、13 个新关卡生成器 |
| 7 | `js/engines.js` | 通用题目引擎：`c` 选择、`o` 排序、`p` 连连看、`d` 分物、`t` 十格阵、`a` 听指令、`x` 象形滑块 |
| 8 | `js/poem.js` | 诗画亭四步微剧场（听诗热区 → 小词 → 填空与排句 → 贴纸） |
| 9 | `js/storybook.js` | 绘本书屋翻页伴读器（封面 → 故事热区 → 互动分物/问答 → 亲子尾页） |
| 10 | `js/arcade.js` | 开心游乐场：华容道、翻翻乐、水彩拼图、戳泡泡、彩虹小钢琴 |
| 11 | `js/parent.js` | 家长门禁、控制台（学习简报/设置/使用时间/存档备份）、小狐狸花园 |
| 12 | `js/guard.js` | `TimeGuard` 使用时长守护：连续使用上限 + 强制休息、每日上限、睡觉时段、1 分钟预告、闯关宽限、持久化锁屏 |
| 13 | `js/app.js` | 路由、今日小探险、6 岛关卡编排、掌握度抽题、错题回顾、调试哈希、在线自动更新检测 |

## 3. 语音播放三级链路

```text
zhClip(text) / enClip(text)
        │
        ├─[1] 命中 V3_AUDIO 或 v2 bank.js ID ──► 播放本地 audio/<id>.mp3（最佳体验，离线秒播）
        │
        ├─[2] mp3 缺失或失败（极少数动态句） ──► 调用 APK 原生 window.AndroidTTS.speak()
        │
        └─[3] 非 APK 环境 / 无系统 TTS      ──► 回退浏览器 window.speechSynthesis
```

- **音频命名规则**：`md5("${voice}|${rate}|${text}").slice(0, 10) + ".mp3"`
  - 中文：`zh-CN-XiaoyiNeural`，语速 `-8%`
  - 英文：`en-US-AnaNeural`，语速 `-15%`
- 因此改了哪一句话，只会生成新的 hash 文件，**已有音频永久复用**。

## 4. 向「网页版 + 薄壳 APK」演进（v4.0 目标架构）

- **托管分层策略**：
  - `index.html`、`sw.js`、`version.json` → `Cache-Control: no-cache`（确保发版即感知）
  - `css/`、`js/` → 带 `?v=<version>` 或 hash，可长缓存（每次更新仅 ~120 KB gzip）
  - `audio/*.mp3`、`img/*.webp` → `Cache-Control: public, max-age=31536000, immutable`（按 hash 永久复用）
- **Service Worker 策略**：应用壳层网络优先/后台更新（Stale-While-Revalidate）；音频与插画缓存优先（Cache First）按需离线沉淀。
- **APK 壳边界**：仅承载 WebView、全屏横屏沉浸、防误触双击返回、`AndroidTTS` 兜底与未来录音/文件导出原生桥接；业务更新无需重装 APK。

## 5. 已知技术债务（后续可按需清理）
- 内容源目前分散在 `tools/build.py`（→ `js/bank.js`）与 `js/v3-data.js`、`js/v3-extra.js` 三处，后续可统一迁入 `content/` JSON 源再生成。
- `js/app.js` 调试模式使用 `#hash` 路由，目前设置 `Store.isDebug = true` 后不会退出调试态；后续若线上使用普通锚点跳转需区分。
