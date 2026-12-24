<template>
  <div class="site">
    <div class="wrap">
      <header class="site">
        <a class="brand" href="#">mithra</a>
        <nav class="main" aria-label="Main">
          <a href="#flow">flow</a>
          <a href="#cli">cli</a>
          <a href="https://github.com/SantiagoRuiDev/mithra-ai" target="_blank" rel="noreferrer">github</a>
        </nav>
      </header>
    </div>

    <main>
      <!-- hero -->
      <div class="wrap">
        <section class="hero">
          <h1>
            An agentic software factory<br />
            you install into a project,<br />
            from day 1.
          </h1>
          <div class="hero-links">
            <a class="primary" href="https://github.com/SantiagoRuiDev/mithra-ai#quickstart">get started</a>
            <a href="#flow">how it flows</a>
            <a href="#cli">the cli</a>
            <a href="https://github.com/SantiagoRuiDev/mithra-ai" target="_blank" rel="noreferrer">view on github</a>
          </div>
          <TerminalDemo />
        </section>

        <!-- flow -->
        <section id="flow" class="block">
          <h2 class="label" aria-hidden="true">how it flows</h2>
          <FlowDiagram />
        </section>

        <!-- what it solves -->
        <section class="block">
          <h2 class="label" aria-hidden="true">what it solves</h2>
          <div class="prose">
            <p>
              Mithra replaces two things that fail in real projects:
              <strong>hand-written agent files</strong> (<code>AGENTS.md</code>,
              <code>CLAUDE.md</code>) that drift and cannot be upgraded, and
              <strong>orchestration frameworks</strong> that add ceremony to every task.
            </p>
            <p>
              It is a layer of rules and context that lives inside the repository,
              installed by a CLI and loaded by the coding agents you already use.
              Process scales to risk: a rename executes directly; a payments
              integration gets a one-page spec, tests-first execution and
              independent review. Nothing in between is forced.
            </p>
          </div>
        </section>

        <!-- how it works -->
        <section class="block">
          <h2 class="label" aria-hidden="true">how it works</h2>
          <ol class="steps">
            <li>Install it once: <code>pnpm dlx mithra-ai init</code> detects the stack and lets you pick modules. It generates <code>AGENTS.md</code> from a versioned source of truth under <code>.mithra/</code>.</li>
            <li>Every task starts from the project's declared sources — which docs and MCP servers to consult, and which to ignore.</li>
            <li>The agent classifies the task: simple work runs directly; medium and complex work produce a one-page delta that waits for your approval before code.</li>
            <li>Work happens on the right branch (GitFlow by default) and the PR is babysat until green — never a direct commit to shared branches.</li>
            <li>Nothing external happens without your OK: commits, pushes, merges, tags and deploys always ask. After a deploy, the agent watches the signals and proposes — never executes — mitigations.</li>
          </ol>
        </section>

        <!-- modules -->
        <section class="block">
          <h2 class="label" aria-hidden="true">modules</h2>
          <dl class="grid">
            <div class="contents"><dt><code>intake</code></dt><dd>declared context sources, consulted first on every task</dd></div>
            <div class="contents"><dt><code>git</code></dt><dd>branch discipline from the first task — GitFlow by default</dd></div>
            <div class="contents"><dt><code>docs</code></dt><dd>README + /docs design: first screen, Mermaid diagrams, install guides</dd></div>
            <div class="contents"><dt><code>odd</code></dt><dd>one-page deltas when a decision must outlive the session</dd></div>
            <div class="contents"><dt><code>tdd</code></dt><dd>test-first where logic pays for it, root-cause debugging</dd></div>
            <div class="contents"><dt><code>seo</code></dt><dd>every page ships discoverable: meta, headings, schema</dd></div>
            <div class="contents"><dt><code>ui</code></dt><dd>UI verified in the running app; WCAG 2.2 AA accessibility</dd></div>
            <div class="contents"><dt><code>security</code></dt><dd>authorization per path, secrets, data leaving the system</dd></div>
            <div class="contents"><dt><code>devops</code></dt><dd>pipelines, migrations, deploy observation</dd></div>
            <div class="contents"><dt><code>marketing</code></dt><dd>landing copy, conversion, signup/onboarding, launches (opt-in)</dd></div>
            <div class="contents"><dt><code>core</code></dt><dd>principles, task classification, base workflow — always in context</dd></div>
          </dl>
        </section>

        <!-- profiles -->
        <section class="block">
          <h2 class="label" aria-hidden="true">profiles</h2>
          <dl class="grid">
            <div class="contents"><dt><code>minimal</code></dt><dd>maximum speed, zero ceremony</dd></div>
            <div class="contents"><dt><code>standard</code></dt><dd>default balance: specs and tests for non-trivial work</dd></div>
            <div class="contents"><dt><code>production</code></dt><dd>full rigor: independent review, every change</dd></div>
          </dl>
        </section>

        <!-- cli -->
        <section id="cli" class="block">
          <h2 class="label" aria-hidden="true">the cli</h2>
          <dl class="cli">
            <div><dt><code>mithra init</code></dt><dd>install into an existing project; detects the stack, opens the module selector</dd></div>
            <div><dt><code>mithra update</code></dt><dd>sync framework changes, preserving everything you hand-edited</dd></div>
            <div><dt><code>mithra profile &lt;name&gt;</code></dt><dd>minimal | standard | production — the profile only raises the minimum rigor</dd></div>
            <div><dt><code>mithra module enable &lt;id&gt;</code></dt><dd>enable modules; their skills install with them</dd></div>
            <div><dt><code>mithra agent add &lt;id&gt;</code></dt><dd>opencode, claude-code, codex, cursor</dd></div>
            <div><dt><code>mithra skills list</code></dt><dd>26 predefined skills, installed per enabled module</dd></div>
            <div><dt><code>mithra validate</code></dt><dd>validate config, module dependencies and installed skills</dd></div>
            <div><dt><code>mithra remove</code></dt><dd>uninstall everything Mithra installed, preserving your work</dd></div>
          </dl>
        </section>

        <!-- note -->
        <section class="block">
          <h2 class="label" aria-hidden="true">details</h2>
          <div class="prose">
            <p>
              Zero dependencies: a thin CLI over versioned content, smoke-tested end
              to end. Skills and subagents already in the project are respected, never
              overwritten. Hand-edited files are detected by hash and preserved on update.
            </p>
            <p>
              Judgment and external actions stay with the human; agents gather
              context, implement, validate and propose.
            </p>
          </div>
        </section>
      </div>
    </main>

    <div class="wrap">
      <footer class="site">
        <span>mithra — MIT license</span>
        <a href="https://github.com/SantiagoRuiDev/mithra-ai" target="_blank" rel="noreferrer">github.com/SantiagoRuiDev/mithra-ai</a>
      </footer>
    </div>
  </div>
</template>
