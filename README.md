# Acode Package Manager Pro

Search, install, update, and uninstall npm, pip, and Composer packages inside the Acode mobile editor — no terminal typing required. Pro adds one-tap Update All, a vulnerability scan, and saved package bundles.

## Features

- **One-tap Update All** — see every outdated package in one checklist and update them in a single approved run. Major (possibly breaking) updates are flagged and left unchecked by default
- **Vulnerability scan** — checks your dependencies against the open OSV.dev vulnerability database (npm, PyPI, and Packagist). Results show severity, advisory IDs, and the version that fixes each issue. It uses the version that is actually installed when it can (node_modules / composer.lock / pinned pip versions)
- **Saved packages / Bundles** — save a list of favorite packages (from your project or from search) and install the whole bundle into any project in one tap
- **Auto-detects your project type** (npm, pip, or Composer) from package.json / requirements.txt / pyproject.toml / composer.json — or pick one manually
- **Live search** against npm, Packagist, and PyPI (exact name)
- **Tap-to-install**: preview a package, optionally pin a version, choose "install as dev dependency", and see the exact command before it runs
- **Package details**: latest version, license, downloads, keywords, and homepage / repository / registry links
- **Live command output** with a Stop button, right inside the approval card
- **Every command needs your approval** — a Run/Cancel card shows the exact command; nothing executes without a tap
- **Installed view** per ecosystem, with regular and dev dependencies listed separately, update badges, a one-tap Update per package, and Uninstall
- **Install all** from package.json, requirements.txt, pyproject.toml, or composer.json in one tap
- **pyproject.toml support** (PEP 621, optional dependencies, and Poetry)
- **Settings page**: install as a dev dependency by default, and check for updates automatically
- **Missing-tool detection** — if npm/pip/composer isn't installed, you get a clear message and an install shortcut instead of a cryptic failure

## Command palette

- Package Manager Pro: Install a package
- Package Manager Pro: Install all dependencies
- Package Manager Pro: Check for updates
- Package Manager Pro: Scan for vulnerabilities

Output opens in a terminal tab, and every command still asks for confirmation first.

## Security

Package Manager Pro runs package-manager commands on your device, so it is built to keep that visible and controlled:

- **Nothing runs without your tap.** The exact command is shown in a Run/Cancel card first. Command palette actions ask for confirmation before running.
- **Fixed command templates only.** Commands are limited to npm / pip / composer install, update, uninstall, require, and remove. No part of a command comes from a website, a package description, or an advisory.
- **Every argument is shell-quoted**, including package names, versions, and your project folder path, so unusual characters can't turn into extra commands.
- **Runs in Acode's sandbox** through the documented Executor API.
- **Network access is limited** to registry.npmjs.org, api.npmjs.org, pypi.org, repo.packagist.org, packagist.org, and api.osv.dev. There is no analytics or tracking.
- npm, pip, and Composer can run install scripts that belong to the packages you choose — only install packages you trust.

## Source code

The full source is open under the MIT license: [github.com/mdarakib25/acode-package-manager-pro](https://github.com/mdarakib25/acode-package-manager-pro). Issues and pull requests are welcome.

## Good to know

- The vulnerability scan needs an internet connection (it queries OSV.dev). Packages that are not installed yet are checked by their declared version, and unpinned pip packages are skipped — the report tells you how many.
- pip search is exact-name lookup only — PyPI has no public keyword-search API.
- pip doesn't edit requirements.txt or pyproject.toml — update the file yourself after installing or upgrading.
- The pyproject.toml reader is a lightweight line-based parser, not a full TOML parser.
- Bundles are stored in Acode's settings file on your device.
- Live output and Stop need a recent Acode version; older versions show the result when the command finishes.

## ☕ Support the project

If Package Manager Pro saves you time on the go, you can buy me a coffee — it helps me keep building and improving it.

[☕ Support me on SupportKori → supportkori.com/mdarakib](https://www.supportkori.com/mdarakib)

*Package Manager Pro কাজে লাগলে এক কাপ কফির দাম দিয়ে পাশে থাকতে পারেন — প্লাগইনটা আরও ভালো করার অনুপ্রেরণা পাব।*

## Contact

- GitHub: [@mdarakib25](https://github.com/mdarakib25)
- Email: [Mdarakib25@gmail.com](mailto:Mdarakib25@gmail.com)
- Telegram: [@MuhammadAbdurRakib](https://t.me/MuhammadAbdurRakib)
- OurSocial: [oursocial.top/u/mdarakib](https://oursocial.top/u/mdarakib)

For updates, bug reports, or suggestions, feel free to reach out on Telegram.
