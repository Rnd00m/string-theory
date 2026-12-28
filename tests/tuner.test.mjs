import assert from "node:assert/strict";
import test from "node:test";
import { createTracker, describePitch } from "../components/modules/tuner/pitch.ts";

function fill(samples, rate, hz, amplitude = 0.1) {
  for (let i = 0; i < samples.length; i++) {
    const phase = 2 * Math.PI * hz * i / rate;
    samples[i] = amplitude * (Math.sin(phase) + 1.8 * Math.sin(2 * phase) + 0.3 * Math.sin(3 * phase));
  }
}

for (const rate of [44100, 48000, 96000]) {
  test(`Guitar and bass with strong harmonics at ${rate} Hz`, () => {
    const tracker = createTracker(rate);
    let time = 0;
    for (const hz of [30.868, 41.203, 55, 82.407, 110, 146.832, 196, 246.942, 329.628, 440, 1318.51]) {
      fill(tracker.samples, rate, hz);
      tracker.read(time += 40);
      tracker.read(time += 40);
      const measured = tracker.read(time += 40);
      assert.ok(Math.abs(1200 * Math.log2(measured / hz)) < 2, `${hz} measured as ${measured}`);
    }
  });
}

test("Reject quiet signals and isolated octave errors, then release on silence", () => {
  const { samples, read } = createTracker(48000);
  fill(samples, 48000, 440, 0.0001);
  for (const t of [0, 40, 80]) assert.equal(read(t), 0);
  let seed = 42;
  for (const t of [90, 100, 110]) {
    for (let i = 0; i < samples.length; i++) {
      seed = (seed * 16807) % 2147483647;
      samples[i] = 0.1 * (seed / 2147483647 - 0.5);
    }
    assert.equal(read(t), 0);
  }
  fill(samples, 48000, 110);
  for (const t of [120, 160, 200]) read(t);
  fill(samples, 48000, 220);
  assert.equal(Math.round(read(240)), 110);
  samples.fill(0);
  assert.equal(read(560), 0);
});

test("A quiet microphone can still pick up a low E", () => {
  const tracker = createTracker(48000);
  fill(tracker.samples, 48000, 82.407, 0.00055);
  tracker.read(0);
  tracker.read(40);
  assert.ok(Math.abs(tracker.read(80) - 82.407) < 0.1);
  assert.ok(tracker.decibels < -55);
});

test("Calibration, octaves and signed deviations", () => {
  assert.deepEqual(describePitch(442, 442), { name: "A", octave: 4, hz: 442, cents: 0 });
  assert.equal(describePitch(440, 442).cents, -8);
  assert.equal(describePitch(400, 440).cents, 35);
  assert.equal(describePitch(30.868, 440).octave, 0);
});
