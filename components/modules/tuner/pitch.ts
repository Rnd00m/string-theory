import { PitchDetector } from "pitchy";

const names = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

export function describePitch(hz: number, reference: number) {
  const pitch = 69 + 12 * Math.log2(hz / reference);
  const midi = Math.round(pitch);
  return {
    name: names[midi % 12]!,
    octave: Math.floor(midi / 12) - 1,
    cents: Math.round(100 * (pitch - midi)),
    hz,
  };
}

// Keep at least four periods of a low B on a five-string bass.
export function createTracker(rate: number) {
  const size = 2 ** Math.ceil(Math.log2(rate * 4 / 30));
  const samples = new Float32Array(size);
  const detector = PitchDetector.forFloat32Array(size);
  detector.clarityThreshold = 0.96;

  const history: number[] = [];
  let previous = 0;
  let lastSignal = -Infinity;
  let decibels = -Infinity;

  function read(time: number) {
    let energy = 0;
    for (const sample of samples) energy += sample * sample;
    decibels = 10 * Math.log10(energy / samples.length);
    if (time - lastSignal > 300) {
      history.length = 0;
      previous = 0;
    }
    if (decibels < -68) return previous;
    const [hz, clarity] = detector.findPitch(samples, rate);
    if (clarity < 0.8 || !Number.isFinite(hz) || hz < 27 || hz > 1500) {
      return previous;
    }
    lastSignal = time;
    history.push(hz);
    if (history.length > 3) history.shift();
    if (history.length < 3) return previous;

    // Reject isolated octave jumps. Smooth small changes without sliding between strings.
    const median = [...history].sort((a, b) => a - b)[1]!;
    previous = Math.abs(median - previous) < median * 0.025
      ? previous + 0.4 * (median - previous)
      : median;
    return previous;
  }

  return { samples, read, get decibels() { return decibels; } };
}
