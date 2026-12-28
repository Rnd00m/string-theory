<template>
  <div class="meter" :class="{ tuned }">
    <svg viewBox="0 0 540 286" aria-hidden="true">
      <g transform="translate(270 260)" text-anchor="middle">
        <path :d="arc" class="track" />
        <path :d="arc" class="target" pathLength="100" stroke-dasharray="6 100" stroke-dashoffset="-47" />
        <g v-for="i in 51" :key="i" :transform="`rotate(${(i - 26) * 2.72})`">
          <path :d="i % 5 === 1 ? 'M0 -200v22' : 'M0 -200v10'"
            :opacity="i % 5 === 1 ? .7 : .29" stroke="currentColor" stroke-width="3" />
        </g>
        <g v-for="n in [-50, -30, -10, 0, 10, 30, 50]" :key="n" :transform="`rotate(${n * 1.36})`">
          <text y="-237" :transform="`rotate(${-n * 1.36} 0 -242)`">{{ signed(n) }}</text>
        </g>
        <g class="needle" :style="{ transform: 'rotate(' + ((pitch?.cents ?? 0) * 1.36) + 'deg)' }">
          <path d="M0 -227 Q2 -227 6 -154 H-6 Q-2 -227 0 -227"/>
          <circle cy="-154" r="9" />
          <circle cy="-154" r="3.5" fill="var(--surface)" />
        </g>
        <text x="-208" y="-25" class="accidental">♭</text>
        <text x="208" y="-25" class="accidental">♯</text>
      </g>
    </svg>
    <div class="reading" :aria-label="pitch ? pitch.name + pitch.octave : 'No note'">
      <template v-if="pitch">{{ pitch.name }}<sub>{{ pitch.octave }}</sub></template>
      <span v-else class="empty">—</span>
    </div>
    <div v-if="pitch" class="values">{{ pitch.hz.toFixed(1) }} Hz <span>·</span> {{ signed(pitch.cents) }} cents</div>
    <div class="feedback" role="status">{{ message }}</div>
  </div>
</template>

<script setup lang="ts">
import type { describePitch } from "../pitch";

const x = 215 * Math.sin(68 * Math.PI / 180);
const y = -215 * Math.cos(68 * Math.PI / 180);
const arc = `M${-x} ${y} A215 215 0 0 1 ${x} ${y}`;

const props = defineProps<{
  pitch: ReturnType<typeof describePitch> | null;
  status: "idle" | "pending" | "live" | "error";
  hint: string;
}>();

const signed = (n: number) => n > 0 ? "+" + n : String(n);
const tuned = computed(() => props.pitch && Math.abs(props.pitch.cents) <= 3);
const message = computed(() => {
  if (!props.pitch) return {
    idle: "Start the tuner, then play one string.",
    pending: "Allow microphone access to continue.",
    live: props.hint || "Listening… Play one string.",
    error: props.hint,
  }[props.status];
  if (tuned.value) return "✓ In tune";
  return props.pitch.cents < 0 ? "↑ Too low · Tune up" : "↓ Too high · Tune down";
});
</script>

<style scoped>
.meter {
  --surface: oklch(var(--b1));
  --accent: oklch(var(--p));
  --green: #0a9965;
  position: relative;
  width: 100%;
  container-type: inline-size;
  font-variant-numeric: tabular-nums;
}
:global([data-theme="dark"]) .meter { --green: #44db9d; }
.tuned { --accent: var(--green); }
svg { width: 100%; display: block; fill: currentColor; stroke-linecap: round; }
.track, .target { fill: none; stroke-width: 9px; }
.track { stroke: oklch(var(--p) / .16); }
.target { stroke: var(--green); }
text { font-size: 20px; font-weight: 550; }
.accidental { font-size: 36px; opacity: .6; }
.needle { fill: var(--accent); }
@media (prefers-reduced-motion: no-preference) {
  .needle { transition: transform 90ms linear; }
}
.reading {
  position: absolute;
  top: 24cqw;
  width: 100%;
  font-size: 21cqw;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -.055em;
}
sub { font-size: .42em; bottom: 0; margin-left: .06em; }
.empty { opacity: .26; font-weight: 400; }
.values {
  margin-top: -3cqw;
  font-size: clamp(14px, 4.1cqw, 20px);
}
.values span { padding: 0 .4em; opacity: .5; }
.feedback {
  margin-top: .6rem;
  font-size: clamp(.9rem, 4cqw, 1.125rem);
  font-weight: 550;
  color: var(--accent);
}
@media (orientation: landscape) and (max-height: 620px) {
  .meter { grid-area: 1 / 1 / 3 / 2; width: min(100%, calc(175svh - 240px)); }
}
</style>
