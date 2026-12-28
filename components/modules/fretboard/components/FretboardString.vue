<template>
  <div class="strings-wrapper">
    <div class="grid grid-flow-col auto-cols-[3.5rem] lg:auto-cols-[4.5rem]">
      <FretboardNoteComponent
        v-for="(fretboardNote, index) in props.stringNotes"
        :key="`string-${props.string}-fret-${index}`"
        :fret="index"
        :string="props.string"
        :fretboard-note="fretboardNote"
        :show-octave="props.showOctave"
        :sample-url="props.sampleUrl"
        :is-sound-active="props.isSoundActive"
        :is-note-selectable="props.isNoteSelectable"
        v-bind="$attrs"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FretboardNote } from "@/components/modules/fretboard/types/fretboard";
import FretboardNoteComponent from "./FretboardNote.vue";

interface Props {
  stringNotes: FretboardNote[];
  string: number;
  showOctave?: boolean;
  sampleUrl?: string;
  isNoteSelectable?: boolean;
  isSoundActive?: boolean;
}
const props = withDefaults(defineProps<Props>(), {
  isNoteSelectable: false,
  isSoundActive: false,
});
</script>

<style scoped lang="scss"></style>
