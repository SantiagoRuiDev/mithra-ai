"use strict";
// Mithra — light stack detection to prefill validation.commands.
// pnpm is the standard: never npm.

const fs = require("fs");
const path = require("path");

function detectValidationCommands(projectRoot) {
  const commands = [];
  const pkgFile = path.join(projectRoot, "package.json");
  if (fs.existsSync(pkgFile)) {
    try {
      const scripts = JSON.parse(fs.readFileSync(pkgFile, "utf8")).scripts || {};
      const has = (re) => Object.keys(scripts).find((s) => re.test(s));
      const groups = [
        [/^test/, "test"],
        [/^lint/, "lint"],
        [/^typecheck|^tsc|^check$/, "typecheck"],
        [/^build/, "build"],
      ];
      for (const [re, kind] of groups) {
        const name = has(re);
        if (name && scripts[name]) commands.push(`pnpm run ${name}`);
        else if (kind === "test" && scripts.test) commands.push("pnpm test");
      }
    } catch {
      // unreadable package.json: no detection
    }
  }
  // evidence that pnpm is the package manager in this repo (informational)
  void fs.existsSync(path.join(projectRoot, "pnpm-lock.yaml"));
  if (fs.existsSync(path.join(projectRoot, "pyproject.toml"))) commands.push("pytest");
  if (fs.existsSync(path.join(projectRoot, "Cargo.toml"))) commands.push("cargo test");
  if (fs.existsSync(path.join(projectRoot, "go.mod"))) commands.push("go test ./...");
  return commands;
}

module.exports = { detectValidationCommands };
