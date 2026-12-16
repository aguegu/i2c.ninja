// A page's live readings of one or more quantities: connect the bridge,
// scan the bus for every chip of each (lib/sources.js), read the chosen
// ones every READ_MS (or the fastest chosen chip's readMs; a slower chip's
// last reading repeated between its own), each as
// [x, y, z] in its unit, the last windowMs kept for a chart each. kinds:
// { key: ACCELEROMETERS, ... }. Several found for a quantity: choose(key, i).
// optional: keys that may be missing (a page that reads them when there):
// none found, the page runs without them, their readings absent.
// Two quantities found on one module (lib/sources.js family) are taken
// together first, their axes being the same. The bus is read in a worker
// (lib/sampler.worker.js), off the main thread, so a busy frame doesn't
// delay a reading: this shows the chooser, keeps the state and the charts,
// and takes each reading as the worker posts it.
import { perFrame } from './frame.js';
import { noteReading } from './perf.js';
import { ref, computed, onBeforeUnmount } from 'vue';
import { hasWebUsb, hasWebHid, detectPlatform, chooseDongle, chooseDongleBle, chooseDongleHid, explain, DongleError } from './dongle.js';
import { MainSampler } from './mainSampler.js';
import * as SOURCES from './sources.js';
import { makeSeries } from './series.js';
import { nameSeries } from './recorder.js';
import { calibrationFor, correctAccel, correctGyro, offWatch } from './calibrationStore.js';

const SCL_HZ = 400000;
export const READ_MS = 20; // 50 a second: smooth enough to see a shake (a chip's readMs if slower)

const perSecond = (c) => Math.round(1000 / (c.readMs ?? READ_MS));

// a kind's name in lib/sources.js, by which the worker knows it
const nameOf = (kind) => Object.keys(SOURCES).find((n) => SOURCES[n] === kind);

// the same board: one family, and for an MPU one address
const together = (f, g) => f.chip.family && f.chip.family === g.chip.family && (!f.chip.sameAddress || f.address === g.address);

export function useSources(kinds, { windowMs = 10000, optional = [] } = {}) {
  const keys = Object.keys(kinds);
  const parts = keys.map((key) => ({ key, noun: kinds[key].noun, unit: kinds[key].unit, chips: kinds[key].chips, optional: optional.includes(key) }));
  const platform = detectPlatform();
  const state = ref('idle'); // idle, connecting, running
  const failure = ref(null);
  const gap = ref(null); // { since: ms } while a chosen sensor doesn't answer (lib/sampler.js)
  const gaps = ref(0); // since connecting
  const found = ref(Object.fromEntries(keys.map((k) => [k, []]))); // key: [{ name, address, chip, ci (its index in the kind) }]
  const chosen = ref(Object.fromEntries(keys.map((k) => [k, -1])));
  const latest = ref(null); // { key: [x, y, z] }
  const publish = perFrame((v) => { latest.value = v; }); // once a frame, the newest
  const series = Object.fromEntries(keys.map((k) => [k, makeSeries(3, windowMs)]));
  const sources = Object.fromEntries(keys.map((k) => [k, series[k].source]));
  const pick = (k) => found.value[k][chosen.value[k]];
  // named for the recorder, the raw readings before any chart's: the chip
  // read and its kind, "ADXL345 accelerometer x (g)"
  const unnamed = keys.map((k) => nameSeries(sources[k], () => `${pick(k)?.name ?? ''} ${kinds[k].noun}`.trim(), kinds[k].unit, ['x', 'y', 'z']));
  // readings a second: the slowest chosen chip's, else the fastest each may find
  const rate = computed(() => Math.max(...keys.map((k) => (pick(k) ? perSecond(pick(k).chip) : Math.max(...kinds[k].chips.map(perSecond))))));
  // the chosen chips on separate boards: their axes must be lined up by hand
  const apart = computed(() => keys.length > 1 && keys.every((k) => pick(k)) && !keys.slice(1).every((k) => together(pick(keys[0]), pick(k))));

  const listeners = new Set();
  // fn(t ms, { key: [x, y, z] }) on each round of readings
  const onReading = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
  // fn(t ms) when a gap begins (a sensor not answering): for a page's own
  // charts, made from the readings, to break their lines there too
  const gapListeners = new Set();
  const onGap = (fn) => { gapListeners.add(fn); return () => gapListeners.delete(fn); };

  let worker = null; // a Worker (USB) or a MainSampler (Bluetooth, an MCP2221 over WebHID)
  let chosenDevice = null; // the page's handle of the bridge, to notice its unplugging
  let bleDevice = null; // a Dart over Bluetooth, to notice its disconnect

  // the MPU page's saved calibration, always applied to the chip it was saved
  // for (nothing saved: readings unchanged): an accelerometer's offset and
  // scale, a gyroscope's offset (a page's own Zero then takes what's left)
  const CORRECT = { ACCELEROMETERS: correctAccel, GYROSCOPES: correctGyro };
  const bridge = ref(null); // which bridge (lib/bridge.js), as the sampler says
  const calibration = computed(() => Object.fromEntries(keys.map((k) => {
    const c = CORRECT[nameOf(kinds[k])] && pick(k) ? calibrationFor(bridge.value, pick(k).name, pick(k).address) : null;
    return [k, c];
  })));
  const correct = (v) => {
    const cal = calibration.value;
    if (!keys.some((k) => cal[k])) return v;
    return Object.fromEntries(keys.map((k) => [k, cal[k] && v[k] ? CORRECT[nameOf(kinds[k])](cal[k], v[k]) : v[k]]));
  };

  // an accelerometer reading far from 1 g at rest: a hint to (re)calibrate
  const accelKey = keys.find((k) => nameOf(kinds[k]) === 'ACCELEROMETERS');
  const watch = offWatch();
  const off = ref(null); // { g, calibrated } or null

  // a reading posted by the worker: its time back on this page's clock
  function onReadingPosted(t, raw) {
    const v = correct(raw);
    if (accelKey && v[accelKey] && /^MPU-/.test(pick(accelKey)?.name ?? '')) {
      watch.update(t, v[accelKey]);
      const o = watch.off();
      off.value = o ? { g: o.g, calibrated: Boolean(calibration.value[accelKey]), chip: pick(accelKey).name } : null;
    }
    const t0 = t - performance.timeOrigin;
    publish.push(v);
    noteReading();
    for (const k of keys) if (v[k]) series[k].push(t0, v[k]); // an optional one not found: absent
    for (const fn of listeners) fn(t0, v);
  }

  // the worker's answer to a message: the next one of the types asked for
  function expect(...types) {
    return new Promise((resolve) => {
      const on = ({ data }) => {
        if (!types.includes(data.type)) return;
        worker?.removeEventListener('message', on);
        resolve(data);
      };
      worker.addEventListener('message', on);
    });
  }

  function onMessage({ data }) {
    if (data.type === 'reading') onReadingPosted(data.t, data.v);
    else if (data.type === 'gap') {
      const t0 = data.t - performance.timeOrigin;
      gap.value = { since: t0 };
      gaps.value++;
      for (const k of keys) series[k].gap(t0);
      for (const fn of gapListeners) fn(t0);
    } else if (data.type === 'resumed') gap.value = null;
    else if (data.type === 'bridge') bridge.value = data.bridge;
    else if (data.type === 'failure' && state.value === 'running') {
      failure.value = { title: data.title, detail: data.detail, error: `${data.name}: ${data.message}` };
      disconnect();
    }
  }

  // (re)open the chosen chips and read them
  async function start() {
    for (const k of keys) series[k].clear();
    publish.cancel();
    latest.value = null;
    const active = keys.filter((k) => pick(k)); // an optional one not found: not read
    const periods = Object.fromEntries(active.map((k) => [k, pick(k).chip.readMs ?? READ_MS]));
    const readMs = Math.min(...Object.values(periods));
    // by the worker's index (found is reactive: its chips are proxies, not the objects)
    const chosenChips = Object.fromEntries(active.map((k) => [k, { ci: pick(k).ci, address: pick(k).address }]));
    worker.postMessage({ type: 'start', chosen: chosenChips, readMs, periods });
  }

  async function choose(key, i) {
    if (!found.value[key][i] || !worker) return;
    chosen.value = { ...chosen.value, [key]: i };
    await start();
  }

  // the first quantity's first chip, the others from its board if there
  function defaults() {
    const [k0, ...rest] = keys;
    const firsts = found.value[k0];
    const i0 = Math.max(0, firsts.findIndex((f) => rest.every((k) => found.value[k].some((g) => together(f, g)))));
    const c = { [k0]: i0 };
    for (const k of rest) c[k] = Math.max(0, found.value[k].findIndex((g) => together(firsts[i0], g)));
    chosen.value = c;
  }

  // over Bluetooth (via 'ble'), the Dart is sampled on the main thread
  // (lib/mainSampler.js); over USB, in a worker (lib/sampler.worker.js)
  async function connect(via = 'usb') {
    failure.value = null;
    gaps.value = 0;
    state.value = 'connecting';
    let picked;
    try {
      picked = via === 'ble' ? await chooseDongleBle() : via === 'hid' ? await chooseDongleHid() : await chooseDongle();
    } catch (e) {
      failure.value = { ...explain(e, platform), error: e.message };
      state.value = 'idle';
      return;
    }
    chosenDevice = picked.device ?? null;
    if (via === 'ble') {
      bleDevice = picked.device;
      bleDevice.addEventListener('gattserverdisconnected', onBleGone);
      worker = new MainSampler(picked.device);
    } else if (via === 'hid') {
      worker = new MainSampler(picked.device);
    } else {
      worker = new Worker(new URL('./sampler.worker.js', import.meta.url), { type: 'module' });
    }
    worker.addEventListener('message', onMessage);
    const answer = expect('found', 'error', 'failure');
    worker.postMessage({ type: 'open', match: picked.match, fake: picked.fake, sclHz: SCL_HZ, kinds: Object.fromEntries(keys.map((k) => [k, nameOf(kinds[k])])) });
    const a = await answer;
    if (a.type === 'error') {
      const e = new DongleError('open', { name: a.name, message: a.message }, via);
      failure.value = { ...explain(e, platform), error: e.message };
      await disconnect();
      return;
    }
    if (a.type === 'failure') {
      failure.value = { title: a.title, detail: a.detail, error: `${a.name}: ${a.message}` };
      await disconnect();
      return;
    }
    const all = Object.fromEntries(keys.map((k) => [k, a.found[k].map(({ ci, address }) => ({ name: kinds[k].chips[ci].name, address, chip: kinds[k].chips[ci], ci }))]));
    found.value = all;
    const missing = parts.filter((p) => !all[p.key].length && !p.optional);
    if (missing.length) {
      const names = [...new Set(missing.flatMap((p) => p.chips.map((c) => c.name)))].join(', ');
      failure.value = { title: `No ${missing.map((p) => p.noun).join(' or ')} found`, detail: `None of ${names} answers on the bus: check the four wires and the module's power.`, error: '' };
      await disconnect();
      return;
    }
    defaults();
    state.value = 'running';
    await start();
  }

  function onBleGone() {
    failure.value = { title: 'The Dart disconnected', detail: 'Power-cycle it or move it closer, then connect again.', error: '' };
    disconnect();
  }

  async function disconnect() {
    state.value = 'idle';
    gap.value = null;
    chosenDevice = null;
    if (bleDevice) {
      bleDevice.removeEventListener('gattserverdisconnected', onBleGone);
      bleDevice = null;
    }
    const w = worker;
    worker = null;
    if (!w) return;
    const done = new Promise((resolve) => {
      w.addEventListener('message', ({ data }) => { if (data.type === 'stopped') resolve(); });
      setTimeout(resolve, 1000); // a worker that doesn't answer is ended anyway
    });
    w.postMessage({ type: 'stop' });
    await done;
    w.terminate();
  }

  function onUsbDisconnect(e) {
    if (chosenDevice && e.device === chosenDevice) {
      failure.value = { title: 'The bridge was unplugged', detail: '', error: '' };
      disconnect();
    }
  }
  if (hasWebUsb) navigator.usb.addEventListener('disconnect', onUsbDisconnect);
  if (hasWebHid) navigator.hid.addEventListener('disconnect', onUsbDisconnect); // an MCP2221 unplugged
  onBeforeUnmount(() => {
    for (const u of unnamed) u();
    if (hasWebUsb) navigator.usb.removeEventListener('disconnect', onUsbDisconnect);
    if (hasWebHid) navigator.hid.removeEventListener('disconnect', onUsbDisconnect);
    disconnect();
  });

  return { state, failure, gap, gaps, onGap, parts, found, chosen, latest, rate, apart, sources, onReading, connect, disconnect, choose, calibration, off, bridge };
}
