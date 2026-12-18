#!/usr/bin/env bash
# Free public tunnel to the login proxy; records the current public URL.
#   MAPLE_TUNNEL=lhr         localhost.run over the system ssh client (default)
#   MAPLE_TUNNEL=cloudflare  Cloudflare quick tunnel (needs bin/cloudflared)
set -uo pipefail
P="${MAPLE_PUBLIC_ROOT:-$HOME/maple-public}"
LOCAL=127.0.0.1:18990

case "${MAPLE_TUNNEL:-lhr}" in
    cloudflare)
        pattern='https://[a-z0-9-]+\.trycloudflare\.com'
        tunnel=("$P/bin/cloudflared" tunnel --no-autoupdate --protocol http2 --edge-ip-version 4 --url "http://$LOCAL")
        ;;
    *)
        pattern='https://[a-z0-9]+\.lhr\.life'
        tunnel=(ssh -T -o BatchMode=yes -o StrictHostKeyChecking=accept-new
                -o UserKnownHostsFile="$P/run/known_hosts" -o ServerAliveInterval=30
                -o ServerAliveCountMax=3 -o ExitOnForwardFailure=yes
                -R "80:$LOCAL" nokey@localhost.run)
        ;;
esac

exec {tunnel_output}< <(exec "${tunnel[@]}" 2>&1)
tunnel_pid=$!
cleanup() {
    kill "$tunnel_pid" 2>/dev/null || true
    wait "$tunnel_pid" 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 143' TERM
trap 'exit 130' INT
while IFS= read -r line <&"$tunnel_output"; do
    echo "$line"
    # A deleted quick tunnel keeps retrying forever unless its process is replaced.
    if [[ "${MAPLE_TUNNEL:-lhr}" == cloudflare && "$line" == *"Unauthorized: Tunnel not found"* ]]; then
        echo "Quick tunnel is no longer registered; requesting a new public URL." >&2
        exit 1
    fi
    if [[ "$line" =~ ($pattern) ]]; then
        url="${BASH_REMATCH[1]}"
        previous="$(cat "$P/public-url.txt" 2>/dev/null || true)"
        printf '%s\n' "$url" > "$P/public-url.txt"
        # A quick tunnel gets a new origin when recreated. Refresh only the
        # frontend's origin allowlist, not the sandbox or its sessions.
        if [[ "$previous" != "$url" ]]; then
            systemctl --user --no-block try-restart maple-public-front.service || true
        fi
    fi
done
wait "$tunnel_pid"
