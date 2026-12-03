<script setup>
// Typing terminal demo: types the init command, then reveals output lines.
// SSR / no-JS / reduced-motion render the final state directly.
const lines = [
  { cls: "t-cmd", text: "$ pnpm dlx mithra-ai init" },
  { cls: "t-dim", text: "  Initialize Mithra AI Framework — v0.3.1" },
  { cls: "t-dim", text: "" },
  { cls: "t-mute", text: "  detected stack: package.json (pnpm)" },
  { cls: "t-mute", text: "  validation: pnpm test · pnpm run lint · pnpm run typecheck" },
  { cls: "t-dim", text: "" },
  { cls: "t-mute", text: "  active modules: core, intake, git, odd, tdd, seo, ui, security" },
  { cls: "t-ok", text: "  installed skills: 14" },
  { cls: "t-mute", text: "  agent(s): opencode · verify with `mithra validate`" },
  { cls: "t-dim", text: "" },
  { cls: "t-dim", text: "  → AGENTS.md generated · customizations are preserved" },
];

const typed = ref("");
const revealed = ref(-1);
const done = ref(false);
let timer = null;

function finish() {
  done.value = true;
  typed.value = lines[0].text;
  revealed.value = lines.length - 1;
  if (timer) clearInterval(timer);
}

function start() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
  let i = 0;
  timer = setInterval(() => {
    i++;
    typed.value = lines[0].text.slice(0, i);
    if (i >= lines[0].text.length) {
      clearInterval(timer);
      let j = 0;
      timer = setInterval(() => {
        revealed.value = j;
        j++;
        if (j >= lines.length) {
          clearInterval(timer);
          done.value = true;
        }
      }, 150);
    }
  }, 55);
}

onMounted(() => {
  typed.value = ""; // begin from empty only after hydration
  revealed.value = -1;
  start();
});

onUnmounted(() => timer && clearInterval(timer));
</script>

<template>
  <div class="terminal">
    <div class="terminal-bar" aria-hidden="true">
      <i /><i /><i />
      <span>~/my-project — mithra</span>
    </div>
    <div class="terminal-body" role="img"
      aria-label="Terminal running mithra init: it detects the stack, lists the active modules and installed skills, and generates AGENTS.md preserving customizations.">
      <template v-for="(l, i) in lines" :key="i">
        <span
          v-if="i === 0"
          class="t-line"
          :class="l.cls"
        >{{ done ? l.text : typed }}<span v-if="!done && typed" class="cursor" /></span>
        <span v-else-if="i <= revealed" class="t-line" :class="l.cls">{{ l.text || " " }}</span>
        <span v-else-if="i === revealed + 1 && done === false && typed === lines[0].text" class="t-line"><span class="cursor" /></span>
      </template>
      <span v-if="done" class="cursor" />
    </div>
  </div>
</template>
