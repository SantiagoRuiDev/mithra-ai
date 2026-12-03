#!/usr/bin/env node
"use strict";
// Mithra — init, configuration, update, and validation CLI.
// No external dependencies (Node >= 18).

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const core = require("../lib/core");
const gen = require("../lib/generate");
const det = require("../lib/detect");
const { validateProject } = require("../lib/validate");
const skills = require("../lib/skills");
const { chooseModules, LOCKED } = require("../lib/interactive");

const VERSION = require("../package.json").version;

// ---------------------------------------------------------------------------
// Banner
// ---------------------------------------------------------------------------

function banner() {
  try {
    return fs.readFileSync(path.join(__dirname, "..", "assets", "banner.txt"), "utf8").trimEnd();
  } catch {
    return "";
  }
}

function printBanner() {
  const art = banner();
  const width = process.stdout.columns || 80;
  // only print when the terminal can hold the widest art line (no wrapping)
  const artWidth = Math.max(...art.split("\n").map((l) => l.length));
  if (art && width >= artWidth) out(art);
}

function printInitBanner() {
  try {
    const art = fs
      .readFileSync(path.join(__dirname, "..", "assets", "banner-init.txt"), "utf8")
      .trimEnd();
    const width = process.stdout.columns || 80;
    // the art only prints when the terminal can hold it (no wrapping); the
    // version line always prints
    const artWidth = Math.max(...art.split("\n").map((l) => l.length));
    if (art && width >= artWidth) out(art);
    out(`  Initialize Mithra AI Framework — v${VERSION}`);
    out("");
  } catch {
    /* missing banner: init continues without it */
  }
}

// ---------------------------------------------------------------------------
// Output utilities
// ---------------------------------------------------------------------------

const out = (...a) => process.stdout.write(a.join(" ") + "\n");
// `mithra ... | grep -q` closes the pipe early: ignore EPIPE
if (process.stdout && process.stdout.on) {
  process.stdout.on("error", (err) => {
    if (err && err.code === "EPIPE") process.exit(0);
    throw err;
  });
}
const warn = (...a) => process.stderr.write("⚠  " + a.join(" ") + "\n");
const die = (msg, code = 2) => {
  process.stderr.write("✗  " + msg + "\n");
  process.exit(code);
};

function findProjectRoot() {
  // Walk up until .mithra/ or package.json (a reasonable project root) is found.
  let dir = process.cwd();
  for (;;) {
    if (fs.existsSync(path.join(dir, ".mithra", "config.yaml"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return process.cwd();
    dir = parent;
  }
}

function parseFlags(argv) {
  const flags = {};
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) flags[key] = true;
      else {
        flags[key] = next;
        i++;
      }
    } else rest.push(a);
  }
  return { flags, rest };
}

// ---------------------------------------------------------------------------
// Regenerate agent artifacts (respects the lock)
// ---------------------------------------------------------------------------

function refreshAdapters(projectRoot, { force = false, extraHashes = {}, quiet = false } = {}) {
  const cfg = core.loadConfig(projectRoot);
  if (!cfg) return;
  const lock = core.readLock(projectRoot);
  const hashes = { ...(lock.files || {}), ...extraHashes };

  for (const item of gen.buildAdapters(projectRoot, cfg)) {
    const abs = path.join(projectRoot, item.rel);
    const content = item.content + "\n";
    const digest = crypto.createHash("sha256").update(content).digest("hex");
    if (fs.existsSync(abs)) {
      const target = core.sha256File(abs);
      const installed = hashes[item.rel];
      if (target === digest) {
        hashes[item.rel] = digest;
        continue;
      }
      if (installed && target !== installed && !force) {
        warn(`${item.rel}: hand-edited — regeneration skipped (use --force to overwrite).`);
        hashes[item.rel] = target;
        continue;
      }
    }
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content);
    hashes[item.rel] = digest;
    if (!quiet) out(`  → ${item.rel} generated`);
  }
  core.writeLock(projectRoot, hashes);
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

function moduleOptions(root, cfg) {
  const available = core.moduleIds(root);
  const options = [
    { id: LOCKED, summary: "always enabled", enabled: true },
  ];
  for (const id of available) {
    const file = path.join(core.mithraDir(root), "modules", `${id}.md`);
    const { meta } = fs.existsSync(file) ? core.parseFrontmatter(file) : { meta: {} };
    options.push({
      id,
      summary: meta.short || meta.summary || "",
      enabled: (cfg.modules || []).includes(id),
    });
  }
  return options;
}

async function pickModules(root, cfg) {
  const picked = await chooseModules(moduleOptions(root, cfg));
  if (!picked) return null;
  for (const s of picked) {
    const known = core.moduleIds(root).includes(s) || s === LOCKED;
    if (!known) warn(`unknown module in selection: ${s}`);
  }
  return picked.filter((s) => core.moduleIds(root).includes(s) || s === LOCKED);
}

async function cmdInit({ flags }) {
  printInitBanner();
  const root = process.cwd();
  const already = core.loadConfig(root) !== null;
  if (already && flags.force !== true) {
    die(".mithra/ already exists. Use `mithra update` to sync, or `init --force`.", 2);
  }

  const profile = ["minimal", "standard", "production"].includes(flags.profile)
    ? flags.profile
    : "standard";

  const sync = core.syncCanonical(root, { force: flags.force === true });
  for (const w of sync.warnings) warn(w);

  // Config: existing (merge) or new
  const existing = core.loadConfig(root);
  let cfg = existing ? core.mergeConfig(existing, profile) : core.defaultConfig(profile);
  if (flags.lang) cfg.language = String(flags.lang).trim();
  if (flags.agents) cfg.agents = String(flags.agents).split(",").map((s) => s.trim()).filter(Boolean);
  if (flags.modules) cfg.modules = String(flags.modules).split(",").map((s) => s.trim()).filter(Boolean);
  if (existing && (existing.validation || {}).commands && existing.validation.commands.length) {
    // keep what the user configured
  } else {
    cfg.validation = { commands: det.detectValidationCommands(root) };
  }

  // Interactive module selection (create-vue style): TTY and no flags only
  if (!flags.modules && !flags.yes && process.stdin.isTTY) {
    const picked = await pickModules(root, cfg);
    if (picked) {
      cfg.modules = picked;
      out(`selected modules: ${picked.join(", ")}`);
    }
  }
  core.saveConfig(root, cfg);

  // Framework predefined skills → only the enabled modules' skills
  // (+ already-installed ones, which stay up to date)
  const lock = core.readLock(root);
  lock.files = { ...(lock.files || {}), ...sync.hashes };
  core.writeLock(root, lock.files);
  syncSkillsIntoLock(root, cfg, { force: flags.force === true, quiet: true });

  refreshAdapters(root, { force: flags.force === true, quiet: true });

  const targets = skills.targetRoots(cfg);
  const installedSkills = skills
    .listSkills()
    .filter((n) => targets.some((t) => fs.existsSync(path.join(root, t, n, "SKILL.md")))).length;
  out(`Mithra initialized (profile: ${cfg.profile}).`);
  out(`  active modules: ${cfg.modules.join(", ")}`);
  out(`  installed skills: ${installedSkills}`);
  out(`  agent(s): ${cfg.agents.join(", ")}`);
  out(`  verify with \`mithra validate\` · adjust with \`mithra module pick\``);
}

function printSkillsSync(res) {
  const groups = new Map();
  for (const rel of res.updated) {
    const key = rel.split("/").slice(0, 3).join("/");
    groups.set(key, (groups.get(key) || 0) + 1);
  }
  const ordered = [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  for (const [dir, n] of ordered) out(`  + ${dir}${n > 1 ? ` (${n} archivos)` : ""}`);
}

// Sync skills for the enabled modules and merge their hashes into the lock.
// quiet: init shows no detail (only `update` and module changes do).
function syncSkillsIntoLock(root, cfg, { force = false, quiet = false } = {}) {
  const lock = core.readLock(root);
  const prev = lock.files || {};
  const res = skills.syncSkills(root, cfg, { force, prevHashes: prev });
  if (!quiet && res.updated.length) printSkillsSync(res);
  core.writeLock(root, { ...prev, ...res.hashes });
  return res.hashes;
}

function cmdUpdate({ flags }) {
  const root = findProjectRoot();
  if (core.loadConfig(root) === null) {
    die("There is no .mithra/ here. Run `mithra init` first.", 2);
  }
  const sync = core.syncCanonical(root, { force: flags.force === true });
  for (const u of sync.updated) out(`  + .mithra/${u} (updated)`);
  for (const s of sync.skipped) out(`  · .mithra/${s} (customized — preserved)`);
  for (const w of sync.warnings) warn(w);

  // merge new keys without overwriting user values
  const existing = core.loadConfig(root);
  const merged = core.mergeConfig(existing, existing.profile);
  const changed =
    JSON.stringify(merged) !== JSON.stringify(existing);
  if (changed) {
    core.saveConfig(root, merged);
    out("  + .mithra/config.yaml (new keys merged)");
  }

  const cfg = core.loadConfig(root);
  const lock = core.readLock(root);
  lock.files = { ...(lock.files || {}), ...sync.hashes };
  core.writeLock(root, lock.files);
  syncSkillsIntoLock(root, cfg, { force: flags.force === true });

  refreshAdapters(root, { force: flags.force === true });
  out("\nInstructions synced.");
}

function cmdProfile({ flags, rest }) {
  const root = findProjectRoot();
  const cfg = core.loadConfig(root) || die("There is no .mithra/ here.", 2);
  if (rest.length === 0) {
    out(`current profile: ${cfg.profile}`);
    return;
  }
  const name = rest[0];
  if (!core.DEFAULT_PROFILE_MODULES[name]) {
    die(`unknown profile: ${name} (minimal|standard|production)`, 2);
  }
  const def = core.defaultConfig(name);
  const prevProfile = cfg.profile;
  const had = (cfg.review || {}).level;
  cfg.profile = name;
  // if the review level was just the previous profile's default, adopt the
  // new profile's default; an explicit user choice is respected
  const levelWasDefault =
    had === undefined || had === core.defaultConfig(prevProfile).review.level;
  if (flags.review === "default" || (flags.review !== "keep" && levelWasDefault)) {
    cfg.review = { level: def.review.level };
  }
  if (flags.exact === true) {
    cfg.modules = def.modules.slice();
  } else {
    for (const id of def.modules) if (!cfg.modules.includes(id)) cfg.modules.push(id);
  }
  core.saveConfig(root, cfg);
  syncSkillsIntoLock(root, cfg);
  refreshAdapters(root);
  out(`profile: ${name} · modules: ${cfg.modules.join(", ")}`);
}

function cmdModuleList(root, cfg) {
  const available = core.moduleIds(root);
  out(`modules (${cfg.modules.join(", ") || "none"}):`);
  for (const id of available) {
    const mark = cfg.modules.includes(id) ? "✓" : " ";
    const file = path.join(core.mithraDir(root), "modules", `${id}.md`);
    const { meta } = fs.existsSync(file) ? core.parseFrontmatter(file) : { meta: {} };
    out(`  ${mark} ${id.padEnd(12)} ${meta.short || meta.summary || ""}`);
  }
}

function cmdModuleAction(root, cfg, rest) {
  let action = rest.length > 0 ? rest[0] : "list";
  if (action === "pick" && process.stdin.isTTY) {
    return pickModules(root, cfg).then((picked) => {
      if (!picked) return cmdModuleList(root, cfg);
      cfg.modules = picked;
      core.saveConfig(root, cfg);
      syncSkillsIntoLock(root, cfg);
      refreshAdapters(root);
      out(`modules: ${cfg.modules.join(", ")}`);
    });
  }
  if (action === "pick") action = "list";
  if (action === "list") return cmdModuleList(root, cfg);
  const ids = rest.slice(1);
  if (ids.length === 0) die("missing module IDs", 2);
  const available = new Set(core.moduleIds(root));
  for (const id of ids) {
    if (!available.has(id)) warn(`module "${id}" does not exist`);
  }
  if (action === "enable") {
    for (const id of ids) if (!cfg.modules.includes(id)) cfg.modules.push(id);
  } else if (action === "disable") {
    cfg.modules = cfg.modules.filter((id) => !ids.includes(id) && id !== "core");
    if (!cfg.modules.includes("core")) cfg.modules.unshift("core");
  } else {
    die(`unknown action: ${action} (enable|disable|list|pick)`, 2);
  }
  core.saveConfig(root, cfg);
  syncSkillsIntoLock(root, cfg);
  refreshAdapters(root);
  out(`modules: ${cfg.modules.join(", ")}`);
}

function cmdModule({ flags, rest }) {
  const root = findProjectRoot();
  const cfg = core.loadConfig(root) || die("There is no .mithra/ here.", 2);
  if (rest.length === 0 && process.stdin.isTTY) {
    return pickModules(root, cfg).then((picked) => {
      if (!picked) return cmdModuleList(root, cfg);
      cfg.modules = picked;
      core.saveConfig(root, cfg);
      refreshAdapters(root);
      out(`modules: ${cfg.modules.join(", ")}`);
    });
  }
  return cmdModuleAction(root, cfg, rest);
}

function cmdAgent({ rest }) {
  const root = findProjectRoot();
  const cfg = core.loadConfig(root) || die("There is no .mithra/ here.", 2);
  if (rest.length === 0 || rest[0] === "list") {
    out(`agents: ${cfg.agents.join(", ")}`);
    out(`supported: ${gen.SUPPORTED_AGENTS.join(", ")}`);
    return;
  }
  const action = rest[0];
  const ids = rest.slice(1).flatMap((s) => s.split(",")).filter(Boolean);
  if (ids.length === 0) die("missing agent IDs", 2);
  if (action === "add") {
    for (const id of ids) {
      if (!gen.knownAgent(id)) warn(`agent "${id}" not supported yet`);
      if (!cfg.agents.includes(id)) cfg.agents.push(id);
    }
  } else if (action === "remove") {
    cfg.agents = cfg.agents.filter((a) => !ids.includes(a));
  } else {
    die(`unknown action: ${action} (add|remove|list)`, 2);
  }
  core.saveConfig(root, cfg);
  if (action === "add") syncSkillsIntoLock(root, cfg);
  refreshAdapters(root);
  out(`agents: ${cfg.agents.join(", ")}`);
}

// ---------------------------------------------------------------------------
// remove/uninstall — removes ALL artifacts Mithra installed, preserving
// customized files (unless --force) and anything foreign to the project.
// ---------------------------------------------------------------------------

function cmdRemove({ flags }) {
  const root = findProjectRoot();
  const lock = core.readLock(root).files || {};
  const force = flags.force === true;
  if (Object.keys(lock).length === 0 && !fs.existsSync(core.mithraDir(root))) {
    out("No Mithra traces in this project.");
    return;
  }

  const removed = [];
  const kept = [];
  // CLI-generated artifacts: always removed (they have no canonical
  // counterpart; an uninstall wants Mithra gone entirely)
  const GENERATED = new Set(["AGENTS.md", "CLAUDE.md", path.join(".cursor", "rules", "mithra.mdc")]);

  const rm = (rel, note = "") => {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) return;
    fs.rmSync(abs);
    removed.push(rel + note);
  };

  const keptHashes = {};
  for (const rel of Object.keys(lock)) {
    // all new keys are project-relative; legacy locks of the
    // .mithra/ tree lacked a prefix (e.g. "modules/qa.md")
    const target =
      rel.startsWith(".") || GENERATED.has(rel) ? rel : path.join(".mithra", rel);
    const abs = path.join(root, target);
    if (!fs.existsSync(abs)) continue;
    if (GENERATED.has(target)) {
      rm(target);
      continue;
    }
    // canonical counterpart: skills from skills/, everything else from mithra/
    const canonical = target.startsWith(".opencode/skills/") || target.startsWith(".claude/skills/")
      ? path.join(skills.skillsSourceRoot(), target.split("/").slice(2).join("/"))
      : path.join(core.frameworkRoot(), target.replace(/^\.mithra\//, ""));
    if (fs.existsSync(canonical) && core.sha256File(abs) === core.sha256File(canonical)) {
      rm(target);
    } else if (force) {
      rm(target, " (--force)");
    } else {
      kept.push(`${target} (customized — preserved)`);
      keptHashes[target] = core.sha256File(abs);
    }
  }

  // config.yaml belongs to Mithra; removed along with .mithra/
  const mit = core.mithraDir(root);
  if (fs.existsSync(path.join(mit, "config.yaml"))) rm(".mithra/config.yaml");

  // the lock survives ONLY if files were preserved: it allows a later
  // `remove --force`; if nothing is left, it is deleted
  if (kept.length === 0) {
    if (fs.existsSync(core.lockPath(root))) rm(".mithra/lock.json");
  } else {
    core.writeLock(root, keptHashes);
  }

  // recursive pruning of now-empty directories (bottom-up)
  const pruneEmpty = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) pruneEmpty(path.join(dir, entry.name));
    }
    try {
      if (fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
    } catch {
      /* foreign content: preserved */
    }
  };
  for (const dir of [".opencode", ".claude", ".cursor", ".mithra"]) {
    pruneEmpty(path.join(root, dir));
  }

  for (const r of removed) out(`  − ${r}`);
  for (const k of kept) warn(k);
  out(
    removed.length === 0 && kept.length === 0
      ? "No Mithra traces in this project."
      : kept.length > 0
        ? `\nMithra uninstalled with ${kept.length} customized file(s) preserved. Use --force to remove them too.`
        : "\nMithra fully uninstalled.",
  );
}

function cmdSkills({ rest }) {  const root = findProjectRoot();
  const names = skills.listSkills();
  const cfg = core.loadConfig(root);
  const installed = new Set();
  if (cfg) {
    for (const target of skills.targetRoots(cfg)) {
      for (const name of names) {
        if (fs.existsSync(path.join(root, target, name, "SKILL.md"))) {
          installed.add(`${target}/${name}`);
        }
      }
    }
  }
  if (rest[0] && rest[0] !== "list") die(`unknown action: ${rest[0]}`, 2);
  out(`skills (${names.length}):`);
  for (const name of names) {
    const info = skills.skillInfo(name);
    const marks = [];
    if (cfg) {
      for (const target of skills.targetRoots(cfg)) {
        marks.push(installed.has(`${target}/${name}`) ? "✓" : "·");
      }
    }
    out(`  ${marks.join(" ")} ${name}`);
  }
  if (cfg) out(`\nlegend: each column = configured target (${skills.targetRoots(cfg).join(", ") || "none"})`);
}

function cmdValidate() {
  const root = findProjectRoot();
  const { errors, warnings, infos } = validateProject(root);
  for (const e of errors) out(`✗ ${e}`);
  for (const w of warnings) warn(w);
  for (const i of infos) out(`·  ${i}`);
  if (errors.length === 0 && warnings.length === 0) {
    const cfg = core.loadConfig(root);
    out(`✓ Configuration valid — profile ${cfg.profile}, ${cfg.modules.length} modules, agents ${cfg.agents.join(", ")}`);
  }
  process.exitCode = errors.length ? 1 : 0;
}

// ---------------------------------------------------------------------------
// Dispatch
// ---------------------------------------------------------------------------

const HELP = `mithra v${VERSION} — modular instructions for AI development agents

Usage:
  mithra init [--profile p] [--agents a,b] [--modules a,b] [--lang es] [--force]
  mithra update [--force]
  mithra profile <minimal|standard|production> [--exact] [--review default|keep]
  mithra module list | enable <id...> | disable <id...> | pick
  mithra agent  list | add <id...> | remove <id...>
  mithra skills list
  mithra validate
  mithra remove [--force]           # alias: uninstall — removes everything Mithra installed

  init with a TTY opens the interactive module selector (space toggles, enter confirms).
  Without a TTY (CI/scripts): the profile defaults apply, or pass --modules a,b and --yes.

  Supported agents: ${gen.SUPPORTED_AGENTS.join(", ")}
  Project source of truth: .mithra/ · Customizations are preserved on update.`;

const main = async () => {
  const argv = process.argv.slice(2);
  if (argv.length === 0) {
    // welcome screen: banner + help; --help shows only the help
    printBanner();
    out(HELP);
    return;
  }
  if (argv[0] === "--help" || argv[0] === "-h") {
    out(HELP);
    return;
  }
  const [cmd, ...rest] = argv;
  const { flags } = parseFlags(rest);
  switch (cmd) {
    case "init": return cmdInit({ flags });
    case "update": return cmdUpdate({ flags });
    case "profile": return cmdProfile({ flags, rest });
    case "module": return cmdModule({ flags, rest });
    case "agent": return cmdAgent({ rest });
    case "skills": return cmdSkills({ rest });
    case "remove": case "uninstall": return cmdRemove({ flags });
    case "validate": return cmdValidate();
    case "--version": case "version": out(`mithra v${VERSION}`); return;
    default: die(`unknown command: ${cmd}\n\n${HELP}`, 2);
  }
};

main().catch((err) => die(err.stack || err.message, 1));
