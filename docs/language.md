# Host Compatibility and Language Support

## Host compatibility

This application targets official DSH **0.2.1-rc.2**, upstream commit
`687f282e8625c6b8d11ff58211a90524be2e4317`:
[release](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.1-rc.2).
The host is installed from its official npm distribution with a committed pnpm
lockfile. MAPLE Harness uses public plugin, MCP, settings, conversation, and web-server
interfaces. It does not patch installed upstream JavaScript files.

## Language and data mapping

Simplified Chinese is the default. English remains available in Settings.
The MAPLE Harness settings control shares
official DSH's durable locale preference. The language instruction is read anew
for each model step: the latest user message determines response language, with
the UI preference used for language-neutral messages. Chinese input therefore
does not require an extra instruction asking for Chinese output.

The application preset is a MAPLE Harness optimization assistant powered by MAPLE, not the host's coding
assistant. It exposes data preparation, solve/update, inspection, and export tools,
along with skill lookup and clarification questions. Shell execution, source
editing, web browsing, subagents, and repository instruction discovery are not
part of this preset. Existing conversations keep their `standard` preset id
and use the updated composition when reopened. The `liveopt` spelling in MCP
identifiers is kept for API and saved-session compatibility, not product branding.

The UI translates its own labels and charts, not historical chat, code, raw data,
or entity identifiers. `liveopt_map_data` uses the LLM for reversible schema
aliases and validates that field mapping does not change values or units.
Localized exports retain the original names and an explicit mapping dictionary.

## Upgrade boundary

The new application uses a separate `MAPLE_HOME` and service name. Existing
production profiles, paper code, and experiment caches remain unchanged. Offline
verification covers API compatibility and data/result behavior. It does not
claim that a mock response proves the paid model's task accuracy.
