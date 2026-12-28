import { getSampler } from "@/utils/helpers/utils";

const fretboardParameterStore = useFretboardParametersStore();

async function playNotes(notes: Note[]): Promise<void> {
  const sampler = await getSampler(fretboardParameterStore.selectedSoundSample.url);
  const now = sampler.now();
  let increment = 0;

  notes.forEach((note) => {
    sampler.triggerAttackRelease(note, 1, now + increment);

    increment += 0.5;
  });
}

export { playNotes };
