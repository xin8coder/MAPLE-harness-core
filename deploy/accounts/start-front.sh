#!/usr/bin/env bash
# Start the login/routing proxy. Each request is routed to the signed-in
# account's own sandbox; pairing tokens are handed out by auth.py (/maple-pair)
# at request time, so sandboxes can restart without restarting this proxy.
set -euo pipefail
P="${MAPLE_PUBLIC_ROOT:-$HOME/maple-public}"
CADDY="${MAPLE_CADDY:-$(ls -d "${MAPLE_HARNESS_HOME:-$HOME/.local/share/maple-harness}"/caddy-*/caddy | sort -V | tail -1)}"
export MAPLE_PUBLIC_ROOT="$P" MAPLE_LAN_ADDR="${MAPLE_LAN_ADDR:-127.0.0.1}"

set -a
source "$P/secrets/front.env"
set +a
export MAPLE_PUBLIC_ORIGIN="$(cat "$P/public-url.txt" 2>/dev/null || true)"
export MAPLE_CLOUDFLARE_ORIGIN="$(cat "$P/cloudflare-url.txt" 2>/dev/null || true)"
exec "$CADDY" run --config "$(dirname -- "$0")/conf/Caddyfile.front" --adapter caddyfile
