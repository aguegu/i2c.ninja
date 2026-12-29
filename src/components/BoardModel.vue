<script setup>
// A board's own CAD model, to turn: public/**.mesh, made from its STEP file by
// scripts/board-mesh.py (the format is there). Drawn by WebGL, once a change,
// at most once a frame; fetched when it nears the view. Drag to turn it, or
// the arrow keys; a touch turns it sideways and leaves up and down to the
// page's scroll, so the button shows the other side.
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = defineProps({
  src: { type: String, required: true },
  label: { type: String, required: true }, // for a screen reader
});

const HEADER = 12, VERTEX = 12; // bytes
const FOV = 0.42; // the view's half height at distance 1
const FILL = 0.92; // of the view, by the model's box
const TURN = Math.PI; // a drag across the whole canvas
const KEY_TURN = Math.PI / 12;
const FLIP_MS = 500;
const MAX_DPR = 2;

const VERT = `
attribute vec3 pos, normal, color;
uniform mat3 turn;
uniform vec3 lens; // x and y scales, the camera's distance
varying vec3 n, c, p;
void main() {
  p = turn * pos;
  n = turn * normal;
  c = color;
  float w = lens.z - p.z;
  gl_Position = vec4(p.xy * lens.xy, (w - lens.z) * 0.5 * w, w);
}`;
const FRAG = `
precision mediump float;
varying vec3 n, c, p;
void main() {
  vec3 m = normalize(n);
  if (m.z < 0.0) m = -m;
  float light = 0.42 + 0.58 * max(dot(m, normalize(vec3(-0.35, 0.55, 0.75))), 0.0);
  float shine = 0.12 * pow(max(dot(m, normalize(vec3(-0.2, 0.35, 0.92))), 0.0), 12.0);
  gl_FragColor = vec4((c * 0.88 + 0.09) * light + shine, 1.0);
}`;

const canvas = ref(null);
const state = ref('waiting'); // waiting, ready, failed
let gl = null, turnAt, lensAt, count = 0, corners = [];
let frame = 0, flight = 0, observers = [], gone = false;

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
  if (!count || !c) return;
  const dpr = Math.min(devicePixelRatio || 1, MAX_DPR);
  const w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
  if (!w || !h) return;
  if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
  gl.viewport(0, 0, w, h);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  // as near as its box fits the view, turned as it is
  const far = Math.max(...corners.map(([x, y, z]) => {
    const [a, b, d] = [0, 1, 2].map((i) => turn[i] * x + turn[i + 3] * y + turn[i + 6] * z);
    return d + Math.max(Math.abs(a) * h / w, Math.abs(b)) / FOV / FILL;
  }));
  gl.uniformMatrix3fv(turnAt, false, turn);
  gl.uniform3f(lensAt, h / w / FOV, 1 / FOV, far);
  gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
}
const later = () => { if (!frame) frame = requestAnimationFrame(draw); };
const by = (x, y) => { turn = mul(mul(aboutX(y), aboutY(x)), turn); later(); };

let from = null;
const down = (e) => { cancelAnimationFrame(flight); from = [e.clientX, e.clientY]; canvas.value.setPointerCapture(e.pointerId); };
const move = (e) => {
  if (!from) return;
  const k = TURN / canvas.value.clientWidth;
  by((e.clientX - from[0]) * k, (e.clientY - from[1]) * k);
  from = [e.clientX, e.clientY];
};
const up = () => { from = null; };
const KEYS = { ArrowLeft: [-KEY_TURN, 0], ArrowRight: [KEY_TURN, 0], ArrowUp: [0, -KEY_TURN], ArrowDown: [0, KEY_TURN] };
const key = (e) => {
  if (!KEYS[e.key]) return;
  e.preventDefault();
  by(...KEYS[e.key]);
};
function flip() {
  cancelAnimationFrame(flight);
  const start = turn, t0 = performance.now();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = (t) => {
    const k = still ? 1 : Math.min(Math.max((t - t0) / FLIP_MS, 0), 1);
    turn = mul(aboutX(Math.PI * k * k * (3 - 2 * k)), start);
    later();
    if (k < 1) flight = requestAnimationFrame(step);
  };
  flight = requestAnimationFrame(step);
}

function shader(kind, source) {
  const s = gl.createShader(kind);
  gl.shaderSource(s, source);
  gl.compileShader(s);
  return s;
}
async function load() {
  const r = await fetch(props.src);
  if (!r.ok) throw new Error(`${props.src}: ${r.status}`);
  const data = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if (gone) return;
  const head = new DataView(data);
  const vertices = head.getUint32(4, true), triangles = head.getUint32(8, true);
  const view = new DataView(data, HEADER, vertices * VERTEX);
  // its box, centred; positions reach the shader over 0x7fff
  const half = [0, 0, 0];
  for (let i = 0; i < vertices; i++) {
    for (let k = 0; k < 3; k++) half[k] = Math.max(half[k], Math.abs(view.getInt16(i * VERTEX + k * 2, true)) / 0x7fff);
  }
  corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x * half[0], y * half[1], z * half[2]])));

  gl = canvas.value.getContext('webgl', { antialias: true, alpha: true });
  if (!gl) throw new Error('no WebGL');
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'the shaders do not link');
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(data, HEADER, vertices * VERTEX), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(data, HEADER + vertices * VERTEX, triangles * 6), gl.STATIC_DRAW);
  for (const [name, type, at] of [['pos', gl.SHORT, 0], ['normal', gl.BYTE, 6], ['color', gl.UNSIGNED_BYTE, 9]]) {
    const a = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 3, type, true, VERTEX, at);
  }
  turnAt = gl.getUniformLocation(program, 'turn');
  lensAt = gl.getUniformLocation(program, 'lens');
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  count = triangles * 3;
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
  for (const o of observers) o.disconnect();
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
});
</script>

<template>
  <figure v-if="state !== 'failed'" class="flex flex-col gap-2">
    <canvas ref="canvas" tabindex="0" role="img" :aria-label="label" class="aspect-[16/9] w-full cursor-grab touch-pan-y rounded-lg active:cursor-grabbing" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @keydown="key" />
    <figcaption class="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500 dark:text-slate-400">
      <span><slot /></span>
      <button type="button" class="rounded-full border border-slate-300 px-3 py-1 dark:border-slate-600" :disabled="state !== 'ready'" @click="flip">Other side</button>
    </figcaption>
  </figure>
</template>
