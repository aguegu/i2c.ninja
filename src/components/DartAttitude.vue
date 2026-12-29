<script setup>
// Dart's 3D view kept in step with the real one: any accelerometer and gyro
// on its bus fused into an attitude (as the attitude page does), given to the
// page as the view's turn (lib/dartPose.js; null when not live). parted: the
// sensor stopped answering, as when its board is pulled off; null, not live.
import { reactive, watch } from 'vue';
import SourceBar from './SourceBar.vue';
import { ACCELEROMETERS, GYROSCOPES } from '../lib/sources.js';
import { useSources } from '../lib/useSources.js';
import { useFusion } from '../lib/useFusion.js';
import { poseOf } from '../lib/dartPose.js';

const emit = defineEmits(['pose', 'parted']);
const src = reactive(useSources({ accel: ACCELEROMETERS, gyro: GYROSCOPES }));
const fusion = reactive(useFusion((fn) => src.onReading((t, v) => fn(t, v.accel, v.gyro)), { onGap: src.onGap }));

watch(() => src.state, (s) => {
  if (s === 'running') fusion.restart();
  else emit('pose', null);
});
watch(() => fusion.fused, (f) => { if (src.state === 'running' && f?.q) emit('pose', poseOf(f.q)); });
watch(() => (src.state === 'running' ? Boolean(src.gap) : null), (p) => emit('parted', p));
</script>

<template>
  <div>
    <SourceBar :src="src" />
    <div v-if="src.state === 'running'" class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
      <button type="button" class="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:hover:bg-slate-700" :disabled="fusion.zeroing" @click="fusion.zero">{{ fusion.zeroing ? 'Hold still…' : 'Set straight' }}</button>
      <span class="text-slate-500 dark:text-slate-400">Point the sensor's end at the screen, press it, and hold still for two seconds. With no compass, the heading drifts slowly: press it again.</span>
    </div>
  </div>
</template>
