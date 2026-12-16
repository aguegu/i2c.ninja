<script setup>
// Algorithm: attitude from accel and gyro (6-axis sensor fusion). An accelerometer and a gyro, from one chip (an
// MPU), one module (a BMX055) or two boards (an ADXL345 and an ITG-3200),
// fused by Mahony's
// filter; why each alone falls short, the complementary filter, Mahony's in
// 3D and what it learns, yaw left to a compass; a Live card scanning for a
// pair, the fused views, things to try
import { reactive } from 'vue';
import SourceBar from '../../components/SourceBar.vue';
import HintNote from '../../components/HintNote.vue';
import FusionViews from '../../components/FusionViews.vue';
import TexMath from '../../components/TexMath.vue';
import { ACCELEROMETERS, GYROSCOPES } from '../../lib/sources.js';
import { useSources } from '../../lib/useSources.js';
import { useFusion } from '../../lib/useFusion.js';

const WINDOW_MS = 10000;
const src = reactive(useSources({ accel: ACCELEROMETERS, gyro: GYROSCOPES }, { windowMs: WINDOW_MS }));
const fusion = reactive(useFusion((fn) => src.onReading((t, v) => fn(t, v.accel, v.gyro)), { windowMs: WINDOW_MS, onGap: src.onGap }));
const card = 'rounded-xl bg-white p-4 shadow-sm dark:bg-slate-800';
const link = 'text-emerald-700 underline dark:text-emerald-400';
const button = 'rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:hover:bg-slate-700';
const WIKI = 'https://en.wikipedia.org/wiki/';
// further reading, by what it explains on this page
const READING = [
  { topic: 'The filter', items: [
    { href: 'https://doi.org/10.1109/TAC.2008.923738', title: 'Nonlinear Complementary Filters on the Special Orthogonal Group', note: 'Robert Mahony, Tarek Hamel and Jean-Michel Pflimlin, IEEE Transactions on Automatic Control, 2008: the filter on this page' },
    { href: 'https://doi.org/10.1109/ICORR.2011.5975346', title: 'Estimation of IMU and MARG orientation using a gradient descent algorithm', note: 'Sebastian Madgwick, Andrew Harrison and Ravi Vaidyanathan, ICORR 2011: the other well-known small filter' },
    { href: `${WIKI}Kalman_filter`, title: 'Kalman filter', note: 'Wikipedia: the heavier, statistical way, in navigation systems' },
  ] },
  { topic: 'The maths', items: [
    { href: `${WIKI}Aircraft_principal_axes`, title: 'Aircraft principal axes', note: 'Wikipedia: roll, pitch and yaw (φ, θ, ψ)' },
    { href: `${WIKI}Quaternions_and_spatial_rotation`, title: 'Quaternions and spatial rotation', note: 'Wikipedia: q, its product ⊗, and turning by it' },
    { href: `${WIKI}Euler%27s_rotation_theorem`, title: 'Euler\'s rotation theorem', note: 'Wikipedia: any attitude is one turn away, β about n' },
    { href: `${WIKI}Atan2`, title: 'atan2', note: 'Wikipedia: the angle from two numbers, gravity\'s φ and θ' },
    { href: `${WIKI}Cross_product`, title: 'Cross product', note: 'Wikipedia: e, how far apart two directions are' },
  ] },
  { topic: 'Control', items: [
    { href: `${WIKI}PID_controller`, title: 'PID controller', note: 'Wikipedia: kp, ki and kd' },
  ] },
  { topic: 'The bigger picture', items: [
    { href: `${WIKI}Inertial_measurement_unit`, title: 'Inertial measurement unit', note: 'Wikipedia: accelerometers and gyros together' },
    { href: `${WIKI}Attitude_and_heading_reference_system`, title: 'Attitude and heading reference system', note: 'Wikipedia: with a compass too, a full attitude' },
  ] },
];
const FRAMES = String.raw`\mathbf{v}_W = \mathbf{q} \otimes (0,\ \mathbf{v}_b) \otimes \mathbf{q}^{*}, \qquad \mathbf{v}_b = \mathbf{q}^{*} \otimes (0,\ \mathbf{v}_W) \otimes \mathbf{q}`;
const COMPLEMENTARY = String.raw`\varphi_c \leftarrow \alpha\,(\varphi_c + \omega_x\,\Delta t) + (1 - \alpha)\,\varphi_g, \qquad \alpha = \frac{\tau}{\tau + \Delta t}`;
</script>

<template>
  <main class="mx-auto flex max-w-5xl flex-col gap-4 p-4">
    <div class="mt-2">
      <p class="text-xs font-medium tracking-wide text-emerald-700 uppercase dark:text-emerald-400">Algorithm</p>
      <h1 class="text-2xl font-bold">Attitude from accel and gyro</h1>
      <p class="mt-1 leading-relaxed text-slate-500 dark:text-slate-400">
        An accelerometer knows which way is down but jumps at every push; a gyro follows every turn but drifts. Read together and combined (6-axis sensor fusion), they give an attitude: roll, pitch and yaw, that is steady and quick at once: the trick inside every phone, game controller and drone. It runs on one chip that has both, on one module that does (a BMX055), or on two boards side by side.
      </p>
      <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">
        Combines <RouterLink to="/physics/acceleration" :class="link">Acceleration and gravity</RouterLink> + <RouterLink to="/physics/rotation" :class="link">Rotation and gyroscope</RouterLink>.
      </p>
    </div>

    <section :class="card">
      <SourceBar :src="src" />
      <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <button :class="button" :disabled="src.state !== 'running' || fusion.zeroing" @click="fusion.zero">{{ fusion.zeroing ? 'Hold still…' : 'Zero' }}</button>
        <HintNote>Hold the board still and press Zero: two seconds of the gyro averaged, b₀, taken off from then on, and the filter started again.</HintNote>
      </div>
      <HintNote v-if="src.apart" class="mt-3">
        Two boards: line them up so their printed x, y and z arrows point the same ways, and fix them together (tape, a breadboard). The filter takes them as one board; an axis turned the other way reads as a turn the other way.
      </HintNote>
    </section>

    <FusionViews :fusion="fusion" :running="src.state === 'running'" :window-ms="WINDOW_MS" />

    <section :class="[card, 'leading-relaxed']">
      <h2 class="mb-2 text-lg font-semibold">Two sets of axes, and what q is for</h2>
      <p class="mb-2">
        <b>The board's own axes</b>, the x, y and z printed on the chip, turn with it: the body frame. Every reading is in them: a and ω say how the board feels gravity and turning, from where it sits. <b>The world's axes</b>, X, Y and Z, stay put: the room, with Z straight up, here X and Y where the board's x and y pointed at the start (or at Start again). The glass box above is drawn in them.
      </p>
      <p class="mb-2">
        <b>q links the two.</b> It is how the board is turned in the world, and it turns any direction from one set into the other:
      </p>
      <TexMath class="mb-2 block" display :expr="FRAMES" />
      <p class="mb-2">
        The board's nose, x in its own axes, goes through q to where it points in the room: the arrow on the floor's shadow. The other way, the world's up, Z, goes through q's conjugate q* to the board's axes: that's v̂, "up as q says", which the filter holds against â, the accelerometer's up, in the same axes. Each reading the gyro turns q a little, and gravity steers it.
      </p>
      <p>
        <b>Why four numbers, not three angles?</b> φ, θ and ψ are easier to read, so the gauges show them. But three turns in a row get stuck when the nose points straight up or down (θ = ±90°: roll and yaw become the same turn, gimbal lock). q turns smoothly through any attitude, so the filter keeps q and reads the angles off it only to show them.
      </p>
    </section>

    <section :class="[card, 'leading-relaxed']">
      <h2 class="mb-2 text-lg font-semibold">Each alone falls short</h2>
      <p class="mb-2">
        <b>Gravity's tilt</b> (its line on the charts above) comes straight from the accelerometer: which way is down, so roll and pitch. Steady over time, but the accelerometer can't tell gravity from a push: every shake, every start and stop, reads as a tilt.
      </p>
      <p>
        <b>The gyro alone</b> (its line) adds up the rates from where gravity put it at the start. Smooth and quick, unbothered by a shake, but every gyro reads a little even when still, and that is added up too: the angle walks away.
      </p>
    </section>

    <section :class="[card, 'leading-relaxed']">
      <h2 class="mb-2 text-lg font-semibold">The complementary filter</h2>
      <p class="mb-2">
        Each is good exactly where the other is bad, so take the gyro's quick changes and gravity's long-run level. Each reading: turn the roll φ<sub>c</sub> (c, the complementary filter's) by the gyro's rate about x, then move it a small part of the way toward gravity's φ<sub>g</sub> (the pitch θ alike).
      </p>
      <TexMath class="mb-2 block" display :expr="COMPLEMENTARY" />
      <p>
        Over less than τ (half a second, say) the gyro wins: a shake is only a nudge. Over more, gravity wins: the drift can't build up. It works per axis, so it's right while the tilts stay modest.
      </p>
    </section>

    <section :class="[card, 'leading-relaxed']">
      <h2 class="mb-2 text-lg font-semibold">Mahony's filter: the same in 3D</h2>
      <p class="mb-2">
        The fused lines above come from Mahony's filter. It keeps the whole orientation (a quaternion) and turns it by the gyro each reading. Then it compares where gravity says up is with where the orientation says it is, and steers the gyro's reading toward agreement: some of the difference now (kp, a spring), and the difference added up over time (ki).
      </p>
      <p>
        That added-up part settles only where it cancels the gyro's offset: the filter learns the offset while in use, no holding still needed. That's b̂, the bias estimated, above, on the axes gravity can see.
      </p>
      <div class="mt-3 flex flex-col gap-2 rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-900">
        <p class="font-semibold">Try the gains</p>
        <label class="flex flex-wrap items-center gap-3">kp <input v-model.number="fusion.kp" type="range" min="0" max="5" step="0.1" class="w-56 accent-emerald-600"> <span class="font-mono tabular-nums">{{ fusion.kp.toFixed(1) }} /s</span></label>
        <label class="flex flex-wrap items-center gap-3">ki <input v-model.number="fusion.ki" type="range" min="0" max="1" step="0.05" class="w-56 accent-emerald-600"> <span class="font-mono tabular-nums">{{ fusion.ki.toFixed(2) }} /s²</span></label>
        <p class="text-slate-500 dark:text-slate-400">kp at 0: gravity is ignored, the gyro alone, drift and all; at 5 gravity pulls hard and shakes come through. ki at 0, left still: φ<sub>q</sub> and θ<sub>q</sub> settle a little off level, the spring against the offset. <button type="button" class="underline" @click="fusion.kp = fusion.defaults.kp; fusion.ki = fusion.defaults.ki">Back to {{ fusion.defaults.kp }} and {{ fusion.defaults.ki }}</button>.</p>
      </div>
    </section>

    <section :class="[card, 'leading-relaxed']">
      <h2 class="mb-2 text-lg font-semibold">What it can't see: north</h2>
      <p>
        Gravity says nothing about a turn about the vertical, so yaw, the heading, has only the gyro: it creeps. A compass fixes it the way gravity fixes roll and pitch (see <RouterLink to="/physics/magnetism" :class="link">Magnetism and compass</RouterLink>, and gravity levelling it in <RouterLink to="/algorithms/compass" :class="link">A tilt-compensated compass</RouterLink>); three sensors fused that way give a full attitude that doesn't drift: <RouterLink to="/algorithms/nine-axis" :class="link">9-axis attitude and heading</RouterLink>. Try kp and ki with the sliders under Mahony's filter above; the whole path, step by step: <RouterLink to="/learn/motion" :class="link">the Motion course</RouterLink>.
      </p>
    </section>

    <section :class="[card, 'leading-relaxed']">
      <h2 class="mb-2 text-lg font-semibold">Try this</h2>
      <ol class="list-decimal space-y-2 pl-5">
        <li><b>Hold it as on screen.</b> Lay the board flat, x away from you, press Start again, then tilt and turn it: the fused φ, θ and ψ follow, quick as the gyro and steady as gravity.</li>
        <li><b>Shake it.</b> Gravity's line jumps; the fused one barely flinches.</li>
        <li><b>Leave it still for a minute.</b> The gyro-alone line walks away; the fused one stays put, and b̂ settles near what the gyro reads at rest. Then press Zero, held still, and leave it again: b₀ took the offset, so b̂ stays near 0 and the gyro-alone line barely walks.</li>
        <li><b>Turn it flat on the table.</b> Roll and pitch don't move; yaw follows, then creeps once you stop: nothing here measures north. Go a full circle: q's qw runs from 1 through 0 (half a turn) to −1, back where it started written −q, the same turn.</li>
        <li><b>Two boards?</b> Turn one of them half a turn on the tape and try again: the fused attitude fights itself. Line them up again.</li>
      </ol>
    </section>
    <section :class="[card, 'leading-relaxed']">
      <h2 class="mb-2 text-lg font-semibold">More to read</h2>
      <div class="grid gap-4 md:grid-cols-2">
        <div v-for="g in READING" :key="g.topic">
          <p class="mb-1 text-sm font-semibold">{{ g.topic }}</p>
          <ul class="space-y-1 text-sm">
            <li v-for="r in g.items" :key="r.href">
              <a :href="r.href" :class="link">{{ r.title }}</a>
              <span class="text-slate-500 dark:text-slate-400"> · {{ r.note }}</span>
            </li>
          </ul>
        </div>
        <div>
          <p class="mb-1 text-sm font-semibold">On this site</p>
          <ul class="space-y-1 text-sm">
            <li><RouterLink to="/learn/motion" :class="link">The Motion course</RouterLink><span class="text-slate-500 dark:text-slate-400"> · step by step: the physics, the wiring, the sensors, this page, practice</span></li>
            <li><RouterLink to="/physics/acceleration" :class="link">Acceleration and gravity</RouterLink><span class="text-slate-500 dark:text-slate-400"> · and</span> <RouterLink to="/physics/rotation" :class="link">Rotation and gyroscope</RouterLink><span class="text-slate-500 dark:text-slate-400"> · the two sensors on their own</span></li>
          </ul>
        </div>
      </div>
    </section>
  </main>
</template>
