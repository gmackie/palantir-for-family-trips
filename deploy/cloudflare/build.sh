#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"
profile="${1:?expected primary, one-box, or beta}"
case "$profile" in
  primary|one-box|beta) ;;
  *) echo "Expected primary, one-box, or beta" >&2; exit 64 ;;
esac

npm ci --no-audit --no-fund
export PATH="$PWD/node_modules/.bin:$PATH"
export SKIP_ENV_VALIDATION=1
pnpm --dir ../.. --filter '@sortey/nextjs...' install --frozen-lockfile
pnpm --dir ../../apps/nextjs run prebuild:vinext
VINEXT=1 NODE_ENV=production pnpm --dir ../../apps/nextjs with-env vite build
pnpm --dir ../../apps/nextjs run sync:vinext-wrangler
node prepare-worker.mjs "$profile"
