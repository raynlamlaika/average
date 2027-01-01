#!/bin/sh
set -eu

lock_hash=$(sha256sum package-lock.json | cut -d' ' -f1)
hash_file="node_modules/.average-package-lock-hash"
installed_hash=$(cat "$hash_file" 2>/dev/null || true)

if [ ! -x node_modules/.bin/vite ] || [ "$installed_hash" != "$lock_hash" ]; then
  npm ci
  printf '%s\n' "$lock_hash" > "$hash_file"
fi

exec npm run dev -- --host 0.0.0.0
