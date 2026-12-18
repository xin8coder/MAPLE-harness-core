#!/usr/bin/env bash
# Run one account's lanchou inside an isolated bubblewrap sandbox.
# MAPLE_ACCOUNT names the account (default admin); each account has its own
# data, sessions, default workspace and pairing token under accounts/<name>.
#
# Inside: no network except loopback, no host home directories, only the
# application runtime (read-only) and this account's own data directory.
# Model calls leave through a host proxy that only reaches DeepSeek: accounts
# bound to the preset key use run/llm (the proxy adds that key); every other
# account uses run/llm-byok, which forwards the key the user saved in Settings.
# Browser traffic enters through accounts/<name>/run/web/web.sock.
set -euo pipefail

P="${MAPLE_PUBLIC_ROOT:-$HOME/maple-public}"
R="${MAPLE_HARNESS_HOME:-$HOME/.local/share/maple-harness}"
A="${MAPLE_ACCOUNT:-admin}"
[[ "$A" =~ ^[a-z][a-z0-9_]{1,31}$ ]] || { echo "invalid account name" >&2; exit 2; }
read -r KEY_MODE WS _ENTRY < <(/usr/bin/python3 -I "$(dirname -- "$0")/maple-account" sandbox-info "$A")
[[ "$WS" =~ ^[A-Za-z0-9_.-]+$ ]] || { echo "invalid workspace for $A" >&2; exit 2; }
D=$P/accounts/$A/data
WEB=$P/accounts/$A/run/web
if [[ "$KEY_MODE" == preset ]]; then
    LLM=$P/run/llm
    key_env=(--setenv DEEPSEEK_API_KEY sk-sandbox-placeholder)
elif [[ "$KEY_MODE" == capped ]]; then
    LLM=$P/run/llm-capped  # preset key behind a daily request cap (bin/llm-cap.py)
    key_env=(--setenv DEEPSEEK_API_KEY sk-sandbox-placeholder)
else
    LLM=$P/run/llm-byok
    key_env=()  # the user's own key, saved in Settings, stays in this sandbox
fi
REL="$(ls -d "$R"/releases/v* 2>/dev/null | sort -V | tail -1)"
[[ -x "$REL/scripts/start_local.sh" ]] || { echo "no installed release under $R/releases" >&2; exit 2; }
LLM_PORT=18080
WEB_PORT=3101
API_PORT=3102

mkdir -p "$LLM" "$WEB" "$D/dsh-home" "$D/state" "$D/home" "$D/workspace/$WS"

runtime=()
for d in node-v24.19.0-linux-x64 runtime dsh-runtime python releases corepack bin; do
    runtime+=(--ro-bind "$R/$d" "$R/$d")
done

etc=()
for f in ld.so.cache ld.so.conf ld.so.conf.d alternatives ssl ca-certificates localtime timezone nsswitch.conf mime.types; do
    [[ -e /etc/$f ]] && etc+=(--ro-bind "/etc/$f" "/etc/$f")
done

# With arguments, run that command under the same isolation (used for probes).
if [[ $# -gt 0 ]]; then
    cmd=("$@")
else
    cmd=(/bin/bash -c "
        mkdir -p /data/local/logs
        $R/runtime/venv/bin/python /opt/sandbox/fwd.py /run/maple/llm/llm.sock /run/maple/web/web.sock $LLM_PORT $WEB_PORT &
        exec $REL/scripts/start_local.sh
    ")
fi

# No cgroup delegation here: cap threads and single-file size with rlimits.
ulimit -u 15000
ulimit -f 4194304

exec env -i PATH=/usr/bin:/bin /usr/bin/bwrap \
    --unshare-all --die-with-parent --new-session --cap-drop ALL \
    --hostname maple --uid 1000 --gid 1000 \
    --ro-bind /usr /usr \
    --symlink usr/bin /bin --symlink usr/lib /lib --symlink usr/lib64 /lib64 --symlink usr/sbin /sbin \
    "${etc[@]}" \
    --ro-bind "$P/sandbox/passwd" /etc/passwd \
    --ro-bind "$P/sandbox/group" /etc/group \
    --ro-bind "$P/sandbox/hosts" /etc/hosts \
    --proc /proc --dev /dev \
    --tmpfs /tmp --tmpfs /var/tmp --tmpfs /run --tmpfs /home \
    "${runtime[@]}" \
    --ro-bind "$P/sandbox" /opt/sandbox \
    --bind "$D" /data \
    --ro-bind "$LLM" /run/maple/llm \
    --bind "$WEB" /run/maple/web \
    --chdir "/data/workspace/$WS" \
    --setenv HOME /data/home \
    --setenv USER maple \
    --setenv LANG C.UTF-8 \
    --setenv TZ "${MAPLE_TZ:-Asia/Shanghai}" \
    --setenv PATH "$R/runtime/venv/bin:$R/bin:/usr/bin:/bin" \
    --setenv XDG_CACHE_HOME /data/home/.cache \
    --setenv PYTHONSAFEPATH 1 \
    --setenv MAPLE_HOME "$R" \
    --setenv LIVEOPT_LOCAL_ROOT /data/local \
    --setenv LIVEOPT_DSH_INSTALL_ROOT "$R/runtime" \
    --setenv LIVEOPT_DSH_BIN_DIR "$R/bin" \
    --setenv COREPACK_HOME "$R/corepack" \
    --setenv DSH_HOME /data/dsh-home \
    --setenv LIVEOPT_MCP_STATE_DIR /data/state \
    --setenv LIVEOPT_MCP_WORKSPACE_ROOT /data/workspace \
    --setenv LIVEOPT_MCP_NETWORK_MODE direct \
    --setenv LIVEOPT_MCP_DEFAULT_MODEL deepseek-flash \
    --setenv LIVEOPT_MCP_MAX_WORKERS 2 \
    --setenv DEEPSEEK_MODEL deepseek-flash \
    --setenv DEEPSEEK_BASE_URL "http://127.0.0.1:$LLM_PORT" \
    "${key_env[@]}" \
    --setenv NODE_USE_ENV_PROXY 0 \
    --setenv LIVEOPT_DSH_HOST 127.0.0.1 \
    --setenv MAPLE_PORT "$WEB_PORT" \
    --setenv LIVEOPT_WEB_API_PORT "$API_PORT" \
    "${cmd[@]}"
