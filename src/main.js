// Acode Package Manager Pro — Vanilla JS, no bundler (matches A3 plugin convention).
//
// CRITICAL: everything below is wrapped in an IIFE. This plugin's
// script is loaded into a WebView that appears to share one global
// JS scope across Acode itself and every installed plugin. Declaring
// generically-named top-level functions/constants (like `tag` or
// `runCommand`) in global scope risks colliding with Acode's own code
// or another plugin's globals. Wrapping in an IIFE means NOTHING this
// file declares leaks into the shared global scope.
(function () {
"use strict";

const PLUGIN_ID = "acode.packagemanager.pro";
const SUPPORT_URL = "https://www.supportkori.com/mdarakib";

const PLUGIN_CSS = `
.pm-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

.pm-placeholder {
  opacity: 0.6;
  text-align: center;
  font-size: 0.9rem;
  padding: 16px;
}

.pm-tabbar {
  display: flex;
  gap: 4px;
  padding: 8px;
  border-bottom: 1px solid var(--border-color, #333);
}

.pm-tab,
.pm-manual-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
  font-size: 0.85rem;
}

.pm-tab-active {
  background: var(--active-color, rgba(255, 255, 255, 0.1));
  font-weight: 600;
}

.pm-manual-btn {
  display: block;
  width: 100%;
  margin: 4px 0;
  text-align: left;
  border: 1px solid var(--border-color, #333);
}

.pm-content {
  flex: 1;
  min-height: 0;
  max-height: 85vh;
  overflow-y: auto;
}

.pm-search-wrap {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.pm-search-input {
  margin: 8px;
  padding: 8px 10px;
  border-radius: 6px;
  border: 1px solid var(--border-color, #333);
  background: transparent;
  font-size: 0.9rem;
}

.pm-results {
  flex: 1;
  min-height: 0;
  max-height: 75vh;
  overflow-y: auto;
  padding: 0 8px 8px;
}

.pm-result-card {
  padding: 10px;
  margin-bottom: 6px;
  border: 1px solid var(--border-color, #333);
  border-radius: 6px;
}

.pm-result-name {
  font-weight: 600;
  font-size: 0.9rem;
  word-break: break-all;
}

.pm-result-desc {
  font-size: 0.8rem;
  opacity: 0.75;
  margin-top: 2px;
}

.pm-result-meta {
  font-size: 0.75rem;
  opacity: 0.6;
  margin-top: 4px;
}

.pm-notice {
  font-size: 0.8rem;
  opacity: 0.7;
  padding: 6px 4px;
  text-align: center;
}

.pm-error {
  font-size: 0.85rem;
  color: #e05555;
  text-align: center;
  padding: 12px;
}

.pm-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 10;
}

.pm-sheet {
  width: 100%;
  background: var(--sheet-bg, #1e1e1e);
  color: #f0f0f0;
  border-radius: 10px 10px 0 0;
  padding: 16px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.4);
}

.pm-sheet-title {
  font-weight: 600;
  font-size: 1rem;
  margin-bottom: 6px;
  word-break: break-all;
}

.pm-sheet-desc {
  font-size: 0.85rem;
  opacity: 0.8;
  margin-bottom: 10px;
}

.pm-version-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  margin-bottom: 8px;
}

.pm-version-input {
  flex: 1;
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid var(--border-color, #333);
  background: transparent;
  color: inherit;
}

.pm-check-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  margin-bottom: 8px;
}

.pm-command-preview {
  font-family: monospace;
  font-size: 0.8rem;
  background: rgba(255, 255, 255, 0.06);
  padding: 8px;
  border-radius: 6px;
  margin-bottom: 12px;
  word-break: break-all;
}

.pm-sheet-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.pm-btn {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  font-size: 0.85rem;
  cursor: pointer;
}

.pm-btn-primary {
  background: var(--accent-color, #4a90d9);
  color: #fff;
}

.pm-btn-secondary {
  background: transparent;
  border: 1px solid var(--border-color, #333);
  color: inherit;
}

.pm-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pm-tool-warning {
  margin-bottom: 8px;
}

.pm-status-area {
  margin: 8px 0;
}

.pm-output-log {
  font-family: monospace;
  font-size: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  padding: 8px;
  border-radius: 6px;
  max-height: 220px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-all;
  margin: 6px 0 0;
}

.pm-view-toggle {
  display: flex;
  gap: 4px;
  padding: 6px 8px;
}

.pm-view-btn {
  flex: 1;
  padding: 6px;
  border: 1px solid var(--border-color, #333);
  border-radius: 6px;
  background: transparent;
  font-size: 0.8rem;
  cursor: pointer;
}

.pm-view-btn-active {
  background: var(--active-color, rgba(255, 255, 255, 0.1));
  font-weight: 600;
}

.pm-installed-wrap {
  padding: 0 8px 8px;
  max-height: 75vh;
  overflow-y: auto;
}

.pm-toolbar {
  display: flex;
  gap: 6px;
  margin: 4px 0 6px;
}

.pm-toolbar .pm-btn {
  flex: 1;
  padding: 7px 8px;
  font-size: 0.8rem;
}

.pm-section-title {
  font-size: 0.75rem;
  text-transform: uppercase;
  opacity: 0.5;
  margin: 10px 0 4px;
}

.pm-installed-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px;
  margin-bottom: 4px;
  border: 1px solid var(--border-color, #333);
  border-radius: 6px;
}

.pm-installed-info {
  flex: 1;
  min-width: 0;
}

.pm-row-actions {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex-shrink: 0;
}

.pm-badge {
  display: inline-block;
  font-size: 0.7rem;
  padding: 1px 6px;
  border-radius: 8px;
  margin-top: 4px;
}

.pm-badge-outdated {
  background: rgba(240, 160, 30, 0.2);
  color: #f0a01e;
}

.pm-badge-ok {
  background: rgba(80, 190, 110, 0.18);
  color: #50be6e;
}

.pm-badge-info {
  background: rgba(255, 255, 255, 0.08);
  opacity: 0.8;
}

.pm-btn-small {
  padding: 5px 10px;
  border-radius: 6px;
  border: none;
  font-size: 0.78rem;
  cursor: pointer;
  background: var(--accent-color, #4a90d9);
  color: #fff;
}

.pm-btn-danger {
  background: transparent;
  border: 1px solid #e05555;
  color: #e05555;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 0.8rem;
  cursor: pointer;
  flex-shrink: 0;
}

.pm-pro-card {
  border: 1px dashed #f0a01e;
  border-radius: 6px;
  padding: 8px;
  margin: 6px 0;
  font-size: 0.78rem;
}

.pm-pro-card button {
  margin-top: 6px;
}

.pm-details {
  margin-bottom: 12px;
  font-size: 0.8rem;
}

.pm-detail-row {
  display: flex;
  gap: 8px;
  padding: 3px 0;
}

.pm-detail-label {
  width: 88px;
  flex-shrink: 0;
  opacity: 0.55;
}

.pm-detail-value {
  flex: 1;
  min-width: 0;
  word-break: break-all;
}

.pm-detail-value a {
  color: var(--accent-color, #4a90d9);
  text-decoration: underline;
}

.pm-footer {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 6px 8px;
  border-top: 1px solid var(--border-color, #333);
}

.pm-footer-btn {
  flex: 1;
  min-width: 120px;
  padding: 6px 8px;
  border: 1px solid var(--border-color, #333);
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font-size: 0.75rem;
  cursor: pointer;
}

.pm-toolbar-wrap {
  flex-wrap: wrap;
}

.pm-pick-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 6px 0;
  font-size: 0.82rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.pm-pick-row span {
  flex: 1;
  min-width: 0;
  word-break: break-all;
}

.pm-badge-major {
  background: rgba(224, 85, 85, 0.2);
  color: #e05555;
  margin-left: 6px;
}

.pm-name-input {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  margin-bottom: 8px;
  border-radius: 6px;
  border: 1px solid var(--border-color, #333);
  background: transparent;
  color: inherit;
  font-size: 0.9rem;
}

.pm-vuln-pkg {
  border: 1px solid var(--border-color, #333);
  border-radius: 6px;
  padding: 8px;
  margin-bottom: 8px;
}

.pm-vuln-item {
  font-size: 0.78rem;
  padding: 6px 0 0;
  word-break: break-word;
}

.pm-sev {
  display: inline-block;
  font-size: 0.68rem;
  padding: 1px 6px;
  border-radius: 8px;
  margin-right: 6px;
  background: rgba(255, 255, 255, 0.1);
}

.pm-sev-critical {
  background: rgba(224, 85, 85, 0.3);
  color: #ff7b7b;
}

.pm-sev-high {
  background: rgba(240, 120, 30, 0.25);
  color: #f58a3a;
}

.pm-sev-moderate,
.pm-sev-medium {
  background: rgba(240, 190, 30, 0.2);
  color: #f0be1e;
}

.pm-sev-low {
  background: rgba(80, 190, 110, 0.18);
  color: #50be6e;
}

.pm-bundle-card {
  border: 1px solid var(--border-color, #333);
  border-radius: 6px;
  padding: 8px;
  margin-bottom: 6px;
}

.pm-bundle-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.pm-bundle-title {
  flex: 1;
  min-width: 0;
  cursor: pointer;
}

.pm-bundle-items {
  margin-top: 6px;
}

.pm-bundle-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.8rem;
  padding: 3px 0;
}

.pm-x-btn {
  border: none;
  background: transparent;
  color: #e05555;
  font-size: 1rem;
  cursor: pointer;
  padding: 0 6px;
}
`;

/**
 * Small DOM-creation helper used throughout this file. NOT an Acode
 * API — Acode's docs don't document a global `tag()` helper, so this
 * plugin defines its own rather than assuming one exists.
 * @param {string} tagName
 * @param {Object} [props] - className, textContent, event handlers
 *   (onclick etc.), and any other DOM property are supported.
 */
function tag(tagName, props = {}) {
  const el = document.createElement(tagName);
  Object.keys(props).forEach((key) => {
    const value = props[key];
    if (key.startsWith("on") && typeof value === "function") {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      el[key] = value;
    }
  });
  return el;
}

function notify(message) {
  try {
    if (typeof window.toast === "function") {
      window.toast(message, 3500);
      return;
    }
  } catch (err) {
    // fall through to console
  }
  console.log("[PackageManagerPro] " + message);
}

/**
 * Opens a URL in the system browser using the documented
 * system.openInBrowser(url) (docs.acode.app/docs/advanced-apis/system),
 * falling back to window.open with the Cordova "_system" target.
 */
function openExternal(url) {
  try {
    if (window.system && typeof window.system.openInBrowser === "function") {
      window.system.openInBrowser(url);
      return;
    }
    window.open(url, "_system");
  } catch (err) {
    console.warn("[PackageManagerPro] could not open link:", err);
    notify("Could not open the link.");
  }
}

// ============================================================
// Settings (native Acode plugin settings page — checkbox items only,
// the only item type documented at docs.acode.app/docs/global-apis/acode)
// ============================================================

const SETTINGS_DEFAULTS = { installAsDev: false, autoCheckUpdates: false, bundles: [] };

function loadSettings() {
  try {
    const store = acode.require("settings");
    const stored = store && store.value ? store.value[PLUGIN_ID] : null;
    return Object.assign({}, SETTINGS_DEFAULTS, stored || {});
  } catch (err) {
    return Object.assign({}, SETTINGS_DEFAULTS);
  }
}

function saveSetting(key, value) {
  try {
    const store = acode.require("settings");
    const current = Object.assign({}, SETTINGS_DEFAULTS, store.value[PLUGIN_ID] || {});
    current[key] = value;
    store.value[PLUGIN_ID] = current;
    store.update(false);
  } catch (err) {
    console.warn("[PackageManagerPro] could not save setting:", err);
  }
}

function buildSettingsConfig() {
  const current = loadSettings();
  return {
    list: [
      {
        key: "installAsDev",
        text: "Install as dev dependency by default",
        info: "npm: -D, composer: --dev. pip is not affected.",
        checkbox: true,
        value: Boolean(current.installAsDev),
      },
      {
        key: "autoCheckUpdates",
        text: "Check for updates automatically",
        info: "Looks up the latest versions when you open the Installed view.",
        checkbox: true,
        value: Boolean(current.autoCheckUpdates),
      },
    ],
    cb: (key, value) => saveSetting(key, value),
  };
}

// Ecosystem definitions: which marker file(s) identify each project type.
// requirements.txt and pyproject.toml both map to "pip" — either is enough.
const ECOSYSTEMS = [
  { id: "npm", label: "npm", markerFiles: ["package.json"] },
  { id: "pip", label: "pip", markerFiles: ["requirements.txt", "pyproject.toml"] },
  { id: "composer", label: "composer", markerFiles: ["composer.json"] },
];

// Which file each ecosystem's installed-dependency parser reads.
// pip is resolved at runtime: requirements.txt first, then pyproject.toml.
const DEPENDENCY_FILE = {
  npm: "package.json",
  composer: "composer.json",
};
const PIP_DEPENDENCY_FILES = ["requirements.txt", "pyproject.toml"];

// ============================================================
// Shell-safe command building
// ============================================================

const SIMPLE_TOKEN = /^[A-Za-z0-9@._\/:+-]+$/;
const SAFE_NAME = /^[A-Za-z0-9@._\/-]+$/;
const SAFE_VERSION = /^[A-Za-z0-9._^~*<>=!,+|-]+$/;

/** Quotes a shell argument only when it contains special characters. */
function q(text) {
  const value = String(text);
  if (/[\r\n\0]/.test(value)) throw new Error("Invalid characters in command argument");
  if (SIMPLE_TOKEN.test(value)) return value;
  return "'" + value.replace(/'/g, "'\\''") + "'";
}

// ============================================================
// Network helpers and registry search
// ============================================================

async function fetchJson(url, timeoutMs = 12000) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, controller ? { signal: controller.signal } : undefined);
    if (res.status === 404) {
      const notFound = new Error("not found");
      notFound.notFound = true;
      throw notFound;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Encodes each segment of a package name for use inside a URL path. */
function encodeNameSegments(name, separator) {
  return String(name)
    .split("/")
    .map((part) => encodeURIComponent(part).replace(/^%40/, "@"))
    .join(separator);
}

function npmPath(name) {
  return encodeNameSegments(name, "%2F");
}

/**
 * NOTE on PyPI: PyPI has no keyword-search JSON API (XML-RPC search was
 * disabled in 2021, /search/ returns HTML only), so pip search is an
 * exact-name lookup against the official PyPI JSON API.
 */
const PYPI_EXACT_LOOKUP_URL = "https://pypi.org/pypi/";

async function searchNpm(query) {
  const url = `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(
    query
  )}&size=20`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`npm search failed: ${res.status}`);
  }
  const data = await res.json();
  return (data.objects || []).map((entry) => ({
    name: entry.package.name,
    description: entry.package.description || "",
    version: entry.package.version,
    downloads: null, // npm search API doesn't include download counts inline
  }));
}

async function searchComposer(query) {
  const url = `https://packagist.org/search.json?q=${encodeURIComponent(query)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`composer search failed: ${res.status}`);
  }
  const data = await res.json();
  return (data.results || []).map((entry) => ({
    name: entry.name,
    description: entry.description || "",
    version: null, // Packagist search doesn't return latest version directly
    downloads: entry.downloads ?? null,
  }));
}

async function exactPypiLookup(query) {
  const url = `${PYPI_EXACT_LOOKUP_URL}${encodeURIComponent(query)}/json`;
  const res = await fetch(url);
  if (res.status === 404) {
    return [];
  }
  if (!res.ok) {
    throw new Error(`PyPI exact lookup failed: ${res.status}`);
  }
  const data = await res.json();
  const info = data.info || {};
  return [
    {
      name: info.name,
      description: info.summary || "",
      version: info.version,
      downloads: null,
    },
  ];
}

async function searchPyPI(query) {
  const results = await exactPypiLookup(query);
  return { results, usedFallback: true };
}

async function searchRegistry(ecosystemId, query) {
  if (ecosystemId === "npm") {
    const results = await searchNpm(query);
    return { results, usedFallback: false };
  }
  if (ecosystemId === "composer") {
    const results = await searchComposer(query);
    return { results, usedFallback: false };
  }
  if (ecosystemId === "pip") {
    return await searchPyPI(query);
  }
  throw new Error(`Unknown ecosystem: ${ecosystemId}`);
}

// ============================================================
// Latest-version lookup (update check) and package details
// ============================================================

function isStableVersion(version) {
  return !/(dev|alpha|beta|rc|snapshot|\d[ab]\d)/i.test(String(version));
}

async function fetchLatestVersion(ecosystemId, name) {
  if (ecosystemId === "npm") {
    const data = await fetchJson(`https://registry.npmjs.org/${npmPath(name)}/latest`);
    return data.version;
  }
  if (ecosystemId === "pip") {
    const data = await fetchJson(`${PYPI_EXACT_LOOKUP_URL}${encodeURIComponent(name)}/json`);
    return data.info && data.info.version;
  }
  if (ecosystemId === "composer") {
    const lower = String(name).toLowerCase();
    const data = await fetchJson(`https://repo.packagist.org/p2/${encodeNameSegments(lower, "/")}.json`);
    const list = (data.packages && data.packages[lower]) || [];
    const stable = list.find((entry) => isStableVersion(entry.version));
    const chosen = stable || list[0];
    return chosen ? String(chosen.version).replace(/^v/i, "") : null;
  }
  throw new Error(`Unknown ecosystem: ${ecosystemId}`);
}

function parseVersionParts(text) {
  const match = String(text || "").match(/(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:\.(\d+))?/);
  if (!match) return null;
  return [1, 2, 3, 4].map((i) => parseInt(match[i] || "0", 10));
}

function compareParts(a, b) {
  for (let i = 0; i < 4; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
}

/**
 * Compares the declared range's base version with the latest release.
 * Open-ended ranges (>=, *, git/url/workspace refs) accept newer
 * releases on their own, so those are reported as "unknown" (info only)
 * instead of being flagged as outdated.
 */
function getUpdateState(range, latest) {
  const declared = String(range || "").trim();
  if (
    !declared ||
    declared === "*" ||
    declared === "latest" ||
    /^(>=|>)/.test(declared) ||
    /dev-|^git|^http|^file:|^link:|workspace:/i.test(declared)
  ) {
    return "unknown";
  }
  const current = parseVersionParts(declared);
  const newest = parseVersionParts(latest);
  if (!current || !newest) return "unknown";
  return compareParts(newest, current) > 0 ? "outdated" : "ok";
}

function normalizeLicense(value) {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(normalizeLicense).filter(Boolean).join(", ");
  if (typeof value === "object" && value.type) return String(value.type);
  return null;
}

function normalizeUrl(value) {
  let url = value && typeof value === "object" ? value.url : value;
  if (!url || typeof url !== "string") return null;
  url = url.trim();
  const shorthand = url.match(/^github:(.+)$/);
  if (shorthand) url = `https://github.com/${shorthand[1]}`;
  const ssh = url.match(/^git@([^:]+):(.+)$/);
  if (ssh) url = `https://${ssh[1]}/${ssh[2]}`;
  url = url.replace(/^git\+/, "").replace(/^git:\/\//, "https://").replace(/^ssh:\/\/git@/, "https://");
  url = url.replace(/\.git$/, "");
  return /^https?:\/\//i.test(url) ? url : null;
}

async function fetchPackageDetails(ecosystemId, pkg) {
  const name = pkg.name;

  if (ecosystemId === "npm") {
    const [meta, weekly] = await Promise.all([
      fetchJson(`https://registry.npmjs.org/${npmPath(name)}/latest`),
      fetchJson(`https://api.npmjs.org/downloads/point/last-week/${encodeNameSegments(name, "/")}`).catch(() => null),
    ]);
    return {
      version: meta.version,
      license: normalizeLicense(meta.license),
      homepage: normalizeUrl(meta.homepage),
      repository: normalizeUrl(meta.repository),
      registryUrl: `https://www.npmjs.com/package/${encodeNameSegments(name, "/")}`,
      downloads: weekly && typeof weekly.downloads === "number" ? weekly.downloads : null,
      downloadsLabel: "last week",
      keywords: Array.isArray(meta.keywords) ? meta.keywords : [],
    };
  }

  if (ecosystemId === "pip") {
    const data = await fetchJson(`${PYPI_EXACT_LOOKUP_URL}${encodeURIComponent(name)}/json`);
    const info = data.info || {};
    const urls = info.project_urls || {};
    let license = info.license_expression || null;
    if (!license && info.license && info.license.length <= 60) license = info.license;
    if (!license && Array.isArray(info.classifiers)) {
      const entry = info.classifiers.find((c) => c.startsWith("License ::"));
      if (entry) license = entry.split("::").pop().trim();
    }
    const repoKey = Object.keys(urls).find((k) => /source|repo|code|github/i.test(k));
    const homeKey = Object.keys(urls).find((k) => /home/i.test(k));
    const keywords = info.keywords ? String(info.keywords).split(/[,\s]+/).filter(Boolean) : [];
    return {
      version: info.version,
      license,
      homepage: normalizeUrl(info.home_page || (homeKey && urls[homeKey])),
      repository: normalizeUrl(repoKey && urls[repoKey]),
      registryUrl: `https://pypi.org/project/${encodeURIComponent(name)}/`,
      downloads: null,
      downloadsLabel: "",
      keywords,
      extra: info.requires_python ? `Python ${info.requires_python}` : null,
    };
  }

  if (ecosystemId === "composer") {
    const lower = String(name).toLowerCase();
    const data = await fetchJson(`https://repo.packagist.org/p2/${encodeNameSegments(lower, "/")}.json`);
    const list = (data.packages && data.packages[lower]) || [];
    const entry = list.find((item) => isStableVersion(item.version)) || list[0] || {};
    return {
      version: entry.version ? String(entry.version).replace(/^v/i, "") : null,
      license: normalizeLicense(entry.license),
      homepage: normalizeUrl(entry.homepage),
      repository: normalizeUrl(entry.source && entry.source.url),
      registryUrl: `https://packagist.org/packages/${encodeNameSegments(lower, "/")}`,
      downloads: typeof pkg.downloads === "number" ? pkg.downloads : null,
      downloadsLabel: "total",
      keywords: Array.isArray(entry.keywords) ? entry.keywords : [],
    };
  }

  throw new Error(`Unknown ecosystem: ${ecosystemId}`);
}

// ============================================================
// Command execution
// ============================================================

const ECOSYSTEM_BINARY = {
  npm: { bin: "npm", apkPackages: "nodejs npm", label: "Node.js" },
  pip: { bin: "pip", apkPackages: "python3 py3-pip", label: "Python" },
  composer: { bin: "composer", apkPackages: "composer", label: "Composer" },
};

async function isToolAvailable(ecosystemId) {
  const entry = ECOSYSTEM_BINARY[ecosystemId];
  if (!entry) return true; // unknown ecosystem — don't block on this check
  try {
    const output = await Executor.execute(`command -v ${entry.bin}`, true);
    return Boolean(output && output.trim());
  } catch (err) {
    // `command -v` exits non-zero (rejects) when the binary isn't found.
    return false;
  }
}

function missingToolMessage(ecosystemId) {
  const entry = ECOSYSTEM_BINARY[ecosystemId];
  if (!entry) return { message: "Required tool not found.", suggestedCommand: "" };
  return {
    message: `${entry.bin} not found — install ${entry.label} first.`,
    suggestedCommand: `apk add ${entry.apkPackages}`,
  };
}

function stripAnsiCodes(text) {
  // eslint-disable-next-line no-control-regex
  return text.replace(/\u001b\[[0-9;?]*[a-zA-Z]/g, "");
}

function formatReadableOutput(raw) {
  if (!raw) return "";
  const text = typeof raw === "string" ? raw : String(raw);
  return stripAnsiCodes(text)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Cleans one streamed chunk: strips ANSI codes and collapses
 * carriage-return progress redraws to their final state.
 */
function cleanChunk(data) {
  let text = stripAnsiCodes(String(data == null ? "" : data)).replace(/\r\n/g, "\n");
  if (text.indexOf("\r") !== -1) {
    const parts = text.split("\r").filter((part) => part.length);
    text = parts.length ? parts[parts.length - 1] : "";
  }
  return text.replace(/\n$/, "");
}

function buildInstallCommand(ecosystemId, packageName, version, options = {}) {
  const dev = Boolean(options.dev);
  if (ecosystemId === "npm") {
    const spec = version ? `${packageName}@${version}` : packageName;
    return `npm install${dev ? " -D" : ""} ${q(spec)}`;
  }
  if (ecosystemId === "pip") {
    const spec = version ? `${packageName}==${version}` : packageName;
    return `pip install ${q(spec)}`;
  }
  if (ecosystemId === "composer") {
    const spec = version ? `${packageName}:${version}` : packageName;
    return `composer require${dev ? " --dev" : ""} ${q(spec)}`;
  }
  throw new Error(`Unknown ecosystem: ${ecosystemId}`);
}

function buildUninstallCommand(ecosystemId, packageName) {
  if (ecosystemId === "npm") return `npm uninstall ${q(packageName)}`;
  if (ecosystemId === "pip") return `pip uninstall -y ${q(packageName)}`;
  if (ecosystemId === "composer") return `composer remove ${q(packageName)}`;
  throw new Error(`Unknown ecosystem: ${ecosystemId}`);
}

function buildUpdateCommand(ecosystemId, packageName, latest, isDev) {
  if (ecosystemId === "npm") return `npm install ${q(`${packageName}@latest`)}`;
  if (ecosystemId === "pip") return `pip install --upgrade ${q(packageName)}`;
  if (ecosystemId === "composer") {
    const spec = `${packageName}:^${String(latest).replace(/^v/i, "")}`;
    return `composer require${isDev ? " --dev" : ""} ${q(spec)}`;
  }
  throw new Error(`Unknown ecosystem: ${ecosystemId}`);
}

/**
 * "Install all" command for the project's dependency file.
 * pyproject.toml projects aren't pip-installable as a requirements list,
 * so their parsed regular dependencies are passed to pip directly.
 */
function buildInstallAllCommand(ecosystemId, fileName, regularDeps) {
  if (ecosystemId === "npm") return "npm install";
  if (ecosystemId === "composer") return "composer install";
  if (ecosystemId === "pip") {
    if (fileName === "requirements.txt") return "pip install -r requirements.txt";
    if (!regularDeps.length) return null;
    return "pip install " + regularDeps.map((dep) => q(dep.name + dep.range)).join(" ");
  }
  throw new Error(`Unknown ecosystem: ${ecosystemId}`);
}

/**
 * Converts a project root URL (as returned by window.addedFolder) into a
 * shell-safe path usable in a `cd` prefix.
 */
function getProjectShellPath(projectRootUrl) {
  const path = String(projectRootUrl);
  if (path.startsWith("content://")) {
    console.warn(
      "[PackageManagerPro] Received a content:// URI as project root — " +
        "commands may fail on Android FUSE storage."
    );
  }
  // Single-quote the path (escaping any embedded single quote) so spaces,
  // $, backticks, double quotes, and other shell characters in a folder name
  // are always treated as plain text and can never run as a command.
  return "'" + path.replace(/'/g, "'\\''") + "'";
}

/**
 * Non-streaming fallback: Executor.execute(command, alpine?) waits for the
 * process to exit and returns stdout (docs.acode.app/docs/advanced-apis/executor).
 */
async function runCommand(command, projectRootUrl) {
  const shellPath = getProjectShellPath(projectRootUrl);
  const fullCommand = `cd ${shellPath} && ${command}`;

  try {
    const stdout = await Executor.execute(fullCommand, true); // true = run in Alpine sandbox
    return { success: true, output: formatReadableOutput(stdout) };
  } catch (err) {
    const message = typeof err === "string" ? err : err?.message || String(err);
    const readable = formatReadableOutput(message);
    if (readable.includes("Operation not permitted")) {
      return {
        success: false,
        output:
          readable +
          "\n\n[Operation not permitted — Android storage restriction. " +
          "Try installing to the home directory first, then copy into " +
          "the project with cp -r.]",
      };
    }
    return { success: false, output: readable };
  }
}

/**
 * Runs a command with live output using Executor.start(command, onData, alpine)
 * (docs.acode.app/docs/advanced-apis/executor): onData receives
 * ("stdout" | "stderr" | "exit", data) in real time. Falls back to the
 * non-streaming Executor.execute on Acode versions without Executor.start.
 *
 * Returns { live, stop, done } where `done` resolves to
 * { success, stopped, output }.
 */
function runCommandStreaming(command, projectRootUrl, onLine) {
  const hasStart =
    typeof Executor !== "undefined" && Executor && typeof Executor.start === "function";

  if (!hasStart) {
    return {
      live: false,
      stop: null,
      done: runCommand(command, projectRootUrl).then((result) => ({
        success: result.success,
        stopped: false,
        output: result.output,
      })),
    };
  }

  const fullCommand = `cd ${getProjectShellPath(projectRootUrl)} && ${command}`;
  let uuid = null;
  let stopRequested = false;
  let settled = false;
  let buffer = "";
  let resolveDone;

  const done = new Promise((resolve) => {
    resolveDone = resolve;
  });

  const finish = (code) => {
    if (settled) return;
    settled = true;
    const exitCode = Number.isNaN(code) ? 1 : code;
    resolveDone({
      success: exitCode === 0 && !stopRequested,
      stopped: stopRequested,
      output: formatReadableOutput(buffer),
    });
  };

  Executor.start(
    fullCommand,
    (type, data) => {
      if (type === "exit") {
        finish(Number(data));
        return;
      }
      const line = cleanChunk(data);
      buffer += line + "\n";
      if (onLine) onLine(line);
    },
    true // run in the Alpine sandbox, same as the non-streaming path
  )
    .then((id) => {
      uuid = id;
      if (stopRequested) Executor.stop(uuid).catch(() => {});
    })
    .catch((err) => {
      buffer += (err && err.message ? err.message : String(err)) + "\n";
      finish(1);
    });

  return {
    live: true,
    stop: () => {
      stopRequested = true;
      if (uuid) {
        Executor.stop(uuid).catch(() => {});
      }
      // Safety net in case the exit event never arrives after stop().
      setTimeout(() => finish(130), 2000);
    },
    done,
  };
}

// ============================================================
// Installed-dependency parsing — plain JSON.parse and line parsing,
// no external dependency-parsing library.
// ============================================================

function parseNpmDependencies(content) {
  const data = JSON.parse(content);
  const toList = (obj) =>
    Object.entries(obj || {}).map(([name, range]) => ({ name, range }));
  return {
    regular: toList(data.dependencies),
    dev: toList(data.devDependencies),
  };
}

function parseComposerDependencies(content) {
  const data = JSON.parse(content);
  const toList = (obj) =>
    Object.entries(obj || {})
      .filter(([name]) => name !== "php" && !name.startsWith("ext-"))
      .map(([name, range]) => ({ name, range }));
  return {
    regular: toList(data.require),
    dev: toList(data["require-dev"]),
  };
}

/**
 * Splits a PEP 508 requirement ("requests[security]>=2.0; python_version>'3'")
 * into { name, range }. Extras and environment markers are dropped.
 */
function splitRequirement(text) {
  const withoutMarker = String(text).split(";")[0].trim();
  const match = withoutMarker.match(/^([A-Za-z0-9][A-Za-z0-9._-]*)\s*(?:\[[^\]]*\])?\s*(.*)$/);
  if (!match) return null;
  return { name: match[1], range: match[2].trim() };
}

function parsePipDependencies(content) {
  const regular = [];

  content.split("\n").forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith("-")) return;
    if (line.includes("://")) return; // direct URL / VCS requirement
    const parsed = splitRequirement(line.replace(/\s+#.*$/, ""));
    if (parsed) regular.push(parsed);
  });

  return { regular, dev: [] };
}

function quotedStrings(text) {
  const found = [];
  const pattern = /"([^"]+)"|'([^']+)'/g;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    found.push(match[1] || match[2]);
  }
  return found;
}

/**
 * Minimal line-based pyproject.toml reader (not a full TOML parser).
 * Understands: [project] dependencies, [project.optional-dependencies],
 * [dependency-groups], and Poetry's [tool.poetry.dependencies] / dev groups.
 */
function parsePyprojectDependencies(content) {
  const regular = [];
  const dev = [];
  let section = "";
  let collecting = null; // { target, buffer }

  const flushArray = (target, text) => {
    quotedStrings(text).forEach((entry) => {
      const parsed = splitRequirement(entry);
      if (parsed) target.push(parsed);
    });
  };

  content.split(/\r?\n/).forEach((rawLine) => {
    const line = rawLine.replace(/\s+#.*$/, "").trim();
    if (!line || line.startsWith("#")) return;

    if (collecting) {
      collecting.buffer += " " + line;
      if (/\]\s*$/.test(line)) {
        flushArray(collecting.target, collecting.buffer);
        collecting = null;
      }
      return;
    }

    const header = line.match(/^\[\[?([^\]]+)\]\]?$/);
    if (header) {
      section = header[1].trim();
      return;
    }

    const assignment = line.match(/^([A-Za-z0-9_."-]+)\s*=\s*(.*)$/);
    if (!assignment) return;
    const key = assignment[1].replace(/"/g, "");
    const value = assignment[2];

    const startArray = (target) => {
      if (!value.startsWith("[")) return;
      if (/\]\s*$/.test(value)) {
        flushArray(target, value);
      } else {
        collecting = { target, buffer: value };
      }
    };

    if (section === "project" && key === "dependencies") {
      startArray(regular);
    } else if (section === "project.optional-dependencies" || section === "dependency-groups") {
      startArray(dev);
    } else if (section === "tool.poetry.dependencies") {
      if (key !== "python") regular.push({ name: key, range: poetryRange(value) });
    } else if (
      section === "tool.poetry.dev-dependencies" ||
      /^tool\.poetry\.group\.[^.]+\.dependencies$/.test(section)
    ) {
      dev.push({ name: key, range: poetryRange(value) });
    }
  });

  return { regular, dev };
}

function poetryRange(value) {
  const quoted = quotedStrings(value);
  if (value.startsWith("{")) {
    const versionMatch = value.match(/version\s*=\s*["']([^"']+)["']/);
    return versionMatch ? versionMatch[1] : "";
  }
  return quoted.length ? quoted[0] : "";
}

function parseInstalledDependencies(ecosystemId, content, fileName) {
  if (ecosystemId === "npm") return parseNpmDependencies(content);
  if (ecosystemId === "composer") return parseComposerDependencies(content);
  if (ecosystemId === "pip") {
    return fileName === "pyproject.toml"
      ? parsePyprojectDependencies(content)
      : parsePipDependencies(content);
  }
  throw new Error(`Unknown ecosystem: ${ecosystemId}`);
}


// ============================================================
// PRO: Update All
// ============================================================

/**
 * A "breaking-change" bump: a new major version, or (for 0.x versions,
 * where semver treats minor bumps as breaking) a new minor version.
 */
function isMajorBump(range, latest) {
  const current = parseVersionParts(range);
  const newest = parseVersionParts(latest);
  if (!current || !newest) return false;
  if (newest[0] > current[0]) return true;
  return current[0] === 0 && newest[0] === 0 && newest[1] > current[1];
}

function buildUpdateAllCommand(ecosystemId, items) {
  if (!items.length) return null;
  if (ecosystemId === "npm") {
    return "npm install " + items.map((item) => q(`${item.name}@latest`)).join(" ");
  }
  if (ecosystemId === "pip") {
    return "pip install --upgrade " + items.map((item) => q(item.name)).join(" ");
  }
  if (ecosystemId === "composer") {
    const toSpec = (item) => q(`${item.name}:^${String(item.latest).replace(/^v/i, "")}`);
    const regular = items.filter((item) => !item.isDev);
    const dev = items.filter((item) => item.isDev);
    const parts = [];
    if (regular.length) parts.push("composer require " + regular.map(toSpec).join(" "));
    if (dev.length) parts.push("composer require --dev " + dev.map(toSpec).join(" "));
    return parts.join(" && ");
  }
  throw new Error(`Unknown ecosystem: ${ecosystemId}`);
}

// ============================================================
// PRO: Vulnerability scan (OSV.dev — one free, open vulnerability
// database covering npm, PyPI and Packagist; no local tools required)
// ============================================================

const OSV_ECOSYSTEM = { npm: "npm", pip: "PyPI", composer: "Packagist" };
const SEVERITY_RANK = { CRITICAL: 4, HIGH: 3, MODERATE: 2, MEDIUM: 2, LOW: 1 };

async function fetchJsonPost(url, body, timeoutMs = 20000) {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller ? controller.signal : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Returns, per query and in order, the list of matching OSV vulnerability ids. */
async function osvQueryBatch(queries) {
  const ids = [];
  const CHUNK = 200;
  for (let start = 0; start < queries.length; start += CHUNK) {
    const slice = queries.slice(start, start + CHUNK);
    const data = await fetchJsonPost("https://api.osv.dev/v1/querybatch", { queries: slice });
    const results = (data && data.results) || [];
    slice.forEach((_, index) => {
      const entry = results[index] || {};
      ids.push((entry.vulns || []).map((vuln) => vuln.id));
    });
  }
  return ids;
}

function describeVuln(vuln, ecosystemId, name) {
  const wantedEcosystem = OSV_ECOSYSTEM[ecosystemId].toLowerCase();
  const wantedName = String(name).toLowerCase();
  const fixed = [];
  (vuln.affected || []).forEach((affected) => {
    const pkg = affected.package || {};
    if (
      String(pkg.ecosystem || "").toLowerCase() !== wantedEcosystem ||
      String(pkg.name || "").toLowerCase() !== wantedName
    ) {
      return;
    }
    (affected.ranges || []).forEach((range) => {
      (range.events || []).forEach((event) => {
        if (event.fixed && !fixed.includes(event.fixed)) fixed.push(event.fixed);
      });
    });
  });
  const severity =
    vuln.database_specific && vuln.database_specific.severity
      ? String(vuln.database_specific.severity).toUpperCase()
      : null;
  const cve = (vuln.aliases || []).find((alias) => /^CVE-/.test(alias)) || null;
  const summary =
    vuln.summary || String(vuln.details || "").split("\n")[0].slice(0, 160) || "";
  return { id: vuln.id, cve, summary, severity, fixed };
}

function topSeverityRank(vulns) {
  return vulns.reduce((max, vuln) => Math.max(max, SEVERITY_RANK[vuln.severity] || 0), 0);
}

// ============================================================
// PRO: Saved packages / Bundles (stored in Acode's settings file)
// ============================================================

const MAX_BUNDLES = 50;
const MAX_BUNDLE_ITEMS = 100;

function loadBundles() {
  const bundles = loadSettings().bundles;
  return Array.isArray(bundles) ? bundles : [];
}

function saveBundles(bundles) {
  saveSetting("bundles", bundles);
}

function newBundleId() {
  return "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function buildBulkInstallCommand(ecosystemId, items, options = {}) {
  if (!items.length) return null;
  const dev = Boolean(options.dev);
  if (ecosystemId === "npm") {
    return (
      `npm install${dev ? " -D" : ""} ` +
      items.map((item) => q(item.version ? `${item.name}@${item.version}` : item.name)).join(" ")
    );
  }
  if (ecosystemId === "pip") {
    return (
      "pip install " +
      items.map((item) => q(item.version ? `${item.name}==${item.version}` : item.name)).join(" ")
    );
  }
  if (ecosystemId === "composer") {
    return (
      `composer require${dev ? " --dev" : ""} ` +
      items.map((item) => q(item.version ? `${item.name}:${item.version}` : item.name)).join(" ")
    );
  }
  throw new Error(`Unknown ecosystem: ${ecosystemId}`);
}

class PackageManagerPlugin {
  constructor() {
    this.id = PLUGIN_ID;
    // Separate, dot-free identifier for sideBarApps.add()/remove() and
    // any DOM/style-element ids. Acode's id-derived CSS selectors can
    // misparse dotted ids as chained classes, so the dotted plugin id is
    // reserved for acode.setPluginInit/setPluginUnmount only.
    this.panelId = "acode-pmpro-panel";
    this.panel = null;
    this.detectedEcosystems = [];
    this.activeEcosystem = null;
    this.searchDebounceTimer = null;
    this.searchDebounceMs = 400;
    this.lastQuery = "";
    this.activeView = "search"; // "search" | "installed"
    this.updateInfo = {}; // `${ecosystem}:${name}` -> { latest } | { error }
    this.installedData = null;
    this.checkingUpdates = false;
    this.registeredCommands = [];
  }

  /**
   * Called by Acode when the plugin is loaded.
   */
  async init($page, cacheFile, cacheFileUrl) {
    try {
      this.$page = $page;

      // Marks this edition as installed so other Package Manager plugins can
      // detect it. Removed again in destroy().
      document.documentElement.setAttribute("data-acode-pm-pro", "1");

      // sideBarApps is NOT a bare global — it must be obtained via
      // acode.require('sidebarApps') (docs.acode.app/docs/interface-apis/sidebar-apps).
      this.sideBarApps = acode.require("sidebarApps");

      // Register the plugin's sidebar icon: acode.addIcon(name, baseUrl + "icon.png")
      // with icon.png at the plugin root. The icon NAME must be a clean
      // identifier with no dots (see panelId note above).
      const iconName = "acode-pmpro-icon";
      let effectiveIcon = iconName;
      try {
        acode.addIcon(iconName, this.baseUrl + "icon.png");
      } catch (err) {
        console.warn("[PackageManagerPro] addIcon failed, falling back to a built-in icon:", err);
        effectiveIcon = "extension"; // best-effort fallback name if the custom icon fails to register
      }

      // Registered with prepend:false to avoid marketplace rejection.
      // initFunction runs once on first init, onSelected runs every time
      // the tab is reselected. Both are wrapped in try/catch so an error
      // inside them can't propagate up into Acode's sidebar-rendering code.
      this.sideBarApps.add(
        effectiveIcon,
        this.panelId,
        "Package Manager Pro",
        (container) => {
          try {
            this.injectStyles();
            this.panel = this.createPanel(container);
          } catch (err) {
            console.error("[PackageManagerPro] failed to build panel:", err);
          }
        },
        false, // prepend
        async (container) => {
          try {
            if (!this.panel) {
              this.injectStyles();
              this.panel = this.createPanel(container);
            }
            await this.detectAndRender();
          } catch (err) {
            console.error("[PackageManagerPro] detectAndRender failed:", err);
          }
        }
      );
    } catch (err) {
      console.error("[PackageManagerPro] init failed:", err);
    }

    // Command palette entries are independent of the sidebar panel, so a
    // failure here must never affect the panel registered above.
    try {
      this.registerCommands();
    } catch (err) {
      console.warn("[PackageManagerPro] command registration failed:", err);
    }
  }

  /**
   * Injects the plugin's CSS via an inline <style> tag (content embedded
   * directly, not loaded from a separate file) — everything this plugin
   * needs lives in this single main.js file.
   */
  injectStyles() {
    if (document.getElementById(`${this.panelId}-styles`)) return;
    const style = document.createElement("style");
    style.id = `${this.panelId}-styles`;
    style.textContent = PLUGIN_CSS;
    document.head.appendChild(style);
  }

  getSetting(key) {
    return loadSettings()[key];
  }

  /**
   * Returns the currently open project's root folder path, or null if
   * no folder is open.
   */
  getProjectRoot() {
    const folders = window.addedFolder || [];
    if (!folders.length) return null;
    return folders[0].url;
  }

  joinPath(projectRoot, fileName) {
    return projectRoot.endsWith("/") ? projectRoot + fileName : projectRoot + "/" + fileName;
  }

  /**
   * Checks whether a single marker file exists under the project root.
   * Per docs.acode.app/docs/utilities/fs: fs(url) returns a
   * Promise<FileSystem>, so it must be awaited before calling .exists().
   */
  async fileExists(projectRoot, fileName) {
    try {
      const fs = acode.require("fs");
      const handle = await fs(this.joinPath(projectRoot, fileName));
      return await handle.exists();
    } catch (err) {
      console.warn(`[PackageManager] fileExists check failed for ${fileName}:`, err);
      return false;
    }
  }

  /**
   * Scans the project root for marker files and returns the list of
   * ecosystems detected (can be more than one, e.g. npm + pip together).
   */
  async detectEcosystems() {
    const projectRoot = this.getProjectRoot();
    if (!projectRoot) return [];

    const found = [];
    for (const ecosystem of ECOSYSTEMS) {
      for (const marker of ecosystem.markerFiles) {
        if (await this.fileExists(projectRoot, marker)) {
          found.push(ecosystem);
          break; // one marker match is enough for this ecosystem
        }
      }
    }
    return found;
  }

  /**
   * Reads and parses the dependency file of an ecosystem. Resolves to
   * { missing: true, fileName } when no readable file exists, otherwise
   * { fileName, regular, dev }. Throws on read/parse errors.
   */
  async loadDependencies(ecosystemId) {
    const projectRoot = this.getProjectRoot();
    if (!projectRoot) throw new Error("No project is open.");

    let fileName = DEPENDENCY_FILE[ecosystemId] || null;
    if (ecosystemId === "pip") {
      fileName = null;
      for (const candidate of PIP_DEPENDENCY_FILES) {
        if (await this.fileExists(projectRoot, candidate)) {
          fileName = candidate;
          break;
        }
      }
      if (!fileName) return { missing: true, fileName: PIP_DEPENDENCY_FILES.join(" / ") };
    }

    const fs = acode.require("fs");
    const handle = await fs(this.joinPath(projectRoot, fileName));
    if (!(await handle.exists())) return { missing: true, fileName };

    const content = await handle.readFile("utf8");
    const { regular, dev } = parseInstalledDependencies(ecosystemId, content, fileName);
    return { fileName, regular, dev };
  }

  /**
   * Runs detection and updates the panel: shows ecosystem tabs if any
   * were found, a manual-selection prompt if none were found, or a
   * "no project open" message if there's no project root at all.
   */
  async detectAndRender() {
    const projectRoot = this.getProjectRoot();

    if (!projectRoot) {
      this.renderState("no-project");
      return;
    }

    this.detectedEcosystems = await this.detectEcosystems();

    if (this.detectedEcosystems.length === 0) {
      this.renderState("manual-select");
      return;
    }

    // Default to the first detected ecosystem; user can switch via tabs
    // if more than one was found.
    this.activeEcosystem = this.detectedEcosystems[0];
    this.renderState("tabs");
  }

  /**
   * Builds the panel shell directly onto Acode's own container element
   * (`container.classList.add(...)`, children appended directly into
   * `container`) — an extra wrapper div breaks Acode's height/scroll chain.
   */
  createPanel(container) {
    container.classList.add("pm-container");

    this.tabBar = tag("div", { className: "pm-tabbar" });
    this.content = tag("div", { className: "pm-content scroll" });
    this.footer = tag("div", { className: "pm-footer" });

    container.appendChild(this.tabBar);
    container.appendChild(this.content);
    container.appendChild(this.footer);

    this.renderFooter();
    return container;
  }

  renderFooter() {
    if (!this.footer) return;
    this.footer.textContent = "";

    this.footer.appendChild(
      tag("button", {
        className: "pm-footer-btn",
        textContent: "☕ Support me on SupportKori",
        title: "Package Manager কাজে লাগলে এক কাপ কফির দাম দিয়ে পাশে থাকতে পারেন",
        onclick: () => openExternal(SUPPORT_URL),
      })
    );

  }

  /**
   * Renders one of: no-project, manual-select, or tabs (ecosystem tab bar
   * plus the search/installed views).
   */
  renderState(state) {
    this.tabBar.textContent = "";
    this.content.textContent = "";
    this.renderFooter();

    if (state === "no-project") {
      this.content.appendChild(
        tag("p", {
          className: "pm-placeholder",
          textContent: "No project is open.",
        })
      );
      return;
    }

    if (state === "manual-select") {
      this.content.appendChild(
        tag("p", {
          className: "pm-placeholder",
          textContent:
            "Could not detect the project type. Choose an ecosystem below.",
        })
      );
      ECOSYSTEMS.forEach((ecosystem) => {
        const btn = tag("button", {
          className: "pm-manual-btn",
          textContent: ecosystem.label,
          onclick: () => {
            this.activeEcosystem = ecosystem;
            this.detectedEcosystems = [ecosystem];
            this.renderState("tabs");
          },
        });
        this.content.appendChild(btn);
      });
      return;
    }

    if (state === "tabs") {
      this.detectedEcosystems.forEach((ecosystem) => {
        const tab = tag("button", {
          className:
            "pm-tab" +
            (ecosystem.id === this.activeEcosystem.id ? " pm-tab-active" : ""),
          textContent: ecosystem.label,
          onclick: () => {
            this.activeEcosystem = ecosystem;
            this.lastQuery = "";
            this.renderState("tabs");
          },
        });
        this.tabBar.appendChild(tab);
      });

      const viewToggle = tag("div", { className: "pm-view-toggle" });
      ["search", "installed", "bundles"].forEach((view) => {
        const label = view === "search" ? "Search" : view === "installed" ? "Installed" : "Bundles";
        const btn = tag("button", {
          className:
            "pm-view-btn" + (this.activeView === view ? " pm-view-btn-active" : ""),
          textContent: label,
          onclick: () => {
            this.activeView = view;
            this.renderState("tabs");
          },
        });
        viewToggle.appendChild(btn);
      });
      this.content.appendChild(viewToggle);

      if (this.activeView === "search") {
        this.renderSearchView();
      } else if (this.activeView === "bundles") {
        this.renderBundlesView();
      } else {
        this.renderInstalledView();
      }
    }
  }

  /**
   * Builds the search input + results area for the active ecosystem.
   */
  renderSearchView() {
    const searchWrap = tag("div", { className: "pm-search-wrap" });

    const input = tag("input", {
      type: "text",
      className: "pm-search-input",
      placeholder: `Search ${this.activeEcosystem.label} packages...`,
      value: this.lastQuery,
    });

    this.resultsList = tag("div", { className: "pm-results scroll" });

    input.addEventListener("input", (e) => {
      const query = e.target.value.trim();
      this.lastQuery = query;
      clearTimeout(this.searchDebounceTimer);

      if (!query) {
        this.resultsList.textContent = "";
        return;
      }

      // Debounce so we don't fire a network call on every keystroke.
      this.searchDebounceTimer = setTimeout(() => {
        this.runSearch(query);
      }, this.searchDebounceMs);
    });

    searchWrap.appendChild(input);
    searchWrap.appendChild(this.resultsList);
    this.content.appendChild(searchWrap);

    if (this.lastQuery) {
      input.focus();
      this.runSearch(this.lastQuery);
    }
  }

  /**
   * Runs the registry search for the active ecosystem and renders
   * loading / error / results states. Never fails silently.
   */
  async runSearch(query) {
    this.resultsList.textContent = "";
    this.resultsList.appendChild(
      tag("p", { className: "pm-placeholder", textContent: "Searching..." })
    );

    const ecosystemId = this.activeEcosystem.id;
    const requestedQuery = query;

    try {
      const { results, usedFallback } = await searchRegistry(ecosystemId, query);

      // If the ecosystem or query changed while this request was in
      // flight, discard the stale response.
      if (
        this.activeEcosystem.id !== ecosystemId ||
        this.lastQuery !== requestedQuery
      ) {
        return;
      }

      this.resultsList.textContent = "";

      if (usedFallback) {
        this.resultsList.appendChild(
          tag("p", {
            className: "pm-notice",
            textContent:
              "PyPI has no keyword search — use the exact package name.",
          })
        );
      }

      if (results.length === 0) {
        this.resultsList.appendChild(
          tag("p", {
            className: "pm-placeholder",
            textContent: "No results found.",
          })
        );
        return;
      }

      results.forEach((pkg) => {
        this.resultsList.appendChild(this.renderResultCard(pkg));
      });
    } catch (err) {
      if (
        this.activeEcosystem.id !== ecosystemId ||
        this.lastQuery !== requestedQuery
      ) {
        return;
      }
      console.warn("[PackageManagerPro] search failed:", err);
      this.resultsList.textContent = "";
      this.resultsList.appendChild(
        tag("p", {
          className: "pm-error",
          textContent: "Search failed — check your network connection.",
        })
      );
    }
  }

  /**
   * Renders a single search result row. Tapping it opens the
   * preview/install overlay.
   */
  renderResultCard(pkg) {
    const card = tag("div", {
      className: "pm-result-card",
      onclick: () => this.openPreview(pkg),
    });

    card.appendChild(tag("div", { className: "pm-result-name", textContent: pkg.name }));

    if (pkg.description) {
      card.appendChild(
        tag("div", { className: "pm-result-desc", textContent: pkg.description })
      );
    }

    const meta = [];
    if (pkg.version) meta.push(`v${pkg.version}`);
    if (typeof pkg.downloads === "number") {
      meta.push(`${pkg.downloads.toLocaleString()} downloads/week`);
    }
    if (meta.length) {
      card.appendChild(
        tag("div", { className: "pm-result-meta", textContent: meta.join(" · ") })
      );
    }

    return card;
  }

  detailRow(label, value) {
    const row = tag("div", { className: "pm-detail-row" });
    row.appendChild(tag("div", { className: "pm-detail-label", textContent: label }));
    const valueEl = tag("div", { className: "pm-detail-value" });
    if (typeof value === "string") {
      valueEl.textContent = value;
    } else {
      valueEl.appendChild(value);
    }
    row.appendChild(valueEl);
    return row;
  }

  linkNode(url, text) {
    return tag("a", {
      href: "#",
      textContent: text,
      onclick: (e) => {
        e.preventDefault();
        openExternal(url);
      },
    });
  }

  /**
   * Fills the details block of the preview sheet: version, license,
   * downloads, homepage / repository / registry links, keywords.
   */
  renderDetails(box, details) {
    box.textContent = "";
    if (details.version) box.appendChild(this.detailRow("Latest", `v${details.version}`));
    if (details.license) box.appendChild(this.detailRow("License", details.license));
    if (typeof details.downloads === "number") {
      const suffix = details.downloadsLabel ? ` (${details.downloadsLabel})` : "";
      box.appendChild(
        this.detailRow("Downloads", details.downloads.toLocaleString() + suffix)
      );
    }
    if (details.extra) box.appendChild(this.detailRow("Requires", details.extra));
    if (details.keywords && details.keywords.length) {
      box.appendChild(this.detailRow("Keywords", details.keywords.slice(0, 8).join(", ")));
    }
    if (details.homepage) {
      box.appendChild(this.detailRow("Homepage", this.linkNode(details.homepage, "Open")));
    }
    if (details.repository) {
      box.appendChild(this.detailRow("Repository", this.linkNode(details.repository, "Open")));
    }
    if (details.registryUrl) {
      box.appendChild(this.detailRow("Registry", this.linkNode(details.registryUrl, "Open page")));
    }
  }

  /**
   * Opens the preview overlay for a package: description, details,
   * version selector (default latest), dev-dependency option, and an
   * Install button that leads into the Run/Cancel approval card.
   */
  openPreview(pkg) {
    this.closeOverlay();

    const ecosystemId = this.activeEcosystem.id;
    const overlay = tag("div", { className: "pm-overlay" });
    const sheet = tag("div", { className: "pm-sheet scroll" });

    sheet.appendChild(tag("div", { className: "pm-sheet-title", textContent: pkg.name }));

    if (pkg.description) {
      sheet.appendChild(
        tag("div", { className: "pm-sheet-desc", textContent: pkg.description })
      );
    }

    const detailsBox = tag("div", { className: "pm-details" });
    detailsBox.appendChild(
      tag("div", { className: "pm-notice", textContent: "Loading details..." })
    );
    sheet.appendChild(detailsBox);
    fetchPackageDetails(ecosystemId, pkg)
      .then((details) => {
        if (detailsBox.isConnected) this.renderDetails(detailsBox, details);
      })
      .catch((err) => {
        console.warn("[PackageManagerPro] details failed:", err);
        if (detailsBox.isConnected) {
          detailsBox.textContent = "";
          detailsBox.appendChild(
            tag("div", { className: "pm-notice", textContent: "Details are not available right now." })
          );
        }
      });

    const versionRow = tag("div", { className: "pm-version-row" });
    versionRow.appendChild(tag("span", { textContent: "Version: " }));

    const versionInput = tag("input", {
      type: "text",
      className: "pm-version-input",
      placeholder: "latest",
      value: pkg.version || "",
    });
    versionRow.appendChild(versionInput);
    sheet.appendChild(versionRow);

    let devCheckbox = null;
    if (ecosystemId === "npm" || ecosystemId === "composer") {
      const devRow = tag("label", { className: "pm-check-row" });
      devCheckbox = tag("input", {
        type: "checkbox",
        checked: Boolean(this.getSetting("installAsDev")),
      });
      devRow.appendChild(devCheckbox);
      devRow.appendChild(tag("span", { textContent: "Install as dev dependency" }));
      sheet.appendChild(devRow);
    }

    const commandPreview = tag("div", { className: "pm-command-preview" });
    const currentCommand = () => {
      const version = versionInput.value.trim();
      return buildInstallCommand(ecosystemId, pkg.name, version || null, {
        dev: devCheckbox ? devCheckbox.checked : false,
      });
    };
    const updateCommandPreview = () => {
      try {
        commandPreview.textContent = currentCommand();
      } catch (err) {
        commandPreview.textContent = "Invalid package name or version.";
      }
    };
    updateCommandPreview();
    versionInput.addEventListener("input", updateCommandPreview);
    if (devCheckbox) devCheckbox.addEventListener("change", updateCommandPreview);
    sheet.appendChild(commandPreview);

    const actions = tag("div", { className: "pm-sheet-actions" });
    const cancelBtn = tag("button", {
      className: "pm-btn pm-btn-secondary",
      textContent: "Cancel",
      onclick: () => this.closeOverlay(),
    });
    const saveBundleBtn = tag("button", {
      className: "pm-btn pm-btn-secondary",
      textContent: "Save to bundle",
      onclick: () => {
        const version = versionInput.value.trim();
        if (!SAFE_NAME.test(pkg.name) || (version && !SAFE_VERSION.test(version))) {
          notify("Invalid package name or version.");
          return;
        }
        this.saveToBundleFlow({
          eco: ecosystemId,
          name: pkg.name,
          version: version && version !== pkg.version ? version : null,
        });
      },
    });
    const installBtn = tag("button", {
      className: "pm-btn pm-btn-primary",
      textContent: "Install",
      onclick: () => {
        const version = versionInput.value.trim();
        if (!SAFE_NAME.test(pkg.name) || (version && !SAFE_VERSION.test(version))) {
          notify("Invalid package name or version.");
          return;
        }
        this.openRunApproval(currentCommand(), {
          onFinish: (success) => {
            if (success && this.activeView === "installed") this.renderState("tabs");
          },
        });
      },
    });
    actions.appendChild(cancelBtn);
    actions.appendChild(saveBundleBtn);
    actions.appendChild(installBtn);
    sheet.appendChild(actions);

    overlay.appendChild(sheet);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) this.closeOverlay();
    });

    this.currentOverlay = overlay;
    this.panel.appendChild(overlay);
  }

  /**
   * Shows the Run/Cancel approval card with the exact command that will
   * run. No command executes without this explicit step. Output streams
   * live into the card (with a Stop button) when Executor.start exists.
   * `onFinish(success)` runs when the person closes the card after a run.
   */
  openRunApproval(command, { onFinish } = {}) {
    const ecosystemId = this.activeEcosystem.id;
    const overlay = tag("div", { className: "pm-overlay" });
    const sheet = tag("div", { className: "pm-sheet pm-approval-sheet scroll" });

    sheet.appendChild(
      tag("div", { className: "pm-sheet-title", textContent: "Command approval" })
    );
    sheet.appendChild(tag("div", { className: "pm-command-preview", textContent: command }));

    const toolWarning = tag("div", { className: "pm-tool-warning" });
    sheet.appendChild(toolWarning);

    const statusArea = tag("div", { className: "pm-status-area" });
    const actions = tag("div", { className: "pm-sheet-actions" });

    let hasRun = false;
    let succeeded = false;
    let handle = null;

    const cancelBtn = tag("button", {
      className: "pm-btn pm-btn-secondary",
      textContent: "Cancel",
      onclick: () => {
        this.closeOverlay();
        if (hasRun && onFinish) onFinish(succeeded);
      },
    });
    const stopBtn = tag("button", {
      className: "pm-btn pm-btn-secondary",
      textContent: "Stop",
      onclick: () => {
        stopBtn.disabled = true;
        if (handle && handle.stop) handle.stop();
      },
    });
    stopBtn.style.display = "none";

    const runBtn = tag("button", {
      className: "pm-btn pm-btn-primary",
      textContent: "Run",
      disabled: true, // enabled once the tool-availability check resolves
      onclick: async () => {
        runBtn.disabled = true;
        cancelBtn.disabled = true;
        statusArea.textContent = "";

        const statusLine = tag("p", { className: "pm-placeholder", textContent: "Running..." });
        const log = tag("pre", { className: "pm-output-log" });
        statusArea.appendChild(statusLine);
        statusArea.appendChild(log);

        handle = runCommandStreaming(command, this.getProjectRoot(), (line) => {
          log.textContent += line + "\n";
          log.scrollTop = log.scrollHeight;
        });

        if (handle.live) {
          stopBtn.style.display = "";
        } else {
          statusLine.textContent =
            "Running... (live output needs a newer Acode — the result shows when it finishes)";
        }

        const result = await handle.done;

        hasRun = true;
        succeeded = result.success;
        stopBtn.style.display = "none";
        cancelBtn.disabled = false;
        cancelBtn.textContent = "Close";

        statusLine.className = result.success ? "pm-notice" : "pm-error";
        statusLine.textContent = result.stopped
          ? "Stopped."
          : result.success
          ? "Completed successfully."
          : "Command failed.";
        if (!handle.live && result.output) log.textContent = result.output;
        if (!log.textContent) log.remove();
      },
    });

    actions.appendChild(cancelBtn);
    actions.appendChild(stopBtn);
    actions.appendChild(runBtn);

    sheet.appendChild(statusArea);
    sheet.appendChild(actions);
    overlay.appendChild(sheet);

    this.closeOverlay();
    this.currentOverlay = overlay;
    this.panel.appendChild(overlay);

    // Check tool availability after mounting so the card opens
    // immediately with the command visible, then gates Run once the
    // check resolves.
    isToolAvailable(ecosystemId).then((available) => {
      if (available) {
        runBtn.disabled = false;
        return;
      }
      const { message, suggestedCommand } = missingToolMessage(ecosystemId);
      toolWarning.textContent = "";
      toolWarning.appendChild(tag("p", { className: "pm-error", textContent: message }));
      toolWarning.appendChild(
        tag("div", { className: "pm-command-preview", textContent: suggestedCommand })
      );
      runBtn.disabled = true;
      runBtn.title = message;
    });
  }

  /**
   * Removes any open preview/approval overlay.
   */
  closeOverlay() {
    if (this.currentOverlay) {
      this.currentOverlay.remove();
      this.currentOverlay = null;
    }
  }

  setInstalledStatus(text) {
    if (this.installedStatusEl && this.installedStatusEl.isConnected) {
      this.installedStatusEl.textContent = text;
    }
  }

  /**
   * Reads and parses the active ecosystem's dependency file, then renders
   * the toolbar (Install all / Check updates) and the dependency lists.
   * Never fails silently — a missing or unparsable file shows a message.
   */
  async renderInstalledView() {
    const wrap = tag("div", { className: "pm-installed-wrap scroll" });
    wrap.appendChild(tag("p", { className: "pm-placeholder", textContent: "Loading..." }));
    this.content.appendChild(wrap);

    const ecosystemId = this.activeEcosystem.id;

    if (!this.getProjectRoot()) {
      wrap.textContent = "";
      wrap.appendChild(tag("p", { className: "pm-error", textContent: "Project file not found." }));
      return;
    }

    try {
      const data = await this.loadDependencies(ecosystemId);
      if (this.activeEcosystem.id !== ecosystemId || !wrap.isConnected) return;

      wrap.textContent = "";

      if (data.missing) {
        wrap.appendChild(
          tag("p", {
            className: "pm-notice",
            textContent: `${data.fileName} not found — cannot show the installed list for this project.`,
          })
        );
        return;
      }

      this.installedData = data;

      const toolbar = tag("div", { className: "pm-toolbar" });
      toolbar.appendChild(
        tag("button", {
          className: "pm-btn pm-btn-secondary",
          textContent: "Install all",
          onclick: () => this.installAllFromFile(),
        })
      );
      toolbar.appendChild(
        tag("button", {
          className: "pm-btn pm-btn-secondary",
          textContent: "Check updates",
          onclick: () => this.checkUpdates(),
        })
      );
      wrap.appendChild(toolbar);

      const proToolbar = tag("div", { className: "pm-toolbar" });
      proToolbar.appendChild(
        tag("button", {
          className: "pm-btn pm-btn-primary",
          textContent: "Update all",
          onclick: () => this.openUpdateAll(),
        })
      );
      proToolbar.appendChild(
        tag("button", {
          className: "pm-btn pm-btn-primary",
          textContent: "Scan vulnerabilities",
          onclick: () => this.scanVulnerabilities(),
        })
      );
      wrap.appendChild(proToolbar);

      this.installedStatusEl = tag("div", { className: "pm-notice" });
      wrap.appendChild(this.installedStatusEl);

      if (ecosystemId === "pip") {
        wrap.appendChild(
          tag("div", {
            className: "pm-notice",
            textContent: `Source: ${data.fileName}. pip doesn't edit this file — update it yourself after installing or upgrading.`,
          })
        );
      }


      this.installedListEl = tag("div", {});
      wrap.appendChild(this.installedListEl);
      this.renderInstalledList();

      if (this.getSetting("autoCheckUpdates")) this.checkUpdates();
    } catch (err) {
      console.warn("[PackageManagerPro] failed to read/parse dependency file:", err);
      wrap.textContent = "";
      wrap.appendChild(
        tag("p", {
          className: "pm-error",
          textContent: "Failed to read or parse the project's dependency file.",
        })
      );
    }
  }

  renderInstalledList() {
    if (!this.installedListEl || !this.installedData) return;
    const { regular, dev } = this.installedData;
    this.installedListEl.textContent = "";

    if (regular.length === 0 && dev.length === 0) {
      this.installedListEl.appendChild(
        tag("p", { className: "pm-placeholder", textContent: "No dependencies." })
      );
      return;
    }

    if (regular.length > 0) {
      this.installedListEl.appendChild(
        tag("div", { className: "pm-section-title", textContent: "Dependencies" })
      );
      regular.forEach((dep) =>
        this.installedListEl.appendChild(this.renderInstalledRow(dep, false))
      );
    }

    if (dev.length > 0) {
      this.installedListEl.appendChild(
        tag("div", { className: "pm-section-title", textContent: "Dev Dependencies" })
      );
      dev.forEach((dep) =>
        this.installedListEl.appendChild(this.renderInstalledRow(dep, true))
      );
    }
  }

  /**
   * Renders one installed-dependency row: current range, latest-version
   * badge (after an update check), Update (when outdated) and Uninstall.
   * Both buttons lead into the same Run/Cancel approval card.
   */
  renderInstalledRow(dep, isDev) {
    const ecosystemId = this.activeEcosystem.id;
    const key = `${ecosystemId}:${dep.name}`;
    const info = this.updateInfo[key];
    const row = tag("div", { className: "pm-installed-row" });

    const infoBox = tag("div", { className: "pm-installed-info" });
    infoBox.appendChild(tag("div", { className: "pm-result-name", textContent: dep.name }));
    if (dep.range) {
      infoBox.appendChild(tag("div", { className: "pm-result-meta", textContent: dep.range }));
    }

    let state = "unknown";
    if (info && info.latest) {
      state = getUpdateState(dep.range, info.latest);
      const badge = tag("span", { className: "pm-badge" });
      if (state === "outdated") {
        badge.className += " pm-badge-outdated";
        badge.textContent = `Update available: ${info.latest}`;
      } else if (state === "ok") {
        badge.className += " pm-badge-ok";
        badge.textContent = "✓ Up to date";
      } else {
        badge.className += " pm-badge-info";
        badge.textContent = `Latest: ${info.latest}`;
      }
      infoBox.appendChild(badge);
    } else if (info && info.error) {
      infoBox.appendChild(
        tag("span", { className: "pm-badge pm-badge-info", textContent: "Couldn't check" })
      );
    }
    row.appendChild(infoBox);

    const actions = tag("div", { className: "pm-row-actions" });

    if (state === "outdated") {
      actions.appendChild(
        tag("button", {
          className: "pm-btn-small",
          textContent: "Update",
          onclick: () => {
            this.openRunApproval(buildUpdateCommand(ecosystemId, dep.name, info.latest, isDev), {
              onFinish: (success) => {
                if (!success) return;
                delete this.updateInfo[key];
                this.renderState("tabs"); // refreshes the installed list
              },
            });
          },
        })
      );
    }

    actions.appendChild(
      tag("button", {
        className: "pm-btn-danger",
        textContent: "Uninstall",
        onclick: () => {
          const command = buildUninstallCommand(ecosystemId, dep.name);
          this.openRunApproval(command, {
            onFinish: (success) => {
              if (!success) return;
              delete this.updateInfo[key];
              this.renderState("tabs"); // refreshes the installed list
            },
          });
        },
      })
    );
    row.appendChild(actions);

    return row;
  }

  /**
   * "Install all": runs the ecosystem's install command for the project's
   * dependency file, through the normal approval card.
   */
  installAllFromFile() {
    if (!this.installedData) return;
    const ecosystemId = this.activeEcosystem.id;
    let command = null;
    try {
      command = buildInstallAllCommand(
        ecosystemId,
        this.installedData.fileName,
        this.installedData.regular
      );
    } catch (err) {
      console.warn("[PackageManagerPro] install-all command failed:", err);
    }
    if (!command) {
      notify("Nothing to install.");
      return;
    }
    this.openRunApproval(command, {
      onFinish: (success) => {
        if (success) this.renderState("tabs");
      },
    });
  }

  /**
   * Looks up the latest version of every listed dependency (4 requests in
   * parallel) and re-renders the list with update badges.
   */
  async checkUpdates() {
    if (!this.installedData || this.checkingUpdates) return;
    const ecosystemId = this.activeEcosystem.id;
    const deps = this.installedData.regular.concat(this.installedData.dev);

    if (deps.length === 0) {
      this.setInstalledStatus("Nothing to check.");
      return;
    }

    this.checkingUpdates = true;
    Object.keys(this.updateInfo).forEach((key) => {
      if (key.startsWith(ecosystemId + ":")) delete this.updateInfo[key];
    });

    const queue = deps.slice();
    let finished = 0;
    this.setInstalledStatus(`Checking 0/${deps.length}...`);

    const worker = async () => {
      while (queue.length) {
        const dep = queue.shift();
        const key = `${ecosystemId}:${dep.name}`;
        try {
          const latest = await fetchLatestVersion(ecosystemId, dep.name);
          this.updateInfo[key] = latest ? { latest } : { error: true };
        } catch (err) {
          this.updateInfo[key] = { error: true };
        }
        finished += 1;
        this.setInstalledStatus(`Checking ${finished}/${deps.length}...`);
      }
    };

    try {
      await Promise.all([worker(), worker(), worker(), worker()]);
    } finally {
      this.checkingUpdates = false;
    }

    if (this.activeEcosystem.id !== ecosystemId) return;

    const outdated = deps.filter((dep) => {
      const info = this.updateInfo[`${ecosystemId}:${dep.name}`];
      return info && info.latest && getUpdateState(dep.range, info.latest) === "outdated";
    }).length;

    this.setInstalledStatus(
      outdated ? `${outdated} package${outdated === 1 ? "" : "s"} can be updated.` : "Everything looks up to date."
    );
    this.renderInstalledList();
  }


  // ==========================================================
  // PRO: Update All
  // ==========================================================

  /**
   * Opens a checklist of every outdated package. Major (breaking) bumps are
   * flagged and unchecked by default. Continue leads into the normal
   * Run/Cancel approval card with one combined command.
   */
  async openUpdateAll() {
    if (!this.installedData) return;
    if (this.checkingUpdates) {
      notify("The update check is still running — try again in a moment.");
      return;
    }

    const ecosystemId = this.activeEcosystem.id;
    const entries = this.installedData.regular
      .map((dep) => ({ dep, isDev: false }))
      .concat(this.installedData.dev.map((dep) => ({ dep, isDev: true })));

    const hasInfo = entries.some((entry) => this.updateInfo[`${ecosystemId}:${entry.dep.name}`]);
    if (!hasInfo) await this.checkUpdates();
    if (this.activeEcosystem.id !== ecosystemId) return;

    const outdated = [];
    entries.forEach((entry) => {
      const info = this.updateInfo[`${ecosystemId}:${entry.dep.name}`];
      if (info && info.latest && getUpdateState(entry.dep.range, info.latest) === "outdated") {
        outdated.push({
          name: entry.dep.name,
          range: entry.dep.range,
          latest: info.latest,
          isDev: entry.isDev,
          major: isMajorBump(entry.dep.range, info.latest),
        });
      }
    });

    if (outdated.length === 0) {
      notify("Everything is up to date.");
      return;
    }

    this.closeOverlay();
    const overlay = tag("div", { className: "pm-overlay" });
    const sheet = tag("div", { className: "pm-sheet scroll" });
    sheet.appendChild(tag("div", { className: "pm-sheet-title", textContent: "Update all" }));
    sheet.appendChild(
      tag("div", {
        className: "pm-sheet-desc",
        textContent:
          "Choose what to update. Major (possibly breaking) updates are unchecked by default.",
      })
    );

    const checks = [];
    outdated.forEach((item) => {
      const row = tag("label", { className: "pm-pick-row" });
      const box = tag("input", { type: "checkbox", checked: !item.major });
      row.appendChild(box);
      const label = tag("span", {
        textContent: `${item.name}  ${item.range || ""} → ${item.latest}`,
      });
      if (item.major) {
        label.appendChild(tag("span", { className: "pm-badge pm-badge-major", textContent: "⚠ major" }));
      }
      row.appendChild(label);
      sheet.appendChild(row);
      checks.push({ item, box });
    });

    const preview = tag("div", { className: "pm-command-preview" });
    preview.style.marginTop = "10px";
    const selectedItems = () => checks.filter((entry) => entry.box.checked).map((entry) => entry.item);
    const continueBtn = tag("button", {
      className: "pm-btn pm-btn-primary",
      textContent: "Continue",
    });
    const refresh = () => {
      const selected = selectedItems();
      let command = null;
      try {
        command = buildUpdateAllCommand(ecosystemId, selected);
      } catch (err) {
        command = null;
      }
      preview.textContent = command || "Nothing selected.";
      continueBtn.disabled = !command;
    };
    checks.forEach((entry) => entry.box.addEventListener("change", refresh));
    refresh();
    sheet.appendChild(preview);

    continueBtn.addEventListener("click", () => {
      const selected = selectedItems();
      const command = buildUpdateAllCommand(ecosystemId, selected);
      if (!command) return;
      this.openRunApproval(command, {
        onFinish: (success) => {
          if (!success) return;
          selected.forEach((item) => delete this.updateInfo[`${ecosystemId}:${item.name}`]);
          this.renderState("tabs");
        },
      });
    });

    const actions = tag("div", { className: "pm-sheet-actions" });
    actions.appendChild(
      tag("button", {
        className: "pm-btn pm-btn-secondary",
        textContent: "Cancel",
        onclick: () => this.closeOverlay(),
      })
    );
    actions.appendChild(continueBtn);
    sheet.appendChild(actions);

    overlay.appendChild(sheet);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) this.closeOverlay();
    });
    this.currentOverlay = overlay;
    this.panel.appendChild(overlay);
  }

  // ==========================================================
  // PRO: Vulnerability scan
  // ==========================================================

  /**
   * Finds the version of each dependency that is actually in use:
   * npm → node_modules/<name>/package.json, composer → composer.lock,
   * pip → an exact `==` pin. npm/composer fall back to the declared
   * version when nothing is installed; unpinned pip packages are skipped.
   */
  async resolveScanVersions(ecosystemId, deps) {
    const root = this.getProjectRoot();
    const fs = acode.require("fs");
    const readJson = async (relative) => {
      try {
        const handle = await fs(this.joinPath(root, relative));
        if (!(await handle.exists())) return null;
        return JSON.parse(await handle.readFile("utf8"));
      } catch (err) {
        return null;
      }
    };

    let lockVersions = null;
    if (ecosystemId === "composer") {
      const lock = await readJson("composer.lock");
      if (lock) {
        lockVersions = {};
        (lock.packages || []).concat(lock["packages-dev"] || []).forEach((entry) => {
          lockVersions[String(entry.name).toLowerCase()] = String(entry.version).replace(/^v/i, "");
        });
      }
    }

    const declaredBase = (range) => {
      const text = String(range || "").trim();
      if (!text || /dev-|^git|^http|^file:|^link:|workspace:|^\*|latest/i.test(text)) return null;
      const match = text.match(/\d+(?:\.\d+){0,3}(?:-[0-9A-Za-z.]+)?/);
      return match ? match[0] : null;
    };

    const resolved = [];
    for (const dep of deps) {
      let version = null;
      let source = null;

      if (ecosystemId === "npm") {
        const installed = await readJson(`node_modules/${dep.name}/package.json`);
        if (installed && installed.version) {
          version = String(installed.version);
          source = "installed";
        } else if (declaredBase(dep.range)) {
          version = declaredBase(dep.range);
          source = "declared";
        }
      } else if (ecosystemId === "composer") {
        const locked = lockVersions && lockVersions[String(dep.name).toLowerCase()];
        if (locked) {
          version = locked;
          source = "installed";
        } else if (declaredBase(dep.range)) {
          version = declaredBase(dep.range);
          source = "declared";
        }
      } else if (ecosystemId === "pip") {
        const pinned = String(dep.range || "").match(/^==\s*([A-Za-z0-9._+!-]+)$/);
        if (pinned) {
          version = pinned[1];
          source = "pinned";
        }
      }

      if (version) resolved.push({ dep, version, source });
    }
    return resolved;
  }

  /**
   * Looks every resolved package up on OSV.dev and returns
   * { packages: [{ name, version, source, vulns }], scanned, skipped, declared }.
   */
  async runScan(ecosystemId, deps, onProgress) {
    const progress = onProgress || (() => {});
    progress("Resolving installed versions...");
    const resolved = await this.resolveScanVersions(ecosystemId, deps);
    const skipped = deps.length - resolved.length;
    const declared = resolved.filter((entry) => entry.source === "declared").length;

    if (resolved.length === 0) {
      return { packages: [], scanned: 0, skipped, declared };
    }

    progress(`Checking ${resolved.length} package(s) on OSV.dev...`);
    const queries = resolved.map((entry) => ({
      package: {
        name: ecosystemId === "composer" ? String(entry.dep.name).toLowerCase() : entry.dep.name,
        ecosystem: OSV_ECOSYSTEM[ecosystemId],
      },
      version: entry.version,
    }));
    const idLists = await osvQueryBatch(queries);

    const uniqueIds = [];
    idLists.forEach((list) =>
      list.forEach((id) => {
        if (!uniqueIds.includes(id)) uniqueIds.push(id);
      })
    );

    const MAX_DETAILS = 60;
    const toFetch = uniqueIds.slice(0, MAX_DETAILS);
    const details = {};
    let fetched = 0;
    const queue = toFetch.slice();
    const worker = async () => {
      while (queue.length) {
        const id = queue.shift();
        try {
          details[id] = await fetchJson(`https://api.osv.dev/v1/vulns/${encodeURIComponent(id)}`);
        } catch (err) {
          details[id] = null;
        }
        fetched += 1;
        progress(`Reading advisories ${fetched}/${toFetch.length}...`);
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);

    const packages = [];
    resolved.forEach((entry, index) => {
      const ids = idLists[index];
      if (!ids.length) return;
      const vulns = ids.map((id) =>
        details[id]
          ? describeVuln(details[id], ecosystemId, entry.dep.name)
          : { id, cve: null, summary: "", severity: null, fixed: [] }
      );
      vulns.sort((a, b) => (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0));
      packages.push({ name: entry.dep.name, version: entry.version, source: entry.source, vulns });
    });
    packages.sort((a, b) => topSeverityRank(b.vulns) - topSeverityRank(a.vulns));

    return {
      packages,
      scanned: resolved.length,
      skipped,
      declared,
      truncated: Math.max(0, uniqueIds.length - MAX_DETAILS),
    };
  }

  async scanVulnerabilities() {
    if (!this.installedData || this.scanning) return;
    const ecosystemId = this.activeEcosystem.id;
    const deps = this.installedData.regular.concat(this.installedData.dev);
    if (deps.length === 0) {
      this.setInstalledStatus("Nothing to scan.");
      return;
    }

    this.scanning = true;
    try {
      const report = await this.runScan(ecosystemId, deps, (text) => this.setInstalledStatus(text));
      this.setInstalledStatus(
        report.packages.length
          ? `${report.packages.length} package(s) with known vulnerabilities.`
          : "No known vulnerabilities found."
      );
      this.showScanReport(report);
    } catch (err) {
      console.warn("[PackageManagerPro] scan failed:", err);
      this.setInstalledStatus("");
      notify("Vulnerability scan failed — check your network connection (OSV.dev).");
    } finally {
      this.scanning = false;
    }
  }

  showScanReport(report) {
    this.closeOverlay();
    const overlay = tag("div", { className: "pm-overlay" });
    const sheet = tag("div", { className: "pm-sheet scroll" });
    sheet.appendChild(tag("div", { className: "pm-sheet-title", textContent: "Vulnerability scan" }));

    const summary = [`Checked ${report.scanned} package(s)`];
    if (report.skipped) summary.push(`${report.skipped} skipped (no exact version known)`);
    sheet.appendChild(tag("div", { className: "pm-sheet-desc", textContent: summary.join(" · ") }));

    if (report.declared) {
      sheet.appendChild(
        tag("div", {
          className: "pm-notice",
          textContent: `${report.declared} package(s) are not installed yet, so their declared version was checked. Run Install all for exact results.`,
        })
      );
    }

    if (report.packages.length === 0) {
      sheet.appendChild(
        tag("p", { className: "pm-placeholder", textContent: "✓ No known vulnerabilities found." })
      );
    }

    report.packages.forEach((pkg) => {
      const box = tag("div", { className: "pm-vuln-pkg" });
      box.appendChild(
        tag("div", { className: "pm-result-name", textContent: `${pkg.name}  ${pkg.version}` })
      );
      pkg.vulns.forEach((vuln) => {
        const item = tag("div", { className: "pm-vuln-item" });
        const sev = vuln.severity || "UNKNOWN";
        item.appendChild(
          tag("span", { className: "pm-sev pm-sev-" + sev.toLowerCase(), textContent: sev })
        );
        item.appendChild(
          tag("span", { textContent: vuln.cve ? `${vuln.id} (${vuln.cve})` : vuln.id })
        );
        if (vuln.summary) {
          item.appendChild(tag("div", { className: "pm-result-desc", textContent: vuln.summary }));
        }
        if (vuln.fixed.length) {
          item.appendChild(
            tag("div", { className: "pm-result-meta", textContent: `Fixed in: ${vuln.fixed.join(", ")}` })
          );
        }
        box.appendChild(item);
      });
      sheet.appendChild(box);
    });

    if (report.truncated) {
      sheet.appendChild(
        tag("div", {
          className: "pm-notice",
          textContent: `${report.truncated} more advisories were found but not listed.`,
        })
      );
    }
    sheet.appendChild(
      tag("div", { className: "pm-notice", textContent: "Data: OSV.dev (open source vulnerability database)." })
    );

    const actions = tag("div", { className: "pm-sheet-actions" });
    actions.appendChild(
      tag("button", {
        className: "pm-btn pm-btn-primary",
        textContent: "Close",
        onclick: () => this.closeOverlay(),
      })
    );
    sheet.appendChild(actions);

    overlay.appendChild(sheet);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) this.closeOverlay();
    });
    this.currentOverlay = overlay;
    this.panel.appendChild(overlay);
  }

  async cmdScanVulnerabilities() {
    const ecosystem = await this.pickEcosystem();
    if (!ecosystem) return;

    const data = await this.loadDependencies(ecosystem.id);
    if (data.missing) {
      notify(`${data.fileName} not found.`);
      return;
    }
    const deps = data.regular.concat(data.dev);
    if (!deps.length) {
      notify("No dependencies to scan.");
      return;
    }

    let terminal = null;
    let term = null;
    try {
      terminal = acode.require("terminal");
      term = await terminal.createLocal({ name: "Package Manager Pro" });
    } catch (err) {
      term = null;
    }
    const write = (text) => {
      if (!term) return;
      try {
        terminal.write(term.id, text.replace(/\n/g, "\r\n"));
      } catch (err) {
        // terminal closed — ignore
      }
    };

    write(`Scanning ${deps.length} ${ecosystem.label} package(s) from ${data.fileName}...\n\n`);
    let report;
    try {
      report = await this.runScan(ecosystem.id, deps);
    } catch (err) {
      console.warn("[PackageManagerPro] scan failed:", err);
      write("Scan failed — check your network connection (OSV.dev).\n");
      notify("Vulnerability scan failed.");
      return;
    }

    const lines = [];
    report.packages.forEach((pkg) => {
      lines.push(`${pkg.name} ${pkg.version}`);
      pkg.vulns.forEach((vuln) => {
        const fixed = vuln.fixed.length ? `  (fixed in ${vuln.fixed.join(", ")})` : "";
        lines.push(`  [${vuln.severity || "UNKNOWN"}] ${vuln.id}${vuln.cve ? " / " + vuln.cve : ""} ${vuln.summary}${fixed}`);
      });
    });
    const summary = report.packages.length
      ? `${report.packages.length} package(s) with known vulnerabilities (checked ${report.scanned}, skipped ${report.skipped}).`
      : `No known vulnerabilities found (checked ${report.scanned}, skipped ${report.skipped}).`;

    lines.forEach((line) => write(line + "\n"));
    write(`\n${summary}\nData: OSV.dev\n`);

    if (!term) {
      const alertDialog = acode.require("alert");
      alertDialog("Vulnerability scan", (lines.join("\n") + "\n\n" + summary).slice(0, 1800));
    } else {
      notify(summary);
    }
  }

  // ==========================================================
  // PRO: Saved packages / Bundles
  // ==========================================================

  renderBundlesView() {
    const wrap = tag("div", { className: "pm-installed-wrap scroll" });
    const ecosystemId = this.activeEcosystem.id;
    const bundles = loadBundles();
    if (!this.expandedBundles) this.expandedBundles = {};

    const toolbar = tag("div", { className: "pm-toolbar" });
    toolbar.appendChild(
      tag("button", {
        className: "pm-btn pm-btn-primary",
        textContent: "New bundle from project",
        onclick: () => this.openBundleFromProject(),
      })
    );
    wrap.appendChild(toolbar);

    wrap.appendChild(
      tag("div", {
        className: "pm-notice",
        textContent:
          "A bundle is a saved list of packages. Install installs the ones for the current ecosystem. You can also add packages from the Search view (Save to bundle).",
      })
    );

    if (bundles.length === 0) {
      wrap.appendChild(
        tag("p", { className: "pm-placeholder", textContent: "No bundles yet." })
      );
    }

    bundles.forEach((bundle) => {
      const card = tag("div", { className: "pm-bundle-card" });
      const head = tag("div", { className: "pm-bundle-head" });

      const counts = {};
      bundle.items.forEach((item) => {
        counts[item.eco] = (counts[item.eco] || 0) + 1;
      });
      const countText = Object.keys(counts)
        .map((eco) => `${eco} ${counts[eco]}`)
        .join(" · ");

      const title = tag("div", {
        className: "pm-bundle-title",
        onclick: () => {
          this.expandedBundles[bundle.id] = !this.expandedBundles[bundle.id];
          this.renderState("tabs");
        },
      });
      title.appendChild(
        tag("div", {
          className: "pm-result-name",
          textContent: (this.expandedBundles[bundle.id] ? "▾ " : "▸ ") + bundle.name,
        })
      );
      title.appendChild(
        tag("div", { className: "pm-result-meta", textContent: countText || "Empty" })
      );
      head.appendChild(title);

      const matching = bundle.items.filter((item) => item.eco === ecosystemId);
      const actions = tag("div", { className: "pm-row-actions" });
      actions.appendChild(
        tag("button", {
          className: "pm-btn-small",
          textContent: `Install (${matching.length})`,
          onclick: () => this.installBundle(bundle),
        })
      );
      actions.appendChild(
        tag("button", {
          className: "pm-btn-danger",
          textContent: "Delete",
          onclick: async () => {
            try {
              const confirm = acode.require("confirm");
              if (!(await confirm("Delete bundle?", bundle.name))) return;
            } catch (err) {
              return;
            }
            saveBundles(loadBundles().filter((entry) => entry.id !== bundle.id));
            this.renderState("tabs");
          },
        })
      );
      head.appendChild(actions);
      card.appendChild(head);

      if (this.expandedBundles[bundle.id]) {
        const list = tag("div", { className: "pm-bundle-items" });
        if (bundle.items.length === 0) {
          list.appendChild(tag("div", { className: "pm-notice", textContent: "Empty bundle." }));
        }
        bundle.items.forEach((item) => {
          const row = tag("div", { className: "pm-bundle-item" });
          row.appendChild(
            tag("span", {
              textContent: `${item.eco}: ${item.name}${item.version ? " @ " + item.version : ""}`,
            })
          );
          row.appendChild(
            tag("button", {
              className: "pm-x-btn",
              textContent: "×",
              title: "Remove from bundle",
              onclick: () => {
                const all = loadBundles();
                const target = all.find((entry) => entry.id === bundle.id);
                if (target) {
                  target.items = target.items.filter(
                    (entry) => !(entry.eco === item.eco && entry.name === item.name)
                  );
                  saveBundles(all);
                }
                this.renderState("tabs");
              },
            })
          );
          list.appendChild(row);
        });
        card.appendChild(list);
      }

      wrap.appendChild(card);
    });

    this.content.appendChild(wrap);
  }

  installBundle(bundle) {
    const ecosystemId = this.activeEcosystem.id;
    const items = bundle.items.filter((item) => item.eco === ecosystemId);
    if (items.length === 0) {
      notify(`This bundle has no ${this.activeEcosystem.label} packages.`);
      return;
    }
    let command = null;
    try {
      command = buildBulkInstallCommand(ecosystemId, items, {
        dev: Boolean(this.getSetting("installAsDev")),
      });
    } catch (err) {
      console.warn("[PackageManagerPro] bundle command failed:", err);
    }
    if (!command) {
      notify("Nothing to install.");
      return;
    }
    this.openRunApproval(command, {
      onFinish: (success) => {
        if (success) this.renderState("tabs");
      },
    });
  }

  /**
   * Adds one package to an existing bundle (chosen from a dialog) or to a
   * brand-new bundle. Same eco+name entries are replaced, not duplicated.
   */
  async saveToBundleFlow(item) {
    try {
      const bundles = loadBundles();
      const select = acode.require("select");
      const options = bundles.map((bundle) => [bundle.id, bundle.name]);
      options.push(["__new__", "+ New bundle"]);
      const choice = await select("Save to bundle", options);
      if (!choice) return;

      let target = null;
      if (choice === "__new__") {
        if (bundles.length >= MAX_BUNDLES) {
          notify("Bundle limit reached.");
          return;
        }
        const prompt = acode.require("prompt");
        const name = await prompt("Bundle name", "", "text", { required: true });
        if (!name || !String(name).trim()) return;
        target = { id: newBundleId(), name: String(name).trim().slice(0, 60), items: [] };
        bundles.push(target);
      } else {
        target = bundles.find((bundle) => bundle.id === choice);
      }
      if (!target) return;

      target.items = target.items.filter((entry) => !(entry.eco === item.eco && entry.name === item.name));
      if (target.items.length >= MAX_BUNDLE_ITEMS) {
        notify("This bundle is full.");
        return;
      }
      target.items.push({ eco: item.eco, name: item.name, version: item.version || null });
      saveBundles(bundles);
      notify(`Saved to "${target.name}".`);
    } catch (err) {
      // dialog dismissed
    }
  }

  /**
   * Creates a bundle from the current project's dependency list.
   */
  async openBundleFromProject() {
    const ecosystemId = this.activeEcosystem.id;
    let data;
    try {
      data = await this.loadDependencies(ecosystemId);
    } catch (err) {
      notify("Could not read the project's dependency file.");
      return;
    }
    if (data.missing) {
      notify(`${data.fileName} not found.`);
      return;
    }
    const deps = data.regular.concat(data.dev);
    if (deps.length === 0) {
      notify("This project has no dependencies to save.");
      return;
    }

    this.closeOverlay();
    const overlay = tag("div", { className: "pm-overlay" });
    const sheet = tag("div", { className: "pm-sheet scroll" });
    sheet.appendChild(tag("div", { className: "pm-sheet-title", textContent: "New bundle from project" }));

    const nameInput = tag("input", {
      type: "text",
      className: "pm-name-input",
      placeholder: "Bundle name",
    });
    sheet.appendChild(nameInput);

    const checks = deps.map((dep) => {
      const row = tag("label", { className: "pm-pick-row" });
      const box = tag("input", { type: "checkbox", checked: true });
      row.appendChild(box);
      row.appendChild(tag("span", { textContent: `${dep.name}  ${dep.range || ""}` }));
      sheet.appendChild(row);
      return { dep, box };
    });
    sheet.appendChild(
      tag("div", {
        className: "pm-notice",
        textContent: "Packages are saved without a version, so Install always gets the latest.",
      })
    );

    const actions = tag("div", { className: "pm-sheet-actions" });
    actions.appendChild(
      tag("button", {
        className: "pm-btn pm-btn-secondary",
        textContent: "Cancel",
        onclick: () => this.closeOverlay(),
      })
    );
    actions.appendChild(
      tag("button", {
        className: "pm-btn pm-btn-primary",
        textContent: "Save bundle",
        onclick: () => {
          const name = nameInput.value.trim().slice(0, 60);
          if (!name) {
            notify("Enter a bundle name.");
            return;
          }
          const items = checks
            .filter((entry) => entry.box.checked && SAFE_NAME.test(entry.dep.name))
            .slice(0, MAX_BUNDLE_ITEMS)
            .map((entry) => ({ eco: ecosystemId, name: entry.dep.name, version: null }));
          if (items.length === 0) {
            notify("Select at least one package.");
            return;
          }
          const bundles = loadBundles();
          if (bundles.length >= MAX_BUNDLES) {
            notify("Bundle limit reached.");
            return;
          }
          bundles.push({ id: newBundleId(), name, items });
          saveBundles(bundles);
          this.closeOverlay();
          this.renderState("tabs");
        },
      })
    );
    sheet.appendChild(actions);

    overlay.appendChild(sheet);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) this.closeOverlay();
    });
    this.currentOverlay = overlay;
    this.panel.appendChild(overlay);
  }

  // ==========================================================
  // Command palette commands (acode.require("commands"))
  // Output goes to a visible terminal tab, and every command still
  // needs an explicit confirmation before it runs.
  // ==========================================================

  registerCommands() {
    const commands = acode.require("commands");
    if (!commands || typeof commands.addCommand !== "function") return;

    const definitions = [
      {
        name: "pmpro-install-package",
        description: "Package Manager Pro: Install a package",
        exec: () => this.cmdInstallPackage(),
      },
      {
        name: "pmpro-install-all",
        description: "Package Manager Pro: Install all dependencies",
        exec: () => this.cmdInstallAll(),
      },
      {
        name: "pmpro-check-updates",
        description: "Package Manager Pro: Check for updates",
        exec: () => this.cmdCheckUpdates(),
      },
      {
        name: "pmpro-scan-vulnerabilities",
        description: "Package Manager Pro: Scan for vulnerabilities",
        exec: () => this.cmdScanVulnerabilities(),
      },
    ];

    definitions.forEach((definition) => {
      commands.addCommand({
        name: definition.name,
        description: definition.description,
        exec: () => {
          Promise.resolve(definition.exec()).catch((err) => {
            console.error(`[PackageManager] ${definition.name} failed:`, err);
            notify("Package Manager Pro command failed.");
          });
        },
      });
      this.registeredCommands.push(definition.name);
    });
  }

  unregisterCommands() {
    try {
      const commands = acode.require("commands");
      if (commands && typeof commands.removeCommand === "function") {
        this.registeredCommands.forEach((name) => commands.removeCommand(name));
      }
    } catch (err) {
      console.warn("[PackageManagerPro] removing commands failed:", err);
    }
    this.registeredCommands = [];
  }

  async pickEcosystem() {
    if (!this.getProjectRoot()) {
      notify("Open a project folder first.");
      return null;
    }
    const found = await this.detectEcosystems();
    const choices = found.length ? found : ECOSYSTEMS;
    if (choices.length === 1) return choices[0];

    try {
      const select = acode.require("select");
      const picked = await select(
        "Choose an ecosystem",
        choices.map((ecosystem) => [ecosystem.id, ecosystem.label])
      );
      return choices.find((ecosystem) => ecosystem.id === picked) || null;
    } catch (err) {
      return null; // dialog dismissed
    }
  }

  /**
   * Confirms, then runs a command with its output written to a visible
   * terminal tab (terminal.createLocal + terminal.write). If a terminal
   * can't be opened, the result is shown in an alert instead.
   */
  async confirmAndRunInTerminal(command) {
    const confirm = acode.require("confirm");
    const approved = await confirm("Run this command?", command);
    if (!approved) return;

    let terminal = null;
    let term = null;
    try {
      terminal = acode.require("terminal");
      term = await terminal.createLocal({ name: "Package Manager Pro" });
    } catch (err) {
      term = null;
    }

    const write = (text) => {
      if (!term) return;
      try {
        terminal.write(term.id, text.replace(/\n/g, "\r\n"));
      } catch (err) {
        // terminal closed by the user — ignore further output
      }
    };

    write(`$ ${command}\n`);
    const handle = runCommandStreaming(command, this.getProjectRoot(), (line) => write(line + "\n"));
    const result = await handle.done;

    if (!handle.live && result.output) write(result.output + "\n");
    write(result.success ? "\n✔ Completed\n" : "\n✖ Failed\n");

    if (!term) {
      const alertDialog = acode.require("alert");
      const tail = (result.output || "").slice(-1500);
      alertDialog(result.success ? "Completed" : "Command failed", tail || "(no output)");
    } else {
      notify(result.success ? "Package Manager Pro: completed." : "Package Manager Pro: command failed.");
    }

    if (result.success && this.panel && this.activeEcosystem) this.renderState("tabs");
  }

  async cmdInstallPackage() {
    const ecosystem = await this.pickEcosystem();
    if (!ecosystem) return;

    const prompt = acode.require("prompt");
    const hints = {
      npm: "name or name@version",
      pip: "name or name==version",
      composer: "vendor/name or vendor/name:version",
    };
    const input = await prompt(`${ecosystem.label} package to install`, "", "text", {
      required: true,
      placeholder: hints[ecosystem.id],
    });
    if (!input) return;

    let name = String(input).trim();
    let version = null;
    if (ecosystem.id === "npm") {
      const at = name.lastIndexOf("@");
      if (at > 0) {
        version = name.slice(at + 1);
        name = name.slice(0, at);
      }
    } else if (ecosystem.id === "pip") {
      const parts = name.split("==");
      name = parts[0];
      version = parts[1] || null;
    } else {
      const parts = name.split(":");
      name = parts[0];
      version = parts[1] || null;
    }

    if (!SAFE_NAME.test(name) || (version && !SAFE_VERSION.test(version))) {
      notify("Invalid package name or version.");
      return;
    }

    const command = buildInstallCommand(ecosystem.id, name, version, {
      dev: Boolean(this.getSetting("installAsDev")),
    });
    await this.confirmAndRunInTerminal(command);
  }

  async cmdInstallAll() {
    const ecosystem = await this.pickEcosystem();
    if (!ecosystem) return;

    const data = await this.loadDependencies(ecosystem.id);
    if (data.missing) {
      notify(`${data.fileName} not found.`);
      return;
    }
    const command = buildInstallAllCommand(ecosystem.id, data.fileName, data.regular);
    if (!command) {
      notify("Nothing to install.");
      return;
    }
    await this.confirmAndRunInTerminal(command);
  }

  async cmdCheckUpdates() {
    const ecosystem = await this.pickEcosystem();
    if (!ecosystem) return;

    const data = await this.loadDependencies(ecosystem.id);
    if (data.missing) {
      notify(`${data.fileName} not found.`);
      return;
    }

    let terminal = null;
    let term = null;
    try {
      terminal = acode.require("terminal");
      term = await terminal.createLocal({ name: "Package Manager Pro" });
    } catch (err) {
      term = null;
    }
    const write = (text) => {
      if (!term) return;
      try {
        terminal.write(term.id, text.replace(/\n/g, "\r\n"));
      } catch (err) {
        // terminal closed — ignore
      }
    };

    const deps = data.regular.concat(data.dev);
    if (!deps.length) {
      notify("No dependencies to check.");
      return;
    }

    write(`Checking ${deps.length} ${ecosystem.label} package(s) from ${data.fileName}...\n\n`);
    const lines = [];
    const queue = deps.slice();
    const worker = async () => {
      while (queue.length) {
        const dep = queue.shift();
        let line;
        try {
          const latest = await fetchLatestVersion(ecosystem.id, dep.name);
          const state = getUpdateState(dep.range, latest);
          const mark = state === "outdated" ? "UPDATE" : state === "ok" ? "ok" : "info";
          line = `${mark.padEnd(6)} ${dep.name} ${dep.range || ""} -> latest ${latest}`;
        } catch (err) {
          line = `?      ${dep.name} (could not check)`;
        }
        lines.push(line);
        write(line + "\n");
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);

    const outdated = lines.filter((line) => line.startsWith("UPDATE")).length;
    const summary = outdated ? `${outdated} package(s) can be updated.` : "Everything looks up to date.";
    write(`\n${summary}\n`);

    if (!term) {
      const alertDialog = acode.require("alert");
      alertDialog("Update check", lines.join("\n").slice(0, 1800) + "\n\n" + summary);
    } else {
      notify(summary);
    }
  }

  /**
   * Called by Acode when the plugin is unloaded/uninstalled.
   */
  async destroy() {
    try {
      document.documentElement.removeAttribute("data-acode-pm-pro");
    } catch (err) {
      // ignore
    }
    this.unregisterCommands();
    if (this.sideBarApps) this.sideBarApps.remove(this.panelId);
    this.panel = null;
  }
}

if (window.acode) {
  const plugin = new PackageManagerPlugin();

  let settingsConfig;
  try {
    settingsConfig = buildSettingsConfig();
  } catch (err) {
    console.warn("[PackageManagerPro] settings page unavailable:", err);
    settingsConfig = undefined;
  }

  acode.setPluginInit(
    plugin.id,
    (baseUrl, $page, { cacheFileUrl, cacheFile }) => {
      try {
        if (!baseUrl.endsWith("/")) baseUrl += "/";
        plugin.baseUrl = baseUrl;
        plugin.init($page, cacheFile, cacheFileUrl).catch((err) => {
          console.error("[PackageManagerPro] init failed:", err);
        });
      } catch (err) {
        // Never let a plugin-init error propagate uncaught — a thrown
        // error here risks disrupting Acode's own plugin-loading loop.
        console.error("[PackageManagerPro] init threw synchronously:", err);
      }
    },
    settingsConfig
  );
  acode.setPluginUnmount(plugin.id, () => {
    try {
      plugin.destroy();
    } catch (err) {
      console.error("[PackageManagerPro] destroy failed:", err);
    }
  });
}

})();
