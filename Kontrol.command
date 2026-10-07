#!/bin/zsh
set -eu
cd -- "${0:A:h}"
if ! command -v node >/dev/null 2>&1; then
  print 'Kontrol needs Node.js 22.13 or later. Install Node, then open this launcher again.'
  read -r '?Press Return to close.'
  exit 1
fi
node web/scripts/launch.mjs || { read -r '?Kontrol could not start. Press Return to close.'; exit 1; }
