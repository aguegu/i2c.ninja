// A gyro's rates added up into the angle turned about each axis (each
// reading's rate times the time since the last), after a bias measured held
// still (zero) is taken off; reset starts the angles again. Fed by any
// stream of readings: subscribe(fn(t ms, [x, y, z] deg/s)) -> unsubscribe.
import { ref, onBeforeUnmount } from 'vue';

const AXES = ['x', 'y', 'z'];
const ZERO_MS = 2000; // held still this long to measure the bias
// a longer step between readings isn't integrated: a sensor that stopped
// answering (its gaps 0.5 s and more) would otherwise add its first reading
// back times the whole gap; over Bluetooth a reading comes every ~30 ms
const MAX_STEP_MS = 250;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function useTurned(subscribe) {
  const angles = ref({ x: 0, y: 0, z: 0 }); // degrees
  const bias = ref({ x: 0, y: 0, z: 0 }); // deg/s
  const zeroing = ref(false);
  const zeroed = ref(false);
  let lastT = null;
  let sum = null;

  const off = subscribe((t, [x, y, z]) => {
    const g = { x, y, z };
    if (sum) { for (const k of AXES) sum[k] += g[k]; sum.n++; }
    if (lastT !== null && t > lastT && t - lastT <= MAX_STEP_MS) { // a gap (a sensor not answering): not integrated across
      const dt = (t - lastT) / 1000;
      angles.value = Object.fromEntries(AXES.map((k) => [k, angles.value[k] + (g[k] - bias.value[k]) * dt]));
    }
    lastT = t;
  });
  onBeforeUnmount(off);

  function reset() {
    angles.value = { x: 0, y: 0, z: 0 };
  }

  async function zero() {
    if (zeroing.value) return;
    zeroing.value = true;
    sum = { x: 0, y: 0, z: 0, n: 0 };
    await delay(ZERO_MS);
    const s = sum;
    sum = null;
    zeroing.value = false;
    if (!s.n) return;
    bias.value = Object.fromEntries(AXES.map((k) => [k, s[k] / s.n]));
    zeroed.value = true;
    reset();
  }

  return { angles, bias, zeroing, zeroed, zero, reset };
}
