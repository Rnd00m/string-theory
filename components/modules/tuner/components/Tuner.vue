<template>
  <section class="instrument" aria-labelledby="tuner-title">
    <h1 id="tuner-title">Chromatic tuner</h1>
    <TunerDisplay :pitch="pitch" :status="status" :hint="hint" />
    <div class="controls">
      <div v-if="status === 'live'" class="input-monitor">
        <select v-if="devices.length" v-model="deviceId" aria-label="Microphone" @change="changeInput">
          <option v-for="(device, i) in devices" :key="device.deviceId" :value="device.deviceId">
            {{ device.label || 'Microphone ' + (i + 1) }}
          </option>
        </select>
        <div class="level" role="meter" aria-label="Microphone level" :aria-valuenow="level" aria-valuemin="0" aria-valuemax="100">
          <div :style="{ width: level + '%' }"></div>
        </div>
      </div>
      <button class="btn btn-primary action" @click="session ? stop() : start()">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <rect v-if="status === 'live'" x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>
          <path v-else-if="status === 'pending'" d="M5 5l14 14M19 5L5 19"/>
          <g v-else>
            <rect x="9" y="2" width="6" height="13" rx="3"/>
            <path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6"/>
          </g>
        </svg>
        {{ status === "live" ? "Stop tuner" : status === "pending" ? "Cancel" : status === "error" ? "Try again" : "Start tuner" }}
      </button>
      <div class="calibration" role="group" aria-label="Reference pitch">
        <button aria-label="Lower A4" :disabled="reference <= 430" @click="reference--">−</button>
        <span>A4 = {{ reference }} Hz</span>
        <button aria-label="Raise A4" :disabled="reference >= 450" @click="reference++">+</button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { createTracker, describePitch } from "../pitch";

const reference = ref(440);
const frequency = ref(0);
const pitch = computed(() => frequency.value ? describePitch(frequency.value, reference.value) : null);
const status = ref<"idle" | "pending" | "live" | "error">("idle");
const hint = ref("");
const level = ref(0);
const devices = shallowRef<MediaDeviceInfo[]>([]);
const deviceId = ref("");
let session: AudioContext | undefined;
let stream: MediaStream | undefined;
let timer: number | undefined;

function stop(message = "") {
  window.clearInterval(timer);
  stream?.getTracks().forEach(track => track.stop());
  stream = undefined;
  void session?.close();
  session = undefined;
  frequency.value = 0;
  level.value = 0;
  hint.value = message;
  status.value = message ? "error" : "idle";
}

function changeInput() {
  stop();
  start();
}

async function start() {
  status.value = "pending";
  let context: AudioContext | undefined;
  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      stop("Open the tuner on HTTPS or localhost to use your microphone.");
      return;
    }
    context = new AudioContext();
    session = context;
    await context.resume();
    if (session !== context) return;
    const input = await navigator.mediaDevices.getUserMedia({
      audio: {
        deviceId: deviceId.value ? { exact: deviceId.value } : undefined,
        echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1,
      },
    });
    if (session !== context) {
      input.getTracks().forEach(track => track.stop());
      return;
    }
    stream = input;
    const track = input.getAudioTracks()[0]!;
    track.addEventListener("ended", () => {
      if (session === context) {
        deviceId.value = "";
        stop("Microphone disconnected. Reconnect it and try again.");
      }
    });
    devices.value = [];
    navigator.mediaDevices.enumerateDevices().then(list => {
      if (session !== context) return;
      devices.value = list.filter(device => device.kind === "audioinput");
      const current = track.getSettings().deviceId;
      deviceId.value = devices.value.find(device => device.deviceId === current)?.deviceId
        ?? devices.value[0]?.deviceId ?? "";
    }).catch(() => { /* Keep recording if the browser hides the device list. */ });
    const tracker = createTracker(context.sampleRate);
    const analyser = context.createAnalyser();
    analyser.fftSize = tracker.samples.length;
    const highpass = context.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 24;
    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 1600;
    context.createMediaStreamSource(input).connect(highpass).connect(lowpass).connect(analyser);
    status.value = "live";
    let lastInput = performance.now();
    timer = window.setInterval(() => {
      analyser.getFloatTimeDomainData(tracker.samples);
      const now = performance.now();
      frequency.value = tracker.read(now);
      level.value = Math.max(0, Math.min(100, Math.round((tracker.decibels + 80) * 1.4)));
      if (tracker.decibels >= -68) lastInput = now;
      hint.value = track.muted || now - lastInput > 1800
        ? "Low signal. Check the input or move closer."
        : "";
    }, 40);
  } catch (error) {
    if (session !== context) return;
    deviceId.value = "";
    const name = error instanceof Error ? error.name : "";
    if (name === "NotAllowedError") stop("Allow microphone access in your browser and system settings.");
    else if (name === "NotFoundError" || name === "OverconstrainedError") stop("Microphone not found. Connect a microphone and try again.");
    else if (name === "NotReadableError") stop("Microphone unavailable. Close other audio apps and try again.");
    else stop("Could not start audio. Check your microphone and try again.");
  }
}

onUnmounted(() => stop());
</script>

<style scoped>
.instrument {
  width: min(94%, 36rem, max(19rem, 76svh));
  margin: 1rem auto;
  display: grid;
  justify-items: center;
  gap: clamp(14px, 3svh, 32px);
  text-align: center;
}
h1 {
  font-size: clamp(1.5rem, 4vw, 2rem);
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -.04em;
}
.controls {
  display: grid;
  justify-items: center;
  gap: 12px;
  width: min(100%, 16rem);
  min-width: 0;
}
.input-monitor { width: 100%; min-width: 0; }
.input-monitor select {
  width: 100%;
  padding: 6px 8px;
  background: oklch(var(--b1));
  font-size: .875rem;
  text-overflow: ellipsis;
}
.level { height: 5px; background: oklch(var(--p) / .14); border-radius: 6px; overflow: hidden; }
.level div { height: 100%; background: oklch(var(--p)); transition: width 80ms; }
.action {
  width: 100%;
  border-radius: 100px;
  font-size: 1rem;
  text-transform: none;
  gap: 10px;
}
.calibration {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: .9rem;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}
.calibration button {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  font-size: 1.3rem;
  color: oklch(var(--p));
}
.calibration button:hover { background: oklch(var(--p) / .09); }
.calibration button:disabled { opacity: .35; }
@media (orientation: landscape) and (max-height: 620px) {
  .instrument {
    width: min(94%, 56rem);
    grid-template-columns: minmax(0, 1fr) min(38%, 16rem);
    grid-template-rows: auto auto;
    align-items: center;
    gap: 14px;
    margin: 6px auto;
  }
  h1 { grid-column: 2; align-self: end; font-size: clamp(1.1rem, 3.6vw, 1.6rem); }
  .controls { grid-column: 2; align-self: start; gap: 6px; }
  .calibration { gap: 2px; }
}
</style>
