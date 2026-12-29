<script setup>
// Test the setup: pick the bridge in the browser's chooser, open it, scan
// the I2C bus, and name each chip that answers by its own ID (lib/probe.js,
// loaded on the first press). Each way it can fail says what's likely missing.
import ConnectButton from './ConnectButton.vue';
import { ref } from 'vue';
import { canConnect, openDongle, explain, hex } from '../lib/dongle.js';

const SCL_HZ = 100000; // every I2C device takes 100 kHz

const props = defineProps({ platform: { type: String, required: true } });

const busy = ref(false);
const result = ref(null); // { ok, title, detail, error? }
const chips = ref([]); // [{ address, found, maybe }]
const OK_BOX = 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-100';
const FAIL_BOX = 'border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-100';

async function check(via = 'usb') {
  busy.value = true;
  result.value = null;
  chips.value = [];
  let bus = null;
  try {
    const { probe } = await import('../lib/probe.js');
    bus = await openDongle(SCL_HZ, via);
    const found = await probe(bus, SCL_HZ);
    chips.value = found;
    result.value = found.length
      ? { ok: true, title: `Working: ${found.length === 1 ? 'a device answers' : `${found.length} devices answer`} at ${found.map((r) => hex(r.address)).join(', ')}`, detail: 'The browser, the bridge and the bus are all set.' }
      : { ok: true, title: 'The bridge works, but no device answered', detail: 'Check the four wires (SDA to SDA, SCL to SCL), and that the device is powered: its VCC from the bridge\'s 3.3 V (3V on an MCP2221A breakout; VCC on a CH341T, its green jumper on 3V3).' };
  } catch (e) {
    result.value = { ok: false, ...explain(e, props.platform), error: e.message };
  } finally {
    try {
      await bus?.close();
    } catch {
      // closing what failed to open: nothing to do
    }
    busy.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <p v-if="!canConnect" class="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
      This browser has no WebUSB or Web Bluetooth. Open this page in Chrome,
      Edge or another Chromium; on an iPhone or iPad, a Dart works in Bluefy.
    </p>
    <ConnectButton v-else class="self-start" :busy="busy" @connect="check">{{ busy ? 'Checking…' : 'Connect and check' }}</ConnectButton>
    <div v-if="result" class="rounded-lg border p-3" :class="result.ok ? OK_BOX : FAIL_BOX">
      <p class="font-semibold">{{ result.title }}</p>
      <p v-if="result.detail" class="mt-1">{{ result.detail }}</p>
      <p v-if="result.error" class="mt-2 font-mono text-xs opacity-75">{{ result.error }}</p>
    </div>
    <table v-if="chips.length" class="w-full max-w-3xl text-left text-sm">
      <thead><tr class="border-b border-slate-200 dark:border-slate-700"><th class="w-24 py-1 pr-4 font-semibold">Address</th><th class="py-1 font-semibold">Chip</th></tr></thead>
      <tbody>
        <tr v-for="r in chips" :key="r.address" class="border-b border-slate-100 align-top dark:border-slate-700">
          <td class="py-1 pr-4 font-mono">{{ hex(r.address) }}</td>
          <td class="py-1">
            <template v-if="r.found.length">
              <template v-for="(c, i) in r.found" :key="c.name"><template v-if="i">, </template><RouterLink v-if="c.to" :to="c.to" class="text-emerald-700 underline dark:text-emerald-400">{{ c.name }}</RouterLink><span v-else>{{ c.name }}</span></template>
            </template>
            <span v-else-if="r.maybe.length" class="text-slate-500 dark:text-slate-400">answers, but no ID matched; at this address it could be {{ r.maybe.map((c) => c.name).join(', ') }}</span>
            <span v-else class="text-slate-500 dark:text-slate-400">answers; no chip i2c.ninja knows lives at this address</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
