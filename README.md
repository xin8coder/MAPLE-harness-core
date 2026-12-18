<div align="center">

<img src="src/liveopt_dsh/assets/maple-logo.png" width="80" alt="MAPLE Harness logo">

# MAPLE Harness

**Describe a plan. Compare solutions. Update it in conversation.**

[Releases](https://github.com/xin8coder/MAPLE-harness-core/releases) · [User guide](docs/user-guide.md) · [中文指南](docs/user-guide.zh-CN.md) · [Recorded demo](https://xin8coder.github.io/MAPLE-harness/)

![Windows and Linux](https://img.shields.io/badge/Platforms-Windows%20%7C%20Linux-087e8b)
![DSH](https://img.shields.io/badge/DSH-0.2.1--rc.2-334B60)
![License PolyForm Noncommercial](https://img.shields.io/badge/License-PolyForm%20Noncommercial%201.0.0-39857D)

English | [简体中文](README.zh-CN.md)

</div>

MAPLE Harness turns natural-language requirements and uploaded data into numerical
optimization tasks. Compare single-objective or Pareto solutions, select a plan,
then revise the same task when orders, resources, deadlines, or objectives change.
Examples include production scheduling, warehouse allocation, staffing, delivery,
and other planning tasks.

The application uses the official DeepSeek Harness host and a separately installed
MAPLE optimization runtime. **MAPLE Harness is the application; MAPLE (Memory-Augmented
Planning with Language and Evolution) is its optimization algorithm.** Code, tool
identifiers, and storage paths keep some earlier `LiveOpt` names so existing
installations and saved sessions keep working.

**New in v0.3.0:** MAPLE Harness is a local application that opens directly in your
browser, with no account or login page. Shared-server, login-gateway, and desktop-client
deployments were removed; all solving features are unchanged. From v0.3.0 the project
is licensed for **noncommercial use** under PolyForm Noncommercial 1.0.0 (see
[License](#license)). See the [v0.3.0 notes](docs/releases/v0.3.0.md).

## Download and Start

Download the source ZIP of this repository (**Code → Download ZIP**) or a package from
[Releases](https://github.com/xin8coder/MAPLE-harness-core/releases), and **extract it
completely** before starting.

| Platform | Start |
|---|---|
| Windows 10/11 x64 | Double-click `start.cmd`. |
| Linux x64 | Run `bash start.sh` in the extracted folder. |

The source contains the **complete web application and backend**. Python and Node.js
are downloaded automatically into a private application directory. No administrator
privileges, Docker, WSL, or preinstalled Python/Node are required. Linux needs `curl`,
`tar`, CA certificates, and a glibc-based distribution such as Ubuntu or Debian. Linux
arm64 is supported by the launcher but is not in the native CI matrix. macOS retains
the manual installation path in the operations guide.

The first installation needs Internet access and can take several minutes. Later
launches reuse the installed dependencies. The application listens on `127.0.0.1`
only, and the browser opens it automatically through a paired local link; there is
no account, password, or login page. Keep the terminal open while using the
application and press Ctrl+C to stop it. On a machine without a desktop, open the
printed link through an SSH tunnel.

## First Session

1. Open **Settings → MAPLE Harness** and enter your DeepSeek API key. Real model calls use your account and may incur charges. All application roles use `deepseek-flash`, not Pro.
2. Choose a workspace, start a conversation, and describe your objectives and hard constraints. Use **Document** to attach Excel, CSV, JSON, or supported documents.
3. Ask the agent to inspect the data first. Choose an exact or evolutionary solver when prompted. You can also ask it to select a route automatically.
4. Follow the progress card. In **Solutions**, inspect the objective curves, final population, and Pareto alternatives. Open the solution explorer to highlight and select a feasible plan.
5. Send an update in the **same conversation**. MAPLE retains the accepted task and search state, reports its restart action, and produces a new result.
6. Download the generated CSV, JSON, or ZIP files from the result view.

Simplified Chinese is the default; English remains available in Settings. Chinese
questions receive Chinese replies without an extra language instruction. Chinese
spreadsheet headers can be mapped with LLM assistance; original labels are retained
for localized results.

The default evolutionary budget is **1200 generations**, configurable in Settings.
The launch link pairs your browser with the local host, so keep its token private.

The assistant is configured for MAPLE data preparation, optimization, updates, and
result comparison. Its web preset does not expose general shell, source editing,
repository instruction discovery, or subagent tools.

## Try the Included Examples

The [Chinese garment-export example](examples/garment_export/inputs/chinese/)
includes an Excel workbook and ready-to-use requests. It covers orders, team
assignments, work sequence, warehouse zones, costs, and late deliveries.

> We have six export orders to pack tomorrow. Please assign teams, decide the
> order of work, and choose warehouse zones. I want lower costs and fewer late
> deliveries. Show several alternatives, and follow the rules in the workbook.
> Inspect the data first and do not start solving yet.

After accepting a solve, continue with a deadline or staffing change. The start page
also offers one-click business examples (finance, garment, sales, and more) with
bilingual workbooks. See the
[English guide](docs/user-guide.md) or [中文操作指南](docs/user-guide.zh-CN.md) for the
exact requests and how to compare accepted turns.

## Settings, Storage, and Updates

The preferred local port is **3000**. If it is occupied, the launcher selects a free
port. Advanced options:

```bash
# Linux: install without starting, or start without opening a browser.
bash start.sh --install-only
bash start.sh --no-browser

# Optional isolated installation and preferred port.
MAPLE_HOME=/path/to/maple MAPLE_PORT=3002 bash start.sh
```

On Windows use `start.cmd -InstallOnly` or `start.cmd -NoBrowser`.

State lives under `~/.local/share/maple-harness` on Linux or
`%LOCALAPPDATA%\MAPLEHarness` on Windows, not in the extracted source folder. Back up
this directory before upgrading. Stop the old launcher, extract the new release, and
start it under the same application home. The installer refreshes the runtime when
the release manifest changes. Older `liveopt-dsh` installations are not imported
automatically.

For proxies, persistent services, recovery, and security boundaries, read the
[operations guide](docs/operations.md). Generated Workbench code runs with your user's
permissions, so use trusted data.

## Validation and Development

The native [Windows/Linux workflow](.github/workflows/source.yml) installs the
application from scratch, runs the Python suite, checks paired web routes and Chinese
CSV uploads, and exercises the real DSH-to-MCP boundary with a local provider mock.
Tests do not spend model API credits. The vendored core and source files are recorded
in `RELEASE_MANIFEST.json`; release archives include checksums.

```bash
python -m pip install -e vendor/liveopt-core -e . pytest
python -m pytest -q
node --test tests/*.test.mjs tests/*.test.cjs
python scripts/smoke_web.py
python scripts/smoke_mcp_host.py
```

The executable application is separate from the research experiment entrypoints and
caches. [Implementation notes](docs/dsh-upgrade.md) describe the DSH migration.

## License

From v0.3.0, MAPLE Harness is licensed under the
[PolyForm Noncommercial License 1.0.0](LICENSE). You may use, modify, and share it for
noncommercial purposes, including personal study, research, and use by educational,
public research, charitable, and government organizations. **Commercial use requires a
separate license from the authors.**

Releases v0.2.6 and earlier were published under the ISC license and remain available
under those terms. The vendored research core in `vendor/liveopt-core` keeps its ISC
license. DeepSeek Harness keeps its upstream MIT license and attribution; see
[third-party notices](THIRD_PARTY_NOTICES.md).
