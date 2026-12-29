<script setup>
// A board's own CAD model, to turn: public/**.mesh, made from its STEP file by
// scripts/board-mesh.py (the format is there). Drawn by WebGL, once a change,
// at most once a frame; fetched when it nears the view. Drag to turn it, or
// the arrow keys; a touch turns it sideways and leaves up and down to the
// page's scroll, so the button shows the other side. A second board (`addOn`,
// in the first's place and scale) snaps off by `pull` and on again. `names`
// label its parts, down the left and the right, each underlined, the line
// going on to its part and following it round; a part with a `face` is named only while that's in view.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import FullscreenButton from './FullscreenButton.vue';
import { canFullscreen, useFullscreen } from '../lib/fullscreen.js';

const props = defineProps({
  src: { type: String, required: true },
  label: { type: String, required: true }, // for a screen reader
  addOn: { type: String, default: null }, // its mesh
  addOnName: { type: String, default: '' }, // on its button
  pull: { type: Array, default: () => [0, 0, 0] }, // mm, how far it comes off
  pose: { type: Array, default: null }, // live: its turn, 3 x 3, column by column; then it isn't dragged, nor its parts named
  parted: { type: Boolean, default: null }, // live: the add-on off or on
  axes: { type: Array, default: () => [] }, // a sensor's own X, Y, Z as directions on the model, drawn in the corner
  names: { type: Array, default: () => [] }, // [{ text, at: mm, face: 1 its top, -1 its underside, none either; addOn: it's on that; ring: too small for a dot over it }]
});

const HEADER = 12, VERTEX = 12; // bytes
const REACH = 0x7fff * 0.002; // mm: a mesh's unit; positions reach the shader over 0x7fff
const FOV = 0.42; // the view's half height at distance 1
const FILL = 0.92; // of the view, by the model's box
const TURN = Math.PI; // a drag across the whole canvas
const KEY_TURN = Math.PI / 12;
const FLIP_MS = 500;
const PULL_MS = 450;
const GAP = 12, CORNER = 32; // px: the least between two names; the full-screen button's corner
const WIDE = 1000; // px: a view wider than this has larger names
const NARROW = 560; // px: a view narrower than this breaks the names at their spaces
const FACING = 0.12; // a face turned this much towards you is in view
const MAX_DPR = 2;
const BUTTON = 'rounded-full border border-slate-300 px-3 py-1 dark:border-slate-600';

const VERT = `
attribute vec3 pos, normal, color;
uniform mat3 turn;
uniform vec3 shift;
uniform vec3 lens; // x and y scales, the camera's distance
varying vec3 n, c, p, eye;
void main() {
  p = turn * (pos + shift);
  n = turn * normal;
  c = color;
  float w = lens.z - p.z;
  eye = vec3(-p.xy, w);
  gl_Position = vec4(p.xy * lens.xy, (w - lens.z) * 0.5 * w, w);
}`;
const FRAG = `
precision mediump float;
varying vec3 n, c, p, eye;
const vec3 GOLD = vec3(0.902, 0.753, 0.349); // board-mesh.py's, for the bare pads
void main() {
  vec3 m = normalize(n);
  if (m.z < 0.0) m = -m;
  float light = 0.42 + 0.58 * max(dot(m, normalize(vec3(-0.35, 0.55, 0.75))), 0.0);
  float shine = 0.12 * pow(max(dot(m, normalize(vec3(-0.2, 0.35, 0.92))), 0.0), 12.0);
  vec3 lit = (c * 0.88 + 0.09) * light + shine;
  if (distance(c, GOLD) < 0.02) { // a mirror to a room with a few bright windows
    vec3 r = reflect(-normalize(eye), m);
    float window = pow(0.5 + 0.5 * sin(r.x * 5.0 + r.y * 7.0 + 0.6), 6.0);
    lit = c * vec3(0.96, 0.9, 0.8) * (0.5 + 0.4 * light) + vec3(0.36, 0.33, 0.3) * window;
  }
  gl_FragColor = vec4(lit, 1.0);
}`;

const canvas = ref(null);
const state = ref('waiting'); // waiting, ready, failed
const box = ref(null);
const { full, toggle } = useFullscreen(box);
const off = ref(false); // the add-on, pulled off
const type = ref(12); // px: the names', a line of them LEAD higher
const LEAD = 2;
const AXIS = 34, HEAD = 7; // px: an axis across the view, its head
const AXES = 2 * (AXIS + 16); // px: their corner, square
const RING = 7; // px
const arrows = ref([]); // the axes as drawn: { name, color, to: [x, y], head, text: [x, y] }, the farthest first
const tags = ref([]); // the names as drawn: { text, lines, ring, right, out, from, y, to: [x, y], end: [x, y] }
let gl = null, at = {}, models = [], apart = 0; // apart: 0 on, 1 off
let frame = 0, flight = 0, slide = 0, observers = [], gone = false;
const away = computed(() => props.pull.map((v) => v / REACH));

// 3 x 3, column by column, as WebGL takes them
const mul = (a, b) => b.map((_, i) => a[i % 3] * b[i - (i % 3)] + a[(i % 3) + 3] * b[i - (i % 3) + 1] + a[(i % 3) + 6] * b[i - (i % 3) + 2]);
const aboutX = (r) => [1, 0, 0, 0, Math.cos(r), Math.sin(r), 0, -Math.sin(r), Math.cos(r)];
const aboutY = (r) => [Math.cos(r), 0, -Math.sin(r), 0, 1, 0, Math.sin(r), 0, Math.cos(r)];
const aboutZ = (r) => [Math.cos(r), Math.sin(r), 0, -Math.sin(r), Math.cos(r), 0, 0, 0, 1];
// its length across the view, the top towards you, tilted
let turn = mul(aboutX(-0.75), mul(aboutZ(0.45), aboutZ(Math.PI / 2)));

function draw() {
  frame = 0;
  const c = canvas.value;
  if (!models.length || !c) return;
  const dpr = Math.min(devicePixelRatio || 1, MAX_DPR);
  const w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
  if (!w || !h) return;
  if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
  gl.viewport(0, 0, w, h);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  // all of it, about its middle, as near as its box fits the view, turned as it is
  const shifts = models.map((_, i) => away.value.map((v) => i ? v * apart : 0));
  const side = (k, pick) => pick(...models.map((m, i) => m[pick === Math.min ? 'lo' : 'hi'][k] + shifts[i][k]));
  const lo = [0, 1, 2].map((k) => side(k, Math.min)), hi = [0, 1, 2].map((k) => side(k, Math.max));
  const middle = lo.map((v, k) => (v + hi[k]) / 2), half = lo.map((v, k) => (hi[k] - v) / 2);
  const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x * half[0], y * half[1], z * half[2]])));
  const turned = ([x, y, z]) => [0, 1, 2].map((i) => turn[i] * x + turn[i + 3] * y + turn[i + 6] * z);
  type.value = c.clientWidth > WIDE ? 16 : 12;
  const wide = 1 - 2 * column(c.clientWidth) / c.clientWidth; // the names' columns left clear
  // live, as near as it fits however it turns: one size
  const round = Math.hypot(...half);
  const far = props.pose ? Math.hypot(round, round * Math.max(h / w, 1) / FOV / FILL) : Math.max(...corners.map((p) => {
    const [a, b, d] = turned(p);
    return d + Math.max(Math.abs(a) * h / w / wide, Math.abs(b)) / FOV / FILL;
  }));
  gl.uniformMatrix3fv(at.turn, false, turn);
  gl.uniform3f(at.lens, h / w / FOV, 1 / FOV, far);
  models.forEach((m, i) => {
    gl.uniform3fv(at.shift, shifts[i].map((v, k) => v - middle[k]));
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vertices);
    for (const [name, type, offset] of [['pos', gl.SHORT, 0], ['normal', gl.BYTE, 6], ['color', gl.UNSIGNED_BYTE, 9]]) {
      gl.vertexAttribPointer(at[name], 3, type, true, VERTEX, offset);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.triangles);
    gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
  });
  arrows.value = props.axes.map((dir, i) => {
    const [a, b, d] = turned(dir);
    const long = Math.hypot(a, b), k = long * AXIS;
    const [u, v] = long > 0.02 ? [a / long, -b / long] : [0, 0];
    const head = Math.min(HEAD, k);
    const at = (along, aside) => `${u * along - v * aside},${v * along + u * aside}`;
    return { name: 'XYZ'[i], color: `var(--series-${i + 1})`, depth: d, to: [u * (k - head), v * (k - head)], head: `${at(k, 0)} ${at(k - head, 3.5)} ${at(k - head, -3.5)}`, text: [u * (k + 9) || 9, v * (k + 9) || -9] };
  }).sort((a, b) => a.depth - b.depth);
  name(c.clientWidth, c.clientHeight, (n) => {
    const [a, b, d] = turned(n.at.map((v, k) => v / REACH + (n.addOn ? shifts[1]?.[k] ?? 0 : 0) - middle[k]));
    const s = c.clientHeight / 2 / FOV / (far - d);
    return [c.clientWidth / 2 + a * s, c.clientHeight / 2 - b * s];
  });
}
let pen = null;
const width = (text) => {
  pen ??= document.createElement('canvas').getContext('2d');
  pen.font = `600 ${type.value}px Helvetica, Arial, sans-serif`;
  return pen.measureText(text).width;
};
const lines = (text, w) => w < NARROW ? text.split(' ') : [text];
const across = (text, w) => Math.max(...lines(text, w).map(width));
const column = (w) => props.names.length && !props.pose ? Math.max(...props.names.map((n) => across(n.text, w))) + GAP : 0;
// the parts in view, the left half of them named on the left; down a side,
// each as near level with its part as its neighbours leave it (y: its underline)
function name(w, h, place) {
  const seen = (props.pose ? [] : props.names).filter((n) => !n.face || n.face * turn[8] > FACING)
    .map((n) => ({ text: n.text, ring: n.ring, to: place(n), lines: lines(n.text, w), wide: across(n.text, w) }))
    .sort((a, b) => a.to[0] - b.to[0]);
  const half = Math.ceil(seen.length / 2);
  tags.value = [seen.slice(0, half), seen.slice(half)].flatMap((side, i) => {
    side.sort((a, b) => a.to[1] - b.to[1]);
    let edge = i ? CORNER : 0;
    for (const t of side) {
      t.y = Math.max(t.to[1], edge + t.lines.length * (type.value + LEAD) + 4);
      edge = t.y + GAP;
    }
    edge = h - 2 - (i || !props.axes.length ? 0 : AXES);
    for (const t of side.toReversed()) {
      t.y = Math.min(t.y, edge);
      edge = t.y - t.lines.length * (type.value + LEAD) - 4 - GAP;
    }
    return side.map((t) => {
      const from = i ? w - t.wide : t.wide;
      const dx = from - t.to[0], dy = t.y - t.to[1];
      const k = t.ring ? RING / Math.max(Math.hypot(dx, dy), RING) : 0; // the line stops at the ring
      return { ...t, right: i === 1, from, out: i ? w : 0, end: [t.to[0] + dx * k, t.to[1] + dy * k] };
    });
  });
}
const later = () => { if (!frame) frame = requestAnimationFrame(draw); };
const by = (x, y) => { turn = mul(mul(aboutX(y), aboutY(x)), turn); later(); };

let from = null;
const down = (e) => { if (props.pose) return; cancelAnimationFrame(flight); from = [e.clientX, e.clientY]; canvas.value.setPointerCapture(e.pointerId); };
const move = (e) => {
  if (!from) return;
  const k = TURN / canvas.value.clientWidth;
  by((e.clientX - from[0]) * k, (e.clientY - from[1]) * k);
  from = [e.clientX, e.clientY];
};
const up = () => { from = null; };
const KEYS = { ArrowLeft: [-KEY_TURN, 0], ArrowRight: [KEY_TURN, 0], ArrowUp: [0, -KEY_TURN], ArrowDown: [0, KEY_TURN] };
const key = (e) => {
  if (!KEYS[e.key] || props.pose) return;
  e.preventDefault();
  by(...KEYS[e.key]);
};
// k from 0 to 1 over ms, eased; at once for who asked for less motion
function animate(ms, each, keep) {
  const t0 = performance.now();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = (t) => {
    const k = still ? 1 : Math.min(Math.max((t - t0) / ms, 0), 1);
    each(k * k * (3 - 2 * k));
    later();
    if (k < 1) keep(requestAnimationFrame(step));
  };
  keep(requestAnimationFrame(step));
}
function flip() {
  cancelAnimationFrame(flight);
  const start = turn;
  animate(FLIP_MS, (k) => { turn = mul(aboutX(Math.PI * k), start); }, (id) => { flight = id; });
}
function snap() {
  cancelAnimationFrame(slide);
  off.value = !off.value;
  const start = apart, end = off.value ? 1 : 0;
  animate(PULL_MS, (k) => { apart = start + (end - start) * k; }, (id) => { slide = id; });
}
watch(() => props.pose, (p) => { if (p) { cancelAnimationFrame(flight); turn = p; } later(); });
watch(() => props.parted, (p) => { if (p !== null && p !== off.value) snap(); });

function shader(kind, source) {
  const s = gl.createShader(kind);
  gl.shaderSource(s, source);
  gl.compileShader(s);
  return s;
}
async function fetchMesh(src) {
  const r = await fetch(src);
  if (!r.ok) throw new Error(`${src}: ${r.status}`);
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
function model(data) {
  const head = new DataView(data);
  const vertices = head.getUint32(4, true), triangles = head.getUint32(8, true);
  const view = new DataView(data, HEADER, vertices * VERTEX);
  const lo = [1, 1, 1], hi = [-1, -1, -1]; // its box
  for (let i = 0; i < vertices; i++) {
    for (let k = 0; k < 3; k++) {
      const v = view.getInt16(i * VERTEX + k * 2, true) / 0x7fff;
      lo[k] = Math.min(lo[k], v);
      hi[k] = Math.max(hi[k], v);
    }
  }
  const buffer = (kind, bytes) => {
    const b = gl.createBuffer();
    gl.bindBuffer(kind, b);
    gl.bufferData(kind, bytes, gl.STATIC_DRAW);
    return b;
  };
  return {
    lo,
    hi,
    count: triangles * 3,
    vertices: buffer(gl.ARRAY_BUFFER, new Uint8Array(data, HEADER, vertices * VERTEX)),
    triangles: buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(data, HEADER + vertices * VERTEX, triangles * 6)),
  };
}
async function load() {
  const data = await Promise.all([props.src, props.addOn].filter(Boolean).map(fetchMesh));
  if (gone) return;
  gl = canvas.value.getContext('webgl', { antialias: true, alpha: true });
  if (!gl) throw new Error('no WebGL');
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'the shaders do not link');
  gl.useProgram(program);
  for (const name of ['pos', 'normal', 'color']) {
    at[name] = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at[name]);
  }
  for (const name of ['turn', 'shift', 'lens']) at[name] = gl.getUniformLocation(program, name);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  models = data.map(model);
  state.value = 'ready';
  later();
}

onMounted(() => {
  const resize = new ResizeObserver(later);
  resize.observe(canvas.value);
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    load().catch((e) => { console.warn(e); state.value = 'failed'; });
  }, { rootMargin: '200px' });
  near.observe(canvas.value);
  observers = [resize, near];
});
onBeforeUnmount(() => {
  gone = true;
  cancelAnimationFrame(frame);
  cancelAnimationFrame(flight);
  cancelAnimationFrame(slide);
  for (const o of observers) o.disconnect();
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
});
</script>

<template>
  <figure v-if="state !== 'failed'" ref="box" class="flex flex-col gap-2" :class="full && 'h-full! w-full! max-w-none! bg-white p-4 dark:bg-slate-900'">
    <div class="relative" :class="full && 'min-h-0 flex-1'">
      <canvas ref="canvas" tabindex="0" role="img" :aria-label="label" class="block w-full rounded-lg" :class="[pose ? '' : 'cursor-grab active:cursor-grabbing', full ? 'absolute inset-0 h-full touch-none' : ['touch-pan-y', names.length ? 'aspect-[4/3] sm:aspect-[16/9]' : 'aspect-[16/9]']]" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @keydown="key" />
      <svg aria-hidden="true" class="pointer-events-none absolute inset-0 h-full w-full" font-family="Helvetica, Arial, sans-serif" font-weight="600" :font-size="type">
        <g v-for="t in tags" :key="t.text">
          <polyline :points="`${t.out},${t.y} ${t.from},${t.y} ${t.end[0]},${t.end[1]}`" fill="none" class="stroke-orange-500" stroke-width="1.25" stroke-linejoin="round" />
          <circle v-if="t.ring" :cx="t.to[0]" :cy="t.to[1]" :r="RING" fill="none" class="stroke-orange-500" stroke-width="1.25" />
          <circle v-else :cx="t.to[0]" :cy="t.to[1]" r="3" class="fill-orange-500 stroke-white" stroke-width="1" />
          <text v-for="(line, i) in t.lines" :key="i" :x="t.out" :y="t.y - 5 - (t.lines.length - 1 - i) * (type + LEAD)" :text-anchor="t.right ? 'end' : 'start'" class="fill-slate-700 dark:fill-slate-200">{{ line }}</text>
        </g>
      </svg>
      <svg v-if="axes.length" aria-hidden="true" :viewBox="`${-AXES / 2} ${-AXES / 2} ${AXES} ${AXES}`" :width="AXES" :height="AXES" class="pointer-events-none absolute bottom-0 left-0" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="12">
        <g v-for="a in arrows" :key="a.name" :style="{ color: a.color }" stroke="currentColor" fill="currentColor">
          <line x1="0" y1="0" :x2="a.to[0]" :y2="a.to[1]" stroke-width="2" />
          <polygon :points="a.head" stroke="none" />
          <text :x="a.text[0]" :y="a.text[1]" text-anchor="middle" dominant-baseline="central" stroke="none">{{ a.name }}</text>
        </g>
        <circle r="2.5" class="fill-slate-500 dark:fill-slate-300" />
      </svg>
      <FullscreenButton v-if="canFullscreen" :full="full" class="absolute top-0 right-0" @toggle="toggle" />
    </div>
    <figcaption class="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500 dark:text-slate-400">
      <span><slot /></span>
      <span v-if="!pose" class="flex flex-wrap gap-2">
        <button v-if="addOn" type="button" :class="BUTTON" :disabled="state !== 'ready'" @click="snap">{{ off ? 'Snap on' : 'Take off' }} {{ addOnName }}</button>
        <button type="button" :class="BUTTON" :disabled="state !== 'ready'" @click="flip">Other side</button>
      </span>
    </figcaption>
  </figure>
</template>
