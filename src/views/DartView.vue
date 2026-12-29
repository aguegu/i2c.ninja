<script setup>
// Dart — our own wireless USB-to-I2C bridge, over Bluetooth LE. Still in
// development; this page is its manual. The per-OS setup is in tabs, as Get
// started's is; iPhone/iPad (Bluefy) is added since Dart reaches those over
// Bluetooth. The Bluetooth-connect steps live here (not on Get started) so
// that page stays about the plain USB bridges.
import { defineAsyncComponent, ref } from 'vue';
import { SENSOR_AXES } from '../lib/dartPose.js';
import { detectPlatform, openDongle, explain, hex } from '../lib/dongle.js';
import BoardModel from '../components/BoardModel.vue';
import ConnectButton from '../components/ConnectButton.vue';

const card = 'rounded-xl bg-white p-4 shadow-sm dark:bg-slate-800';
const code = 'whitespace-pre-wrap break-all rounded-lg bg-slate-100 p-3 font-mono text-sm dark:bg-slate-900';
const link = 'text-emerald-700 underline dark:text-emerald-400';
const TAB_ON = 'border-emerald-600 bg-emerald-600 text-white';
const TAB_OFF = 'border-slate-300 dark:border-slate-600';

const PLATFORMS = [
  { id: 'linux', label: 'Linux' },
  { id: 'windows', label: 'Windows' },
  { id: 'macos', label: 'macOS' },
  { id: 'android', label: 'Android' },
  { id: 'ios', label: 'iPhone / iPad' },
];
// detectPlatform() doesn't know iOS (its USB page has no iOS tab); a Dart
// reaches iPhone/iPad over Bluetooth, so detect it here — iPad in desktop mode
// reports as a Mac, told apart by its touch points
const detect = () => {
  const ua = (navigator.userAgent || '').toLowerCase();
  if (/iphone|ipad|ipod/.test(ua) || (ua.includes('mac') && (navigator.maxTouchPoints || 0) > 1)) return 'ios';
  return detectPlatform();
};
const platform = ref(detect());

// the 3D view live, turning as the real Dart does (loaded apart: it brings atiic)
const DartAttitude = defineAsyncComponent(() => import('../components/DartAttitude.vue'));
const pose = ref(null);
const parted = ref(null);
// the 3D view's names, where Dart's model has the parts (mm)
const PARTS = [
  { text: 'Sensor', at: [0, 60.4, -0.5], addOn: true },
  { text: 'Magnetic connector', at: [-5, 48.4, -3.6] },
  { text: 'Button', at: [9.1, 30.35, 2], face: 1 },
  { text: 'LED', at: [9.13, 25.85, 0.6], face: 1, ring: true },
  { text: 'Power switch', at: [-11.6, 21, 0.7], face: 1 },
  { text: 'USB-C', at: [0, -3, -4.8], face: -1 },
  { text: 'Coin cell', at: [0, 22, -6.2], face: -1 },
];

// the sensor probe (lib/probe.js, loaded on the first press): the bus
// scanned at 100 kHz, every chip told by its own ID, each linked to its page
const SCL_HZ = 100000;
const probing = ref(false);
const probed = ref(null); // [{ address, found, maybe }]
const probeError = ref(null); // { title, detail, error }
async function probeSensors(via) {
  probing.value = true;
  probed.value = null;
  probeError.value = null;
  let bus = null;
  try {
    const { probe } = await import('../lib/probe.js');
    bus = await openDongle(SCL_HZ, via);
    probed.value = await probe(bus, SCL_HZ);
  } catch (e) {
    probeError.value = { ...explain(e, platform.value), error: e.message };
  } finally {
    try {
      await bus?.close();
    } catch {
      // closing what failed to open: nothing to do
    }
    probing.value = false;
  }
}

const DART_UDEV = `echo 'SUBSYSTEM=="usb", ATTRS{idVendor}=="ffff", ATTRS{idProduct}=="da92", TAG+="uaccess"' | sudo tee /etc/udev/rules.d/70-dart.rules
sudo udevadm control --reload`;
</script>

<template>
  <main class="mx-auto flex max-w-3xl flex-col gap-4 p-4">
    <h1 class="mt-2 text-2xl font-bold">Dart — a wireless bridge</h1>
    <p class="leading-relaxed text-slate-500 dark:text-slate-400">
      <b>Dart</b> is a USB-to-I²C bridge of our own that also works over
      <b>Bluetooth&nbsp;LE</b>: the same sensors and the same i2c.ninja pages,
      with no USB bridge and no wires, running from a coin cell. It is still in
      <b>development</b> — this page is its manual. For a plain USB bridge
      instead, see <RouterLink to="/get-started" :class="link">Get started</RouterLink>.
    </p>

    <section :class="card">
      <h2 class="mb-2 text-lg font-semibold">The board</h2>
      <p class="mb-3 leading-relaxed">
        On top, the chip, the power switch, the button and a place for a small
        display's connector, not fitted yet; underneath, its CR2032 coin cell. USB-C is at one end.
        At the other, a sensor's own little board snaps on, here an
        MPU-6500's: magnets hold it, and let it on one way only, while four
        spring pins carry 3.3&nbsp;V, ground, SDA and SCL. The red LED blinks while Dart waits for a
        connection, and stays on while Bluetooth is connected.
      </p>
      <BoardModel src="/dongles/dart.mesh" add-on="/dongles/dart-mpu6500.mesh" add-on-name="the sensor" :pull="[0, 14, 0]" :names="PARTS" :axes="SENSOR_AXES" :pose="pose" :parted="parted" label="Dart in 3D, 22 by 52.5 mm: USB-C at one end, a sensor's board snapped on at the other, the coin cell underneath"><template v-if="pose">Live: it turns as your Dart does.</template><template v-else>Drag to turn it.</template> A design model: the finished boards may differ.</BoardModel>
      <div class="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
        <p class="mb-3 leading-relaxed">With a Dart in hand and a motion sensor on it, the model above turns as it does. Pull the sensor's board off, and it comes off here too.</p>
        <DartAttitude @pose="pose = $event" @parted="parted = $event" />
      </div>
      <p class="mt-3 text-sm">
        The arrows in the corner are the MPU-6500's own axes, the X, Y and Z
        printed on its board, and turn with it. Hold the board still, and the
        axis that points straight up reads about +1&nbsp;<i>g</i>. Turn it
        about an axis, and the rate is positive when the turn is
        anticlockwise, seen with that arrow pointing at you.
      </p>
      <p class="mt-3 text-sm text-slate-500 dark:text-slate-400">Designers: Weihong Guan, Zeyuan Yan</p>
    </section>

    <section :class="card">
      <h2 class="mb-2 text-lg font-semibold">Connect over Bluetooth</h2>
      <p class="mb-3 max-w-3xl leading-relaxed">
        On the <b>Connect</b> button, pick <i>Dart over Bluetooth</i> from the
        caret (<span aria-hidden="true">&#9662;</span>) menu beside it, instead
        of a USB bridge, and choose your Dart (it shows as
        <code>Dart-XXXX</code>) in the browser's chooser. No udev rule and no
        driver: it's Bluetooth, not USB.
      </p>
      <p class="max-w-3xl leading-relaxed">
        That menu appears only when the browser has <b>Web Bluetooth</b>:
        Chrome, Edge or another Chromium, on a computer or on Android. Firefox
        and Safari have none; on an iPhone or iPad it takes a Web Bluetooth
        browser, such as Bluefy.
      </p>
    </section>

    <section :class="card">
      <h2 class="mb-2 text-lg font-semibold">Probe its sensors</h2>
      <p class="mb-3 max-w-3xl leading-relaxed">
        What's on your Dart's bus, by name: it scans the bus, then asks every
        chip i2c.ninja knows that can sit at each address that answered
        whether it's that chip, by its ID register or ID command. Each one
        found links to its page. It only asks for IDs: no setting on any chip
        is changed.
      </p>
      <p v-if="pose">The live view above is using the bus: stop it to probe.</p>
      <ConnectButton v-else class="self-start" :busy="probing" @connect="probeSensors">{{ probing ? 'Probing…' : 'Connect and probe' }}</ConnectButton>
      <p v-if="probed && !probed.length" class="mt-3">No device answered: check its wires and that it's powered.</p>
      <table v-else-if="probed" class="mt-3 w-full text-left text-sm">
        <thead><tr class="border-b border-slate-200 dark:border-slate-700"><th class="w-24 py-1 pr-4 font-semibold">Address</th><th class="py-1 font-semibold">Chip</th></tr></thead>
        <tbody>
          <tr v-for="r in probed" :key="r.address" class="border-b border-slate-100 align-top dark:border-slate-700">
            <td class="py-1 pr-4 font-mono">{{ hex(r.address) }}</td>
            <td class="py-1">
              <template v-if="r.found.length">
                <template v-for="(c, i) in r.found" :key="c.name"><template v-if="i">, </template><RouterLink v-if="c.to" :to="c.to" :class="link">{{ c.name }}</RouterLink><span v-else>{{ c.name }}</span></template>
              </template>
              <span v-else-if="r.maybe.length" class="text-slate-500 dark:text-slate-400">answers, but no ID matched; at this address it could be {{ r.maybe.map((c) => c.name).join(', ') }}</span>
              <span v-else class="text-slate-500 dark:text-slate-400">answers; no chip i2c.ninja knows lives at this address</span>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="probeError" class="mt-3 rounded-lg border border-red-300 bg-red-50 p-3 text-red-900 dark:border-red-800 dark:bg-red-950 dark:text-red-100">
        <p class="font-semibold">{{ probeError.title }}</p>
        <p v-if="probeError.detail" class="mt-1">{{ probeError.detail }}</p>
        <p class="mt-2 font-mono text-xs opacity-75">{{ probeError.error }}</p>
      </div>
    </section>

    <section :class="card">
      <h2 class="mb-3 text-lg font-semibold">What your system needs</h2>
      <p class="mb-3 max-w-3xl leading-relaxed">
        For Web Bluetooth (the caret), and for USB — a Dart also enumerates as a
        USB device (ID <code>ffff:da92</code>) for WebUSB, like any bridge. Pick
        yours:
      </p>
      <div class="mb-4 flex flex-wrap gap-2" role="tablist">
        <button v-for="p in PLATFORMS" :key="p.id" role="tab" :aria-selected="platform === p.id" class="rounded-full border px-3 py-1 text-sm" :class="platform === p.id ? TAB_ON : TAB_OFF" @click="platform = p.id">
          {{ p.label }}
        </button>
      </div>

      <div v-if="platform === 'linux'" class="flex max-w-3xl flex-col gap-3 leading-relaxed">
        <p>
          <b>Bluetooth:</b> still experimental on Linux, so Chrome keeps it
          behind a flag and the caret stays hidden until you turn it on: open
          <code>chrome://flags</code>, enable <b>Experimental Web Platform
            features</b> (or, if your build lists it, <b>Web Bluetooth</b>), and
          restart the browser. It also wants BlueZ&nbsp;5.41 or newer.
        </p>
        <p><b>USB:</b> give it a udev rule, then unplug it and plug it back in:</p>
        <pre :class="code">{{ DART_UDEV }}</pre>
      </div>

      <div v-else-if="platform === 'windows'" class="flex max-w-3xl flex-col gap-3 leading-relaxed">
        <p><b>Bluetooth:</b> Web Bluetooth is on already — just turn Bluetooth on.</p>
        <p>
          <b>USB:</b> no Zadig needed — a Dart asks Windows for the WinUSB driver
          itself, so the browser can open it.
        </p>
      </div>

      <div v-else-if="platform === 'macos'" class="flex max-w-3xl flex-col gap-3 leading-relaxed">
        <p><b>Bluetooth:</b> Web Bluetooth is on already — just turn Bluetooth on.</p>
        <p><b>USB:</b> nothing to set up; macOS lets the browser open it.</p>
      </div>

      <div v-else-if="platform === 'android'" class="flex max-w-3xl flex-col gap-3 leading-relaxed">
        <p><b>Bluetooth:</b> Web Bluetooth is on already in Chrome — just turn Bluetooth on.</p>
        <p>
          <b>USB:</b> over an OTG adapter, Chrome prompts for the device; nothing
          to install.
        </p>
      </div>

      <div v-else-if="platform === 'ios'" class="flex max-w-3xl flex-col gap-3 leading-relaxed">
        <p>
          <b>Bluetooth:</b> no built-in browser has Web Bluetooth (they all run
          on Safari's engine), so install a Web Bluetooth browser &mdash;
          <a href="https://apps.apple.com/app/bluefy-web-ble-browser/id1492822055" :class="link"><b>Bluefy</b></a>, from the App Store &mdash; turn Bluetooth on in
          Settings, and open <b>i2c.ninja</b> inside Bluefy (not Safari). Tested
          on an iPad with Bluefy.
        </p>
        <p><b>USB:</b> iOS has no WebUSB at all — reach a Dart over Bluetooth.</p>
      </div>
    </section>
  </main>
</template>
