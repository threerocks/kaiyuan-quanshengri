#!/bin/sh
# 把 dist/index.html 发布到 gh-pages 分支（GitHub Pages）。先运行 npm run build
set -e
cd "$(dirname "$0")/.."; R=$(git remote get-url origin); W=$(mktemp -d)
cp dist/index.html docs/cover.jpg "$W"; touch "$W/.nojekyll"
cd "$W"; git init -q -b gh-pages; git config user.name "$(git -C "$OLDPWD" config user.name)"; git config user.email "$(git -C "$OLDPWD" config user.email)"
git add -A; git commit -q -m "发布 $(date +%F)"; git push -q -f "$R" gh-pages; echo "已发布"
