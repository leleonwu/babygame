# 存档数据结构契约（DATA_SCHEMA）

> 所有学习进度默认保存在浏览器/WebView 的 `localStorage` 中，键名为 `doudou-island-v3`（兼容自动读取旧版 `doudou-island-v2`）。

## 1. 顶层 JSON 结构（`schemaVersion: 3`）

```json
{
  "best": {
    "math": { "split5": 3, "0": 2 },
    "poem": { "yonge": 3 },
    "book": { "berry_bear": 3 },
    "chinese": { "origins": 3 },
    "english": { "phonics": 2 },
    "science": { "0": 3 }
  },
  "spentStars": 3,
  "unlocked": ["scarf_blue", "hat_red"],
  "equipped": {
    "hat": "hat_red",
    "garden": ["flower_pink"]
  },
  "stickers": {
    "poem_yonge": "2026-12-22",
    "book_berry_bear": "2026-12-22"
  },
  "mastery": {
    "math:bond10:3+7": {
      "lvl": "learning",
      "ok": 1,
      "err": 0,
      "firstDay": "2026-12-22",
      "last": "2026-12-22"
    }
  },
  "daily": { "date": "2026-12-22", "done": ["math"] },
  "weekly": {
    "2026-12-22": { "items": 6, "books": 1, "poems": 1, "sec": 240 }
  },
  "poemsRead": { "yonge": 3 },
  "booksRead": { "berry_bear": 1 },
  "settings": {
    "voice": true,
    "sfx": true,
    "restMinutes": 15,
    "showChallenge": false,
    "hanziTier": 150,
    "kaiti": false,
    "pinyin": true
  }
}
```

## 2. 导出/导入备份包格式

家长面板导出的 `.json` 文件（或复制粘贴的存档码）格式：

```json
{
  "app": "doudou-island",
  "schemaVersion": 3,
  "exportedAt": "2026-12-22",
  "data": { "...上述完整 state 对象..." }
}
```

- **导入规则**：校验 `data` 为合法对象后，使用默认字段补齐缺失项并覆盖当前存档（防止缺字段导致崩溃）；格式不合法时直接拒绝，**不破坏现有进度**。
- **保留兼容原则**：
  1. 绝不重命名已有岛屿 `id`、关卡 `key`、古诗/绘本 `id` 或商店物品 `id`；
  2. 新增字段必须有默认值，并在 `Store.load()` 里通过 `Object.assign` 平滑兼容老存档；
  3. 若未来引入破坏性结构变更，必须递增 `schemaVersion` 并在 `Store.load()` 中编写迁移分支。

## 3. `file://` 迁往 `https://` 注意事项

安卓平板旧版 APK（`v3.1.0` 及以前）的 `localStorage` 绑定在 `file://` 源下；切换至 `v4.0` 在线版（`https://你的域名/`）时属于不同源，**浏览器不会自动共享旧进度**。

**零丢档迁移步骤**：
1. 在旧版（或 `v3.2`）家长面板点击「导出备份文件」或「复制存档码」；
2. 安装/打开新版在线网址（`https://...`）；
3. 在新版家长面板点击「导入备份」或「粘贴导入」，所有星星、关卡、贴纸、花园装扮和设置立即恢复。
