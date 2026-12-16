// A magnetometer's readings with the board's own field ("hard iron") taken
// off: calibrating, turned round, each axis's smallest and largest kept;
// done, their middle is the offset, taken off every reading from then on.
// Fed by any stream of readings: subscribe(fn(t ms, [x, y, z] uT)) ->
// unsubscribe (an axis that overflowed: null, the reading skipped). Keeps
// the calibrated readings for a chart (the last windowMs), and their
// magnitude |B| for another.
import { ref, onBeforeUnmount } from 'vue';
import { makeSeries } from './series.js';

const AXES = ['x', 'y', 'z'];
const EARTH_MIN_UT = 25; // Earth's field is 25 to 65 uT: turned every way, an axis swings at least twice this
const FULL_SHARE = 0.9; // an axis that has swung this share of the widest counts as full: turned nearly all the way each way (0.7, +-45 deg, while a loose BMX055 dropped out turning)

// how far each axis has swung while calibrating, 0..1, against FULL_SHARE of
// the widest swing so far (an axis that has seen the field both ways swings
// about twice it), and never against less than twice Earth's weakest field,
// so a board still barely moved reads low; all: the least of the three
export function swingProgress(span) {
  if (!span) return { x: 0, y: 0, z: 0, all: 0 };
  const swing = Object.fromEntries(AXES.map((k) => [k, span.max[k] - span.min[k]]));
  const full = Math.max(...Object.values(swing), 2 * EARTH_MIN_UT);
  const p = Object.fromEntries(AXES.map((k) => [k, Math.min(1, swing[k] / (FULL_SHARE * full))]));
  return { ...p, all: Math.min(p.x, p.y, p.z) };
}

// onGap: as useFusion's
export function useHardIron(subscribe, { windowMs = 30000, onGap = null } = {}) {
  const latest = ref(null); // { x, y, z } uT, the offset taken off
  const offset = ref({ x: 0, y: 0, z: 0 }); // uT
  const calibrating = ref(false);
  const calibrated = ref(false);
  const span = ref(null); // while calibrating: { min: {x,y,z}, max: {x,y,z} }
  const series = makeSeries(3, windowMs);
  const magnitude = makeSeries(1, windowMs);

  const off = subscribe((t, v) => {
    if (!v || v.some((c) => c === null || Number.isNaN(c))) return;
    const m = { x: v[0], y: v[1], z: v[2] };
    if (calibrating.value) {
      const s = span.value ?? { min: { ...m }, max: { ...m } };
      for (const k of AXES) { s.min[k] = Math.min(s.min[k], m[k]); s.max[k] = Math.max(s.max[k], m[k]); }
      span.value = { min: { ...s.min }, max: { ...s.max } };
    }
    const c = Object.fromEntries(AXES.map((k) => [k, m[k] - offset.value[k]]));
    latest.value = c;
    series.push(t, [c.x, c.y, c.z]);
    magnitude.push(t, [Math.hypot(c.x, c.y, c.z)]);
  });
  const offGap = onGap?.((t) => { series.gap(t); magnitude.gap(t); });
  onBeforeUnmount(() => { off(); offGap?.(); });

  function start() {
    span.value = null;
    calibrating.value = true;
  }

  // the middle of each axis's extremes: the board's own field, taken off
  function finish() {
    calibrating.value = false;
    const s = span.value;
    if (!s) return;
    offset.value = Object.fromEntries(AXES.map((k) => [k, (s.min[k] + s.max[k]) / 2]));
    calibrated.value = true;
  }

  function clear() {
    calibrating.value = false;
    span.value = null;
    offset.value = { x: 0, y: 0, z: 0 };
    calibrated.value = false;
  }

  return { latest, offset, calibrating, calibrated, span, source: series.source, magnitudeSource: magnitude.source, start, finish, clear };
}
