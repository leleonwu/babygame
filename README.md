# 豆豆学习岛（Doudou Learning Island）

面向 **5 岁儿童** 的零后端、离线优先益智学习项目（覆盖数学启蒙、互动古诗、水彩绘本、识字拓展、英语启蒙与科学探索），同时提供 **网页版 / PWA** 与 **安卓平板 APK 入口**。

- **当前网页版本**：`v3.5.0`（见 [version.json](version.json)）
- **当前 APK 版本**：`v4.0.0`（`versionCode 5`，薄壳入口版，包名 `com.doudou.island`；网页更新无需重装）
- **内容规模**：6 座小岛、**64 个主线活动** + 9 个隐藏高手挑战关 = **73 项**（含 14 首四步互动古诗、3 本跨学科水彩绘本）
- **媒体资源**：2,477 条预合成童声 mp3（`zh-CN-XiaoyiNeural` / `en-US-AnaNeural`）+ 26 张水彩 WebP 插画

## 快速本地预览

无需安装任何框架或后端，两种方式即可打开：
1. 直接双击 [index.html](index.html)（全部使用经典 `<script>`，兼容 `file://` 协议）。
2. 或起任意静态服务器预览：`npx serve .`（推荐测试 PWA / `version.json` 时使用）。

**快捷调试哈希**（调试模式自动禁用存档写入）：
`#map` · `#poems` · `#books` · `#garden` · `#lv-math` · `#math-tenframe10` · `#poem-yonge` · `#book-berry_bear`

## 目录结构

```text
BabyGame/
├── index.html              # 主入口壳层
├── manifest.json           # PWA 应用清单
├── version.json            # 版本元数据（供后续在线更新检测）
├── css/                    # style.css (v2基础) + v3.css (v3视觉与新模块)
├── js/                     # 纯原生 JS 模块（按顺序加载，零依赖）
├── img/                    # 26 张统一水彩绘本风插画（WebP）
├── audio/                  # 2,477 条按 MD5 命名的离线 mp3 语音
├── tools/                  # 题库构建与语音同步脚本（build.py / tts-sync.mjs）
├── android/                # 最小化离线 Android WebView 工程与打包脚本
└── docs/                   # 完整开发文档与长期迭代路线
```

## 文档导航

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — 总体架构、模块职责、双模语音与未来在线薄壳方案
- [docs/CONTENT_SOP.md](docs/CONTENT_SOP.md) — 新增古诗 / 绘本 / 关卡 / 语音合成 / 图片压缩标准流程
- [docs/DATA_SCHEMA.md](docs/DATA_SCHEMA.md) — `localStorage` 存档字段契约、版本迁移与备份格式
- [docs/RELEASE_AND_APK.md](docs/RELEASE_AND_APK.md) — 网页发布、APK 编译打包、签名密钥安全与故障排查
- [docs/ROADMAP.md](docs/ROADMAP.md) — `v3.2 → v5.0` 长期迭代路线图（面向 5→6 岁幼小衔接）
- [CHANGELOG.md](CHANGELOG.md) — 历史版本变更记录
