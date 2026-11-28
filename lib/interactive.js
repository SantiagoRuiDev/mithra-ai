"use strict";
// Mithra — dependency-free interactive module selector (checkbox list).
// Arrows/j-k to move, space toggles, enter confirms, q/esc quits.
// Requires a TTY; otherwise the caller falls back to non-interactive defaults.
//
// Anti-wrap: every line is truncated to the real terminal width and each
// redraw clears with ESC[J (from cursor to end of screen), so no residual
// rows or stacked screens can ever accumulate.

const readline = require("readline");

const LOCKED = "core"; // always enabled

function chooseModules(options) {
  // options: [{ id, summary, enabled }]
  return new Promise((resolve) => {
    if (!options || options.length === 0) return resolve(null);
    if (!process.stdin.isTTY) return resolve(null);

    readline.emitKeypressEvents(process.stdin);
    process.stdin.setRawMode(true);
    process.stdin.resume();

    let cursor = 0;
    let drawnRows = 0; // physical rows written by the last render
    const state = options.map((o) => ({ ...o, checked: !!o.enabled }));

    const cols = () => process.stdout.columns || 80;

    const render = () => {
      const width = cols();
      const maxSummary = Math.max(8, width - 34);
      const header =
        "  Select modules — space: toggle · enter: confirm · q: keep as is";
      const lines = [header.slice(0, Math.max(0, width - 1))];
      state.forEach((opt, i) => {
        const arrow = i === cursor ? "❯" : " ";
        const box = opt.id === LOCKED ? "◉" : opt.checked ? "◉" : "○";
        const emphasis = i === cursor ? "\x1b[1m" : "\x1b[2m";
        const summary = (opt.summary || "").slice(0, maxSummary);
        lines.push(
          `${arrow}${box} ${emphasis}${opt.id.padEnd(14)}\x1b[0m${summary}`,
        );
      });

      let outTxt = "";
      if (drawnRows > 0) {
        // move up to the start of the previous frame and clear everything below
        outTxt += `\x1b[${drawnRows}A\r\x1b[J`;
      } else {
        outTxt += "\n";
      }
      outTxt += lines.map((l) => "\x1b[2K" + l + "\n").join("");
      process.stdout.write(outTxt);
      drawnRows = lines.length; // cursor ends `len` rows below the start
    };

    const cleanup = () => {
      try {
        process.stdin.setRawMode(false);
      } catch {
        /* stdin may not support it if already closed */
      }
      process.stdin.pause();
      process.stdin.removeAllListeners("keypress");
    };

    const finish = (value) => {
      cleanup();
      process.stdout.write("\n");
      resolve(value);
    };

    const onKeypress = (str, key) => {
      if (!key) return;
      if (key.ctrl && key.name === "c") return finish(null);
      switch (key.name) {
        case "up":
        case "k":
          cursor = (cursor - 1 + state.length) % state.length;
          break;
        case "down":
        case "j":
          cursor = (cursor + 1) % state.length;
          break;
        case "space":
          if (state[cursor].id !== LOCKED) state[cursor].checked = !state[cursor].checked;
          break;
        case "return":
        case "enter": {
          const picked = state
            .filter((s) => s.checked || s.id === LOCKED)
            .map((s) => s.id);
          if (!picked.includes(LOCKED)) picked.unshift(LOCKED);
          return finish(picked);
        }
        case "q":
        case "escape":
          return finish(null);
        default:
          return;
      }
      render();
    };

    process.stdin.on("keypress", onKeypress);
    render();
  });
}

module.exports = { chooseModules, LOCKED };
