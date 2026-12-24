# 发布与 APK 打包手册（RELEASE_AND_APK）

## 1. 关键资产与签名备份（必读！）

> [!CAUTION]
> **`android/doudou.jks` 是应用唯一升级凭证（有效期 30 年），丢失后安卓系统将永久拒绝新 APK 覆盖旧 APK。**
> 请务必将其与密码信息（`android/keystore.properties`）**单独冷备份**至加密网盘或 U 盘，切勿提交到公开 Git 仓库。

- 正式包名：`com.doudou.island`
- 构建工具位置：`D:\Android\tools\jdk\jdk-17`、`D:\Android\Sdk`（API 34，build-tools `34.0.0`）
- 打包方式：直调官方 `aapt2` + `javac` + `d8` + `zipalign` + `apksigner`（**零 Maven/网络依赖**，且规避了 Windows 版 `aapt2` 写入反斜杠路径的问题）。

## 2. 网页版日常发版清单（v4.0 上线后使用）

1. 完成内容/代码修改后，运行 `node --check js/*.js` 校验语法。
2. 如新增或改动了朗读文本，运行 `node tools/tts-sync.mjs` 生成缺失 mp3 并更新 `js/v3-audio-map.js`。
3. 递增 `version.json` 中的 `webVersion`、`updatedAt`，并同步更新 `js/core.js` 的 `APP_VERSION` 与 `CHANGELOG.md`。
4. 上传至静态托管服务（仅同步：`index.html`、`manifest.json`、`version.json`、`sw.js`、`css/`、`js/`、`img/`、`audio/`，**不要上传** `tools/`、`android/`、`docs/`、`*.apk`）。
5. 缓存响应头建议：
   - `index.html`、`version.json`、`sw.js`：`Cache-Control: no-cache`
   - `audio/*.mp3`、`img/*.webp`：`Cache-Control: public, max-age=31536000, immutable`
6. 验证：在平板打开页面，进入家长面板核对右上角显示的新版本号，抽查新增音频与图片是否正常加载。

## 3. APK 重新打包流程（仅改原生壳/图标/权限或更新内置资源时）

1. 若需要覆盖安装到已有平板，**递增** `android/app/build.gradle` 和 `android/build-apk.ps1` 中的 `versionCode`（整数 +1）与 `versionName`。
2. 确保 `android/doudou.jks` 与 `android/icon_source.jpg` 存在。
3. 在项目根目录执行：
   ```powershell
   powershell -ExecutionPolicy Bypass -File android\build-apk.ps1
   ```
4. 脚本完成后自动输出 `垚垚学习岛.apk`，运行以下校验确认：
   - `apksigner verify --verbose 垚垚学习岛.apk` → v1 / v2 / v3 全部 `true`
   - `zipalign -c 4 垚垚学习岛.apk` → exit `0`
   - zip 内无反斜杠路径（`\` 数量为 `0`），无 `tools/` 混入。
5. 传至安卓平板直接**覆盖安装**即可（不要卸载旧版，避免丢失本地进度）。

## 4. 公网 IP 测试服务器部署（非 80 / 443 端口）

代码仓库：`https://github.com/leleonwu/babygame.git`

### 服务器端部署（二选一）

**方式一：Nginx 直接托管（示例端口 `8088`）**
```bash
git clone https://github.com/leleonwu/babygame.git /opt/babygame
bash /opt/babygame/deploy/deploy.sh
sudo cp /opt/babygame/deploy/nginx.conf.example /etc/nginx/conf.d/babygame.conf
sudo nginx -t && sudo nginx -s reload
```

**方式二：Docker Compose 一键启动（示例端口 `8088`）**
```bash
git clone https://github.com/leleonwu/babygame.git /opt/babygame
cd /opt/babygame/deploy && docker compose up -d
```

- 记得在云服务器安全组 / 防火墙放行 `TCP 8088`（或你自定义的其他端口）。
- 以后每次更新，只需在本机 `git push` 后在服务器运行 `bash /opt/babygame/deploy/deploy.sh`（Docker 方式只需 `git pull` 即可生效）。

### HTTP 测试地址与薄壳 APK 的两个注意事项
1. **明文 HTTP 放行**：Android 9+ 默认拦截 `http://` 网页。制作 `v4.0` 薄壳入口 APK 时，需要给 `AndroidManifest.xml` 加入 `INTERNET` / `ACCESS_NETWORK_STATE` 权限并配置 `android:usesCleartextTraffic="true"`（或 `network_security_config.xml` 仅放行该测试服务器 IP）。
2. **Service Worker 生效条件**：`sw.js` 离线缓存仅在 **HTTPS 或 `localhost`** 下激活；在 `http://<公网IP>:<端口>` 测试阶段，前端自动退回到 Nginx 的 `Cache-Control` 缓存策略（音频/图片永久缓存 + JS/CSS 配合 `?v=` 即时更新 + 启动时检查 `version.json`）。等未来绑域名上 HTTPS 后，`sw.js` 会自动生效。

## 5. 常见故障排查

| 现象 | 原因 | 处理方式 |
| :--- | :--- | :--- |
| 古诗/绘本没声音 | 未运行 `tts-sync.mjs` 或 `js/v3-audio-map.js` 漏同步 | 检查 `V3_AUDIO` 是否含该句，重跑 `node tools/tts-sync.mjs` |
| APK 安装提示“签名不一致” | 换了 `doudou.jks` 或之前装的是 debug 包 | 必须使用同一 `doudou.jks`；若从不同签名切换，先导出存档再卸载重装 |
| APK 打开白屏/找不到网页 | zip 路径包含 Windows 反斜杠 `\` | 使用 `android/build-apk.ps1`（内部已强制 POSIX `/` 路径） |
| 图标生成脚本报找不到 `fox_mascot.jpg` | `img/` 转为 WebP 后源 JPG 被移除 | 脚本已改为读取 `android/icon_source.jpg` |
| 网页发新版后平板仍显示旧版 | 缓存未刷新 | 确认服务端 `index.html`、`version.json` 设了 `no-cache`，强制刷新或清页面缓存 |
