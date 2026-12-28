import assert from "node:assert/strict";
import { test } from "node:test";
import { deviceConfig } from "../../config/site";
import { emptyPattern, introPattern, nextStep, stepMs, tempoAt, tempoPosition, toggleKey } from "../../lib/device/beat";

test("pressing a key twice puts the pattern back", () => {
  const once = toggleKey(emptyPattern, 4);
  assert.deepEqual(once.flatMap((isOn, index) => (isOn ? [index] : [])), [4]);
  assert.deepEqual(toggleKey(once, 4), emptyPattern);
  assert.equal(introPattern.length, deviceConfig.keys);
});

test("the loop visits every key once and starts again", () => {
  const visited: number[] = [];
  for (let step = nextStep(-1), count = 0; count < deviceConfig.keys; step = nextStep(step), count++) visited.push(step);
  assert.deepEqual(visited, [...emptyPattern.keys()]);
  assert.equal(nextStep(deviceConfig.keys - 1), 0);
});

test("the slider stays inside its range and lands on whole stops", () => {
  const { min, max, step } = deviceConfig.tempo;
  assert.equal(tempoAt(-5), min);
  assert.equal(tempoAt(5), max);
  for (let place = 0; place <= 1; place += 0.013) assert.equal((tempoAt(place) - min) % step, 0);
  for (let tempo = min; tempo <= max; tempo += step) assert.equal(tempoAt(tempoPosition(tempo)), tempo);
  assert.ok(stepMs(max) < stepMs(min));
});
