#!/bin/bash
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null; then
  echo "還沒有安裝 Node.js，請先安裝 LTS 版，再重新打開這個檔案。"
  open https://nodejs.org/
  exit 1
fi
[ -d node_modules/express ] && [ -d node_modules/@seald-io/nedb ] || npm install || { echo "安裝失敗，請確認網路後再試一次。"; exit 1; }
npm start
