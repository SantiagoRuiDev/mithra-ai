"use strict";
// Mithra — project configuration validation.

const fs = require("fs");
const path = require("path");
const core = require("./core");
const gen = require("./generate");
const skills = require("./skills");

function validateProject(projectRoot) {
  const errors = [];
  const warnings = [];
  const infos = [];
  const mit = core.mithraDir(projectRoot);

  const configRaw = core.configPath(projectRoot);
  if (!fs.existsSync(configRaw)) {
    errors.push("There is no .mithra/config.yaml — run `mithra init`.");
    return { errors, warnings, infos };
  }

  let cfg;
  try {
    cfg = core.loadConfig(projectRoot);
  } catch (err) {
    errors.push(err.message);
    return { errors, warnings, infos };
  }

  // Profile
  if (!["minimal", "standard", "production"].includes(String(cfg.profile))) {
    errors.push(`profile "${cfg.profile}" is not recognized (minimal|standard|production).`);
  }

  // Agents
  for (const agent of cfg.agents || []) {
    if (!gen.knownAgent(agent)) {
      warnings.push(`agents: "${agent}" has no adapter implemented (supported: ${gen.SUPPORTED_AGENTS.join(", ")}).`);
    }
  }
  if (!cfg.agents || cfg.agents.length === 0) {
    warnings.push("agents is empty: no instruction files will be generated.");
  }

  // Modules
  const available = new Set(core.moduleIds(projectRoot));
  for (const id of cfg.modules || []) {
    if (!available.has(id) && id !== "core") {
      errors.push(`module "${id}" does not exist in .mithra/modules/ (run \`mithra update\`).`);
    }
  }

  // Dependencies between modules
  for (const id of cfg.modules || []) {
    const file = path.join(mit, "modules", `${id}.md`);
    if (!fs.existsSync(file)) continue;
    const { meta } = core.parseFrontmatter(file);
    for (const dep of (meta.depends_on || []).flatMap((d) => String(d).split(/[, ]+/)).filter(Boolean)) {
      if (!(cfg.modules || []).includes(dep) && dep !== "core") {
        errors.push(`module "${id}" requires "${dep}", which is not enabled.`);
      }
    }
  }

  // Skills referenced by enabled modules
  const targets = skills.targetRoots(cfg);
  for (const id of cfg.modules || []) {
    const file = path.join(mit, "modules", `${id}.md`);
    if (!fs.existsSync(file) || id === "core") continue;
    const { meta } = core.parseFrontmatter(file);
    for (const skill of [meta.skills].flat().filter(Boolean).map(String)) {
      for (const target of targets) {
        if (!fs.existsSync(path.join(projectRoot, target, skill, "SKILL.md"))) {
          errors.push(`module "${id}" references skill "${skill}" which is not installed in ${target} — run \`mithra update\`.`);
        }
      }
    }
  }

  // Core files
  for (const rel of ["core/PRINCIPLES.md", "core/CLASSIFICATION.md", "core/WORKFLOW.md", "roles/README.md"]) {
    if (!fs.existsSync(path.join(mit, ...rel.split("/")))) {
      errors.push(`missing .mithra/${rel} — run \`mithra update\`.`);
    }
  }

  // Generated artifacts
  const expected = gen.buildAdapters(projectRoot, cfg).map((o) => o.rel);
  for (const rel of expected) {
    if (!fs.existsSync(path.join(projectRoot, rel))) {
      infos.push(`missing ${rel} — run \`mithra update\` to generate it.`);
    }
  }

  // Profile ↔ modules coherence vs. defaults
  const def = core.defaultConfig(String(cfg.profile)) || core.defaultConfig("standard");
  const extras = (cfg.modules || []).filter((id) => !(def.modules || []).includes(id));
  if (extras.length === 0 && def.modules.some((m) => !(cfg.modules || []).includes(m))) {
    infos.push(`modules has fewer than the ones suggested by profile "${cfg.profile}".`);
  }

  // lock
  if (!fs.existsSync(core.lockPath(projectRoot))) {
    warnings.push("missing .mithra/lock.json — `mithra update` will not detect customizations.");
  }

  return { errors, warnings, infos };
}

module.exports = { validateProject };
