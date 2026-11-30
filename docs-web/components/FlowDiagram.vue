<template>
  <figure class="flow">
    <svg viewBox="0 0 720 240" role="img" class="flow-svg"
      aria-label="You define the outcome. Mithra classifies the task: simple tasks go straight to the agent, which implements, validates and ships. Medium or complex tasks produce a one-page spec that waits for your approval before tests-first execution and shipping.">
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" class="f-mute-fill" />
        </marker>
      </defs>

      <!-- you: defines the outcome -->
      <rect x="1" y="30" width="150" height="52" class="f-box" />
      <text x="15" y="52" class="f-t">you</text>
      <text x="15" y="69" class="f-s">define the outcome</text>

      <!-- mithra: key box -->
      <rect x="191" y="30" width="150" height="52" class="f-box f-box-key" />
      <text x="205" y="52" class="f-t">mithra</text>
      <text x="205" y="69" class="f-s">classifies + intake</text>

      <!-- agent -->
      <rect x="431" y="30" width="150" height="52" class="f-box" />
      <text x="445" y="52" class="f-t">agent</text>
      <text x="445" y="69" class="f-s">implements + validates</text>

      <!-- shipped -->
      <rect x="599" y="150" width="120" height="52" class="f-box" />
      <text x="613" y="172" class="f-t">shipped</text>
      <text x="613" y="189" class="f-s">PR · CI · deploy</text>

      <!-- dashed human gate -->
      <rect x="319" y="150" width="150" height="52" class="f-box f-box-warn" />
      <text x="333" y="172" class="f-t">you</text>
      <text x="333" y="189" class="f-s">approve · authorize</text>

      <!-- you -> mithra -->
      <path d="M151 56 H189" class="f-line" marker-end="url(#arr)" />

      <!-- mithra -> agent : simple -->
      <path d="M341 46 H429" class="f-line" marker-end="url(#arr)" />
      <text x="385" y="38" text-anchor="middle" class="f-lbl">simple</text>

      <!-- mithra -> human gate : medium or complex -->
      <path d="M266 82 V166 H317" class="f-line" marker-end="url(#arr)" />
      <text x="274" y="130" class="f-lbl">medium or complex:</text>
      <text x="274" y="145" class="f-lbl">one-page spec</text>

      <!-- human gate -> shipped -->
      <path d="M469 176 H597" class="f-line" marker-end="url(#arr)" />
      <text x="533" y="168" text-anchor="middle" class="f-lbl">approved</text>

      <!-- agent -> shipped (validated work also ships after authorization) -->
      <path d="M581 56 L640 56 L640 148" class="f-line" marker-end="url(#arr)" />
      <text x="648" y="105" class="f-lbl">your OK</text>
    </svg>
  </figure>
</template>
