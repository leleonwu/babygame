#!/usr/bin/env bash
# 测试服务器一键拉取更新脚本（只发布网页静态文件，不暴露 .git/tools/android/docs）
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
WEB_ROOT="${WEB_ROOT:-/var/www/babygame}"

cd "$REPO_DIR"
git pull --ff-only origin main

mkdir -p "$WEB_ROOT"
cp -f index.html manifest.json version.json sw.js "$WEB_ROOT/"
for dir in css js img audio; do
  mkdir -p "$WEB_ROOT/$dir"
  if command -v rsync >/dev/null 2>&1; then
    rsync -a --delete "$dir/" "$WEB_ROOT/$dir/"
  else
    rm -rf "$WEB_ROOT/$dir"
    cp -r "$dir" "$WEB_ROOT/$dir"
  fi
done

echo "✅ 部署完成！当前版本："
cat "$WEB_ROOT/version.json"
