"use strict";
// Mithra — the framework's predefined skills.
//
// The canonical source lives in <repo>/skills/<name>/. The CLI installs them
// into the target project for every agent that supports them, preserving
// user customizations (same lock mechanism as .mithra/).

const fs = require("fs");
const path = require("path");
const core = require("./core");

// Where each agent's skills are installed (relative to the project root).
const SKILL_TARGETS = {
  opencode: ".opencode/skills",
  "claude-code": ".claude/skills",
};

function skillsSourceRoot() {
  return path.resolve(__dirname, "..", "skills");
}

function listSkills() {
  const root = skillsSourceRoot();
  const names = [];
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (
      entry.isDirectory() &&
      fs.existsSync(path.join(root, entry.name, "SKILL.md"))
    ) {
      names.push(entry.name);
    }
  }
  return names.sort();
}

// Community skill frontmatter uses rich YAML (>- multi-line) that the
// mini-parser does not cover; extract the description tolerating folding.
function extractDescription(text) {
  const lines = String(text).split(/\r?\n/);
  let start = lines.findIndex((l) => /^description:/.test(l));
  if (start === -1) return "";
  const first = lines[start].slice("description:".length).trim();
  if (first.startsWith(">") || first.startsWith("|")) {
    const parts = [];
    for (let i = start + 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      if (!/^\s/.test(lines[i])) break; // top-level key → end of description
      parts.push(lines[i].trim());
    }
    return parts.join(" ");
  }
  let outDesc = yamlScalar(first || '""');
  if (!outDesc) {
    for (let i = start + 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      if (!/^\s/.test(lines[i])) break;
      outDesc += " " + lines[i].trim();
    }
  }
  return outDesc;
}

function skillInfo(name) {
  const file = path.join(skillsSourceRoot(), name, "SKILL.md");
  const text = fs.readFileSync(file, "utf8");
  let description = "";
  try {
    const { meta } = core.parseFrontmatter(file);
    description = typeof meta.description === "string" ? meta.description : "";
  } catch {
    const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (m) description = extractDescription(m[1]);
  }
  return { name, description };
}

// Supported destinations per configured agents.
function targetRoots(cfg) {
  const roots = [];
  for (const agent of cfg.agents || []) {
    const rel = SKILL_TARGETS[agent];
    if (rel) roots.push(rel);
  }
  return roots;
}

// Skills referenced by the configuration's enabled modules.
function enabledSkillNames(projectRoot, cfg) {
  const set = new Set();
  for (const id of cfg.modules || []) {
    const file = path.join(core.mithraDir(projectRoot), "modules", `${id}.md`);
    if (!fs.existsSync(file)) continue;
    const { meta } = core.parseFrontmatter(file);
    for (const s of [meta.skills].flat().filter(Boolean).map(String)) set.add(s);
  }
  return set;
}

// Sync canonical skills into each target. Installs ONLY the skills of the
// enabled modules, plus already-installed ones (tracked), which stay up to
// date even if their module is later disabled (uninstalling is explicit:
// `mithra remove`). Lock hashes are project-root-relative paths.
function syncSkills(projectRoot, cfg, { force = false, prevHashes = {} } = {}) {
  const src = skillsSourceRoot();
  const updated = [];
  const skipped = [];
  const warnings = [];
  const hashes = {};

  const allowed = enabledSkillNames(projectRoot, cfg);
  for (const [key] of Object.entries(prevHashes)) {
    const m = key.match(/^(?:\.opencode|\.claude)\/skills\/([^/]+)\//);
    if (m) allowed.add(m[1]); // ya instalada: se sigue manteniendo
  }
  const names = listSkills().filter((n) => allowed.has(n));

  for (const targetRel of targetRoots(cfg)) {
    const dst = path.join(projectRoot, targetRel);
    const prev = {};
    for (const [key, hash] of Object.entries(prevHashes)) {
      if (key.startsWith(targetRel + "/")) prev[key.slice(targetRel.length + 1)] = hash;
    }
    for (const name of names) {
      // syncTree key space is skill-relative (e.g. "SKILL.md")
      const prevSkill = {};
      for (const [key, hash] of Object.entries(prev)) {
        if (key.startsWith(name + "/")) prevSkill[key.slice(name.length + 1)] = hash;
      }
      const res = core.syncTree(
        path.join(src, name),
        path.join(dst, name),
        { force, prevHashes: prevSkill },
      );
      updated.push(...res.updated.map((rel) => `${targetRel}/${name}/${rel}`));
      skipped.push(...res.skipped.map((rel) => `${targetRel}/${name}/${rel}`));
      warnings.push(...res.warnings.map((w) => `${targetRel}/${name}/${w}`));
      for (const [rel, hash] of Object.entries(res.hashes)) {
        hashes[`${targetRel}/${name}/${rel}`] = hash;
      }
    }
  }

  return { updated, skipped, warnings, hashes };
}

module.exports = { SKILL_TARGETS, listSkills, skillInfo, syncSkills, skillsSourceRoot, targetRoots, enabledSkillNames };
