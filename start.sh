#!/usr/bin/env sh
cd "$(dirname "$0")" || exit 1
if [ ! -f index.html ]; then echo 'Extract all files first'; exit 1; fi
if command -v xdg-open >/dev/null 2>&1; then xdg-open "$PWD/index.html"; elif command -v open >/dev/null 2>&1; then open "$PWD/index.html"; else echo "Open $PWD/index.html in your browser"; fi
