"use strict";
// Mithra — configuration, canonical sync, and lock utilities.
// No external dependencies: a small YAML subset, enough for config.yaml
// and module frontmatter.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// ---------------------------------------------------------------------------
// Path helpers
// ---------------------------------------------------------------------------

function frameworkRoot() {
  return path.resolve(__dirname, "..", "mithra");
}

function mithraDir(projectRoot) {
  return path.join(projectRoot, ".mithra");
}

function sha256(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function sha256File(file) {
  return sha256(fs.readFileSync(file));
}

function walk(dir, base) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const rel = path.relative(base, abs);
    if (entry.isDirectory()) out.push(...walk(abs, base));
    else out.push(rel);
  }
  return out.sort();
}

// ---------------------------------------------------------------------------
// YAML subset: scalars, inline lists [a, b], block lists (- x), 1-level maps.
// ---------------------------------------------------------------------------

function yamlScalar(raw) {
  let v = raw.trim();
  if (
    (v.startsWith('"') && v.endsWith('"')) ||
    (v.startsWith("'") && v.endsWith("'"))
  ) {
    v = v.slice(1, -1);
  }
  return v;
}

function parseInlineList(raw) {
  const inner = raw.trim().replace(/^\[/, "").replace(/\]$/, "").trim();
  if (!inner) return [];
  return inner.split(",").map((p) => yamlScalar(p)).filter(Boolean);
}

function parseYaml(text) {
  const root = {};
  const stack = [{ indent: -1, obj: root, parent: null, key: null }];
  let list = null;

  for (const rawLine of String(text).split(/\r?\n/)) {
    if (!rawLine.trim() || rawLine.trim().startsWith("#")) continue;
    const indent = rawLine.match(/^ */)[0].length;
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const top = stack[stack.length - 1];
    const t = rawLine.trim();

    if (t === "-" || t.startsWith("- ")) {
      if (list === null) {
        // `key:` empty followed immediately by list items:
        // convert the placeholder object into an array (only while still empty).
        const ph = stack[stack.length - 1];
        if (
          ph.parent &&
          ph.key &&
          ph.obj &&
          typeof ph.obj === "object" &&
          !Array.isArray(ph.obj) &&
          Object.keys(ph.obj).length === 0
        ) {
          list = [];
          ph.parent[ph.key] = list;
          ph.obj = list;
        } else {
          throw new Error(`YAML: list outside a key: "${t}"`);
        }
      }
      list.push(yamlScalar(t.slice(1)));
      continue;
    }

    const m = t.match(/^([^:]+):\s*(.*)$/);
    if (!m) throw new Error(`YAML: unrecognized line: "${rawLine}"`);
    const key = m[1].trim();
    const rest = m[2].trim();

    if (rest === "") {
      const child = {};
      top.obj[key] = child;
      stack.push({ indent, obj: child, parent: top.obj, key });
      list = null;
    } else if (rest.startsWith("[")) {
      top.obj[key] = parseInlineList(rest);
      list = top.obj[key];
    } else {
      top.obj[key] = yamlScalar(rest);
      list = null;
    }
  }
  return root;
}

function yamlNode(node, indent) {
  const KNOWN = ["version", "profile", "language", "agents", "modules", "review", "commits", "validation"];
  const keys = [
    ...KNOWN.filter((k) => k in node),
    ...Object.keys(node).filter((k) => !KNOWN.includes(k)),
  ];
  const pad = " ".repeat(indent);
  const out = [];
  for (const key of keys) {
    const val = node[key];
    if (val === null || val === undefined) {
      out.push(`${pad}${key}:`);
    } else if (Array.isArray(val)) {
      if (val.length === 0) out.push(`${pad}${key}: []`);
      else {
        out.push(`${pad}${key}:`);
        for (const item of val) out.push(`${pad}  - ${item}`);
      }
    } else if (typeof val === "object") {
      out.push(`${pad}${key}:`);
      out.push(...yamlNode(val, indent + 2));
    } else {
      out.push(`${pad}${key}: ${val}`);
    }
  }
  return out;
}

function serializeYaml(obj) {
  return "# Mithra — project configuration (local source of truth).\n" +
    "# Edit here; regenerate agent instructions with: mithra update\n" +
    yamlNode(obj, 0).join("\n") + "\n";
}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

// `git`, `intake`, and `docs` are in every profile: branch discipline, declared
// context sources, and a README that explains the repo are non-negotiable
// (their skills are always installed).
// `seo`, `ui`, and `security` are default in standard/production:
// discoverability, accessibility, and attack-surface awareness are part of
// the build for any web-facing project.
const DEFAULT_PROFILE_MODULES = {
  minimal: ["core", "intake", "git", "docs"],
  standard: ["core", "intake", "git", "docs", "odd", "tdd", "seo", "ui", "security"],
  production: ["core", "intake", "git", "docs", "odd", "tdd", "seo", "ui", "security", "devops"],
};

function reviewDefaultsForProfile(profile) {
  return profile === "production" ? "always" : "when-risky";
}

function defaultConfig(profile) {
  return {
    version: "1",
    profile,
    language: "en",
    agents: ["opencode"],
    modules: (DEFAULT_PROFILE_MODULES[profile] || DEFAULT_PROFILE_MODULES.standard).slice(),
    review: { level: reviewDefaultsForProfile(profile) },
    commits: { mode: "manual" },
    validation: { commands: [] },
  };
}

function configPath(projectRoot) {
  return path.join(mithraDir(projectRoot), "config.yaml");
}

function loadConfig(projectRoot) {
  const file = configPath(projectRoot);
  if (!fs.existsSync(file)) return null;
  try {
    const cfg = parseYaml(fs.readFileSync(file, "utf8"));
    if (!cfg.review || typeof cfg.review !== "object") cfg.review = {};
    if (cfg.language === undefined) cfg.language = "en";
    return cfg;
  } catch (err) {
    throw new Error(`.mithra/config.yaml is invalid: ${err.message}`);
  }
}

function mergeConfig(existing, profile) {
  const base = defaultConfig(profile || existing.profile || "standard");
  const cfg = { ...base, ...existing };
  cfg.review = { ...base.review, ...(existing.review || {}) };
  cfg.commits = { ...base.commits, ...(existing.commits || {}) };
  cfg.validation = { ...base.validation, ...(existing.validation || {}) };
  if (!Array.isArray(cfg.agents) || cfg.agents.length === 0) cfg.agents = base.agents;
  if (!Array.isArray(cfg.modules)) cfg.modules = base.modules;
  return normalizeConfig(cfg);
}

function normalizeConfig(cfg) {
  if (cfg.profile && cfg.review && cfg.review.level === "when-risky") {
    // review coherent with the profile default; explicit config is respected
  }
  return cfg;
}

function saveConfig(projectRoot, cfg) {
  fs.mkdirSync(mithraDir(projectRoot), { recursive: true });
  fs.writeFileSync(configPath(projectRoot), serializeYaml(cfg));
}

// ---------------------------------------------------------------------------
// Module frontmatter
// ---------------------------------------------------------------------------

function parseFrontmatter(file) {
  const text = fs.readFileSync(file, "utf8");
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const meta = m ? parseYaml(m[1]) : {};
  return { meta, body: text.slice(m ? m[0].length : 0) };
}

function moduleIds(projectRoot) {
  const dir = path.join(mithraDir(projectRoot), "modules");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
}

// ---------------------------------------------------------------------------
// Lock and canonical sync
// ---------------------------------------------------------------------------

function lockPath(projectRoot) {
  return path.join(mithraDir(projectRoot), "lock.json");
}

function readLock(projectRoot) {
  try {
    return JSON.parse(fs.readFileSync(lockPath(projectRoot), "utf8"));
  } catch {
    return { files: {} };
  }
}

function writeLock(projectRoot, hashes) {
  fs.writeFileSync(
    lockPath(projectRoot),
    JSON.stringify({ files: hashes }, null, 2) + "\n",
  );
}

// Diff + copy between a source tree and a destination tree, detecting
// user customizations via previous hashes.
// Returns {updated, skipped, warnings, hashes} but does NOT write the lock: the
// caller merges hashes from several trees and writes the lock once.
function syncTree(srcRoot, dstRoot, { force = false, prevHashes = {} } = {}) {
  const updated = [];
  const skipped = [];
  const warnings = [];
  const hashes = {};

  for (const rel of walk(srcRoot, srcRoot)) {
    const srcAbs = path.join(srcRoot, rel);
    const dstAbs = path.join(dstRoot, rel);
    const canonical = sha256File(srcAbs);
    const target = fs.existsSync(dstAbs) ? sha256File(dstAbs) : null;
    hashes[rel] = null;

    if (target === null) {
      fs.mkdirSync(path.dirname(dstAbs), { recursive: true });
      fs.copyFileSync(srcAbs, dstAbs);
      updated.push(rel);
      hashes[rel] = canonical;
      continue;
    }

    if (target === canonical) {
      hashes[rel] = canonical; // already up to date
      continue;
    }

    const installedHash = prevHashes[rel];
    if (installedHash && target !== installedHash) {
      // The user modified the file after the last install.
      if (force) {
        fs.copyFileSync(srcAbs, dstAbs);
        updated.push(`${rel} (overwritten with --force)`);
        hashes[rel] = canonical;
      } else {
        skipped.push(rel);
        warnings.push(
          `${rel}: customized — kept (use --force to overwrite)`,
        );
        hashes[rel] = target; // their version becomes the new nominal point
      }
      continue;
    }

    // The file matches a previous Mithra version → refresh.
    fs.copyFileSync(srcAbs, dstAbs);
    updated.push(rel);
    hashes[rel] = canonical;
  }

  return { updated, skipped, warnings, hashes };
}

// Copy the framework canonical files into .mithra/ preserving user
// customizations (detected via the lock hash).
// Lock keys are ALWAYS relative to the project root.
function syncCanonical(projectRoot, { force = false } = {}) {
  const src = frameworkRoot();
  const dst = mithraDir(projectRoot);
  fs.mkdirSync(dst, { recursive: true });
  const lock = readLock(projectRoot).files || {};
  // legacy locks stored .mithra-relative keys (e.g. "modules/qa.md"):
  // translated into the project-relative space
  const prev = {};
  for (const [key, hash] of Object.entries(lock)) {
    prev[key.startsWith(".mithra/") ? key.slice(".mithra/".length) : key] = hash;
  }
  const { updated, skipped, warnings, hashes } = syncTree(src, dst, {
    force,
    prevHashes: prev,
  });
  const prefixed = {};
  for (const [rel, hash] of Object.entries(hashes)) prefixed[`.mithra/${rel}`] = hash;
  return { updated, skipped, warnings, hashes: prefixed };
}

// Canonical framework file list (for help/validation).
function canonicalFiles() {
  return walk(frameworkRoot(), frameworkRoot());
}

module.exports = {
  frameworkRoot,
  mithraDir,
  configPath,
  loadConfig,
  saveConfig,
  defaultConfig,
  mergeConfig,
  parseYaml,
  serializeYaml,
  sha256File,
  parseFrontmatter,
  moduleIds,
  lockPath,
  readLock,
  writeLock,
  syncCanonical,
  canonicalFiles,
  syncTree,
  DEFAULT_PROFILE_MODULES,
};
