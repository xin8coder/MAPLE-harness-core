# 澜筹多账号共享部署

这是共享服务器使用的多账号部署方式。每个账号运行在各自的 bubblewrap 沙箱中，拥有独立的数据、会话和默认工作区（以账号名命名），无需选择目录。单账号部署仍见 [`deploy/sandbox`](../sandbox/README.md)。

## 目录与环境变量

| 变量 | 默认值 | 用途 |
|---|---|---|
| `MAPLE_PUBLIC_ROOT` | `$HOME/maple-public` | 部署数据：`secrets/`、`accounts/<name>/`、`run/`、`logs/` |
| `MAPLE_HARNESS_HOME` | `$HOME/.local/share/maple-harness` | 已安装的原生运行时（`bash start.sh --install-only`） |
| `MAPLE_LAN_ADDR` | `127.0.0.1` | 内网 HTTPS 入口 `https://<地址>:3000`（Caddy 私有 CA） |

部署目录不要放在源码仓库中。systemd 单元假定源码检出位于 `~/maple-harness-core`；位置不同时，请修改 `systemd/*.service` 中的路径。

## 组成

- `auth.py`、`accounts.py`：登录页（中英双语，`maple_lang` cookie）、签名会话和账号存储（`secrets/accounts.json`，仅属主可读）。`/maple-pair` 在请求时发放配对令牌，因此沙箱重启无需重启前端代理。
- `sandbox.sh`：在 bubblewrap 中运行单个账号的澜筹。除回环地址外没有网络，只读挂载运行时，只挂载该账号自己的数据目录。
- `conf/Caddyfile.front`：前端代理。它按账号把请求路由到 `accounts/<name>/run/web/web.sock`，并拦截手机端入口（引导用户改用电脑；平板放行）。
- `conf/Caddyfile.llm`、`conf/Caddyfile.llm-byok`、`llm-cap.py`：只通向 DeepSeek 的模型代理。
  - 绑定预置密钥的账号走 `run/llm`，由宿主代理加上密钥。
  - 其余账号走 `run/llm-byok`，只转发用户在"设置"中保存的密钥。
  - `llm-cap.py` 可为某个账号的预置密钥设置每日请求上限。
- `dsh-patch/`：给 DSH 页面注入兼容层（旧版浏览器内核）和"一账号一工作区"策略。每次升级 DSH 后，重新执行 `python3 dsh-patch/patch-dsh-index.py <dist> dsh-patch/maple-compat.js dsh-patch/maple-policy.js`；加 `--undo` 可恢复原文件。
- `systemd/`：`maple-public.target` 及各服务。每个账号的沙箱使用模板单元 `maple-public-sandbox@<name>.service`。

## 账号管理

    python3 -I deploy/accounts/maple-account list
    python3 -I deploy/accounts/maple-account add alice            # 交互输入密码（至少 10 个字符）
    python3 -I deploy/accounts/maple-account add bob --preset     # 同时绑定预置 DeepSeek 密钥
    python3 -I deploy/accounts/maple-account passwd alice         # 修改密码并使其所有会话下线
    python3 -I deploy/accounts/maple-account preset alice on|off  # 切换预置密钥，会重启该账号沙箱
    python3 -I deploy/accounts/maple-account disable alice        # 停用，保留数据
    python3 -I deploy/accounts/maple-account delete alice --yes   # 删除 accounts/alice

真实 API Key 只保存在宿主的 `secrets/llm.env` 中，只有模型代理能读取；沙箱内仅有占位密钥。会话签名密钥保存在 `secrets/front.env`（`MAPLE_SESSION_SECRET`）。这两个文件和 `secrets/accounts.json` 都不应提交到仓库。

这套部署不能绝对防御任意恶意代码。生产环境仍需及时更新系统，并做好访问控制和资源配额。
