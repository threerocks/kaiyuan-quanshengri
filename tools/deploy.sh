#!/bin/sh
# 把 dist/index.html 发布到 gh-pages 分支（GitHub Pages）。先运行 npm run build
set -e
cd "$(dirname "$0")/.."; ROOT=$(pwd); R=$(git remote get-url origin); NAME=$(git config user.name); MAIL=$(git config user.email); W=$(mktemp -d)
if git ls-remote --exit-code --heads origin gh-pages >/dev/null; then git clone -q --depth 1 -b gh-pages "$R" "$W"; else git init -q -b gh-pages "$W"; git -C "$W" remote add origin "$R"; fi
cp "$ROOT/dist/index.html" "$ROOT/docs/cover.jpg" "$W"; touch "$W/.nojekyll"
cd "$W"; git config user.name "$NAME"; git config user.email "$MAIL"
git add -A; git commit -q -m "发布 $(date +%F)" || { echo "没有变化"; exit 0; }; git push -q origin gh-pages; echo "已发布"
