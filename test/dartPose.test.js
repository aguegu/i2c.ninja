import { test } from 'node:test';
import assert from 'node:assert/strict';
import { poseOf, SENSOR_AXES } from '../src/lib/dartPose.js';
import { Mahony } from '../src/lib/fusion.js';

// where a direction on the model points in the view: right, up, towards you
const seen = (turn, v) => [0, 1, 2].map((i) => turn[i] * v[0] + turn[i + 3] * v[1] + turn[i + 6] * v[2]);
const level = (accel) => poseOf(new Mahony().level(accel).q);
const [X, Y, Z] = SENSOR_AXES;

test('flat: the top up and towards you, the sensor end away, not mirrored', () => {
  const t = level([0, 0, 1]);
  assert.ok(seen(t, Z)[1] > 0.8 && seen(t, Z)[2] > 0);
  assert.ok(seen(t, X)[2] < -0.8);
  assert.ok(seen(t, Y)[0] < -0.99); // the sensor's Y, to the left
  const [a, b, c, d, e, f, g, h, i] = t;
  assert.ok(Math.abs(a * (e * i - f * h) - d * (b * i - c * h) + g * (b * f - c * e) - 1) < 1e-9);
});

test('whichever axis reads +1 g points up', () => {
  for (const [accel, axis] of [[[1, 0, 0], X], [[0, 1, 0], Y], [[0, 0, 1], Z]]) assert.ok(seen(level(accel), axis)[1] > 0.8, `${accel}`);
  assert.ok(seen(level([0, 0, -1]), Z)[1] < -0.8);
});

test('a positive rate about Z turns it anticlockwise, seen from above', () => {
  const m = new Mahony().level([0, 0, 1]);
  for (let i = 0; i < 100; i++) m.update([0, 0, 1], [0, 0, 90], 0.01);
  assert.ok(seen(poseOf(m.q), X)[0] < -0.99); // 90 degrees: the sensor end from ahead to the left
});
