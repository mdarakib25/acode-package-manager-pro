# Security

## How commands are executed

Acode Package Manager Pro runs npm, pip, and Composer through Acode's documented `Executor` API (inside Acode's Alpine sandbox). Everything that can reach the shell is in `src/main.js`:

- **Command builders** (`buildInstallCommand`, `buildUninstallCommand`, `buildUpdateCommand`, `buildUpdateAllCommand`, `buildInstallAllCommand`, `buildBulkInstallCommand`) assemble commands from fixed templates. No command text comes from the network.
- **`q()`** shell-quotes every package name, version, and spec. Control characters (newlines, NUL) are rejected.
- **`getProjectShellPath()`** single-quotes the project folder path and escapes embedded single quotes, so characters such as `$`, backticks, and `"` in a folder name stay literal.
- **`SAFE_NAME` / `SAFE_VERSION`** validate names and versions typed by the user before a command is built.
- **`runCommandStreaming()` / `runCommand()`** are the only functions that call `Executor.start` / `Executor.execute`. The command shown in the approval card is the command that runs, prefixed only by `cd '<project folder>' &&`.
- The only other `Executor` call is the fixed availability check `command -v npm|pip|composer`.

## Approval model

- Sidebar actions open a Run/Cancel card showing the exact command. The Run button is the only way to start it.
- Command palette actions show a confirmation dialog containing the exact command.

## Network

Requests go only to: `registry.npmjs.org`, `api.npmjs.org`, `pypi.org`, `repo.packagist.org`, `packagist.org`, and `api.osv.dev`. Responses are rendered with `textContent` (no `innerHTML`), and no data is collected or sent anywhere else.

## Reporting a vulnerability

Please report security issues privately by email to Mdarakib25@gmail.com instead of opening a public issue.
