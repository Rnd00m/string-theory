<template>
  <div id="tuner" class="tuner w-full px-3 md:px-0 md:w-4/5">
    <Tuner v-if="active" @unavailable="onUnavailable" />
    <div v-else class="flex flex-col items-center gap-4">
      <p v-if="unavailable" role="alert">
        Check that your microphone is connected and allow microphone access.
      </p>
      <button class="btn btn-primary" @click="active = true">
        {{ unavailable ? "Try again" : "Start tuner" }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const active = ref(false);
const unavailable = ref(false);

function onUnavailable() {
  active.value = false;
  unavailable.value = true;
}

definePageMeta({
  title: 'Tuner'
})

useSEODescription("Your essential tool for precise tuning on the go. Keep your instrument in perfect pitch with ease.");
</script>

<style scoped lang="scss">
</style>
