<template>
  <div class="tuner-interface">
    <TunerDisplay
        :note="foundNote"
    />

    <div class="flex justify-center text-base-content font-bold text-7xl sm:text-8xl mt-0 sm:mt-2">{{ foundNote?.name || '-' }}<span class="ml-1 text-3xl sm:text-4xl">{{ foundNote?.octave }}</span></div>
  </div>
</template>

<script setup lang="ts">
import type {Note} from '@chordbook/tuner'
import {createTuner} from '@chordbook/tuner'
import TunerDisplay from "~/components/modules/tuner/components/TunerDisplay.vue";

const emit = defineEmits(["unavailable"]);
let resetTimer: ReturnType<typeof setTimeout>;

/**
 * This interval is used to reset the found note after a certain amount of time.
 */
function updateOrResetInterval() {
  clearTimeout(resetTimer);
  resetTimer = setTimeout(() => {
    foundNote.value = null;
  }, 2500);
}

const tuner = createTuner({
  // The callback to call when a note is detected.
  onNote: note => {
    foundNote.value = note;
    updateOrResetInterval();
  },

  // Here are some other settings you can fiddle with and their default values.
  // (let us know if you find values that work better).

  // The number of milliseconds between each pitch detection.
  updateInterval: 25,

  // The frequency of middle A. Defaults to 440Hz.
  a4: 440,

  // The minimum clarity threshold. Anything below this will be ignored
  clarityThreshold: 0.9,

  // The minimum volume threshold. -1000 means 1/1000th the volume of the loudest sound.
  minVolumeDecibels: -1000,

  // The minimum and maximum frequencies to detect. To reduce noise, everything else is
  // filtered out using a lowpass and highpass filter.
  minFrequency: 27.5, // A0, Lowest note on a piano
  maxFrequency: 4186.01, // C8, Highest note on a piano

  // The sample rate to use for the audio context.
  // https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/sampleRate
  sampleRate: 44100,

  // The size of buffer to use for frequency analysis, which maps to the `fftSize`:
  // https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode/fftSize
  bufferSize: 8192,

  // https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode/smoothingTimeConstant
  smoothingTimeConstant: 0.8
})

const foundNote = ref<Note | null>(null);
let disposed = false;
let started = false;

onMounted(async () => {
  try {
    await tuner.context.resume();
    if (disposed) return;
    await tuner.start();
    started = true;
    // Permission may have been granted after navigating away.
    if (disposed) await tuner.stop();
  } catch {
    if (!disposed) emit("unavailable");
  }
});

onUnmounted(async () => {
  disposed = true;
  clearTimeout(resetTimer);
  if (started) await tuner.stop();
  await tuner.context.close();
});
</script>

<style scoped lang="scss">

</style>
