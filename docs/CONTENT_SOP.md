# 内容生产标准操作手册（CONTENT_SOP）

> 新增古诗、绘本或关卡时，按以下 4 步即可保持风格、语音、存档和校验完全一致。

## 1. 新增一首古诗（诗画亭）

1. **准备插画**：使用柔和蜡笔/水彩童书风，横屏 `16:9`，**画面内不要包含文字**。保存并转为 WebP 后放到 `img/poem_<id>.webp`（建议宽 `≤ 1280px`，质量 `80`，约 80–150 KB）。
2. **追加数据**：在 `js/v3-extra.js` 的 `V3_DATA.poems.push(...)` 中新增对象：
   - 必填字段：`id`（英文短标识，唯一且**发布后不要改**，否则影响已存贴纸/星星）、`title`、`dynasty`、`author`、`theme`、`img`、`sticker: { id, icon, name }`、`funNote`、`lines`（4 句，每句含 `text`/`pinyin`/`tts`/`explain`）、`keywords`（2–3 词）、`hotspots`（3 个百分比坐标热区）、`fillBlank: { lineIdx, char, distractors, tip }`。
   - **多音字校对**：检查 `tts` 字段，如遇 TTS 易读错的字（例：`觉/拨/少/更/色/为`），在 `tts` 中备注或试听确认。
   - **熟字原则**：`fillBlank.char` 优先挖 5 岁常见熟字（`日/月/山/水/花/鸟/白/红/春/雪/土/云`），降低挫败感。
3. **合成语音**：运行 `tools/tts-sync.mjs`（见第 4 节），自动生成该诗的全部 mp3 并更新 `js/v3-audio-map.js`。
4. **验证**：打开 `index.html#poem-<id>`，依次走完 4 步（听诗+热区 → 小词 → 填空+排句 → 领贴纸）。

## 2. 新增一本互动绘本（绘本书屋）

1. **结构规范**：建议 **6–8 页**，单本阅读耗时 4–6 分钟：
   - `cover`（封面页）
   - `story`（故事页，配 2–3 个可点击热区 + 简短 1–2 句文字）
   - `share` 或 `quiz`（隔页嵌入轻互动，不跳出故事语境）
   - `ending`（尾页，提供 2 个开放式亲子提问，不判对错）
2. **图片复用控制**：一本绘本准备 3–5 张 `16:9` 水彩 WebP 插画即可，可跨页复用同一场景搭配不同热区与文字。
3. **注册与音频**：追加到 `js/v3-extra.js` 的 `V3_DATA.books.push(...)`，运行 `tools/tts-sync.mjs` 补齐语音。
4. **验证**：打开 `index.html#book-<id>` 翻到尾页，确认无文字溢出且 `下一页` 按钮在 `1280×800` 横屏下完整可见。

## 3. 新增一个闯关关卡

1. 在 `js/v3-extra.js` 的 `V3_GEN` 中添加生成函数，返回题目数组；尽量复用现有 7 种引擎代号：
   - `c` 选择题 / `o` 排序题 / `p` 连连看 / `d` 分物派对 / `t` 十格阵 / `a` 听指令 / `x` 象形滑块
   - 每道题建议附带稳定的 `masteryKey`（如 `math:shape:圆形`），用于掌握度抽题和家长周报。
2. 在 `js/app.js` 的 `getLevelsFor(id)` 中登记 `{ key, name, intro, build: () => ..., badge: '新' }`。
   - **重要**：`key` 发布后尽量不要改，避免影响孩子已保存的该关星级。
3. 把关卡 `intro` 句子加入 `tools/tts-sync.mjs` 收集列表并运行合成。

## 4. 音频增量合成（`tools/tts-sync.mjs`）

首次使用在仓库外或 `tools/` 下安装 `msedge-tts`（`tools/node_modules/` 已被 `.gitignore` 忽略）：

```powershell
# 推荐在 tools/ 目录单独安装，不污染主工程
Push-Location tools
npm install --no-save msedge-tts
Pop-Location

# 执行增量合成（只合成缺失 mp3，并更新 js/v3-audio-map.js）
node tools/tts-sync.mjs
```

如需更新 v2 原有 1,362 条题库语音，在装有 Python 与 `edge-tts` 的环境中运行 `python tools/build.py`。

## 5. 图片 WebP 规范

- 命名：`poem_<id>.webp`、`book_<bookid>_<scene>.webp`、`fox_mascot.webp`
- 尺寸：宽 `≤ 1280px`（横屏 16:9，小图标 512px），质量 `80`
- 如更新 `fox_mascot.webp`，同步更新 `android/icon_source.jpg` 以便 `android/sync-assets.ps1` 重新生成 PNG 启动图标。
