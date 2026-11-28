// The USB bridge from a page: pick it in the browser's chooser, open it
// (atiic's Ch341, Ch347 or Dart over WebUSB, by the device picked; a Dart
// over Web Bluetooth; Microchip's MCP2221 over WebHID), and when that
// fails, say what's likely missing. Shared by the setup check and the
// device pages. Both give the same I2C bus: scan, write, read, writeRead.
import Ch341, { FILTERS as CH341_FILTERS } from 'atiic/adapters/ch341';
import Ch347, { FILTERS as CH347_FILTERS } from 'atiic/adapters/ch347';
import Dart, { FILTERS as DART_FILTERS, BLE_REQUEST } from 'atiic/adapters/dart';
import Mcp2221, { FILTERS as MCP2221_FILTERS } from 'atiic/adapters/mcp2221';

// a CH341 in I2C mode (1a86:5512), a CH347T in mode 1 (55db), a CH347F
// (55de), a dart (ffff:da92: atiic's docs/dart.md)
const ADAPTERS = [
  { filters: CH341_FILTERS, Adapter: Ch341 },
  { filters: CH347_FILTERS, Adapter: Ch347 },
  { filters: DART_FILTERS, Adapter: Dart },
];
const FILTERS = ADAPTERS.flatMap((a) => a.filters);
export const adapterFor = (device) => ADAPTERS.find((a) => a.filters.some((f) => f.vendorId === device.vendorId && f.productId === device.productId)).Adapter;

export const hasWebUsb = typeof navigator !== 'undefined' && 'usb' in navigator;
// a Dart can also be reached over Bluetooth LE (navigator.bluetooth); the BLE
// path never uses a worker (Web Bluetooth is main-thread only)
export const hasWebBluetooth = typeof navigator !== 'undefined' && 'bluetooth' in navigator;
// Microchip's MCP2221 (04d8:00dd) has its I2C on a HID interface, which
// WebUSB refuses: it's reached over WebHID (navigator.hid), on the main
// thread only (no WebHID in a worker), as a Dart over Bluetooth is
export const hasWebHid = typeof navigator !== 'undefined' && 'hid' in navigator;
// a page can connect when either transport is present: WebUSB (a bridge) or
// Web Bluetooth (a Dart). A Bluetooth-only browser (Bluefy on iPhone/iPad) has
// the second but not the first, so pages gate their connect UI on this, not on
// WebUSB alone.
export const canConnect = hasWebUsb || hasWebBluetooth;

// the platform the page runs on, for the setup steps that differ
export function detectPlatform() {
  const p = (navigator.userAgentData?.platform || navigator.userAgent).toLowerCase();
  if (p.includes('android')) return 'android';
  if (p.includes('cros') || p.includes('chrome os')) return 'chromeos';
  if (p.includes('win')) return 'windows';
  if (p.includes('mac')) return 'macos';
  return 'linux';
}

// a failure on the way to an open bus: where it happened, and why
export class DongleError extends Error {
  constructor(stage, cause, via = 'usb') {
    super(`${cause.name}: ${cause.message}`);
    this.stage = stage; // 'choose' or 'open'
    this.cause = cause;
    this.via = via; // 'usb' (a bridge), 'ble' (a Dart over Bluetooth) or 'hid' (an MCP2221)
  }
}

// ?fake / ?fake=kid on our own servers: the fake bridge's motion, else null
export function fakeMode() {
  const fake = new URLSearchParams(location.search).get('fake');
  return fake !== null && !/(^|\.)i2c\.ninja$/.test(location.hostname) ? fake || 'calm' : null;
}

// the chooser only, for a bridge opened elsewhere (lib/sampler.worker.js: a
// worker can't show the chooser, but can open a device the page was given):
// { device, match } to find it there again, or { fake } for the fake one
export async function chooseDongle() {
  const fake = fakeMode();
  if (fake) return { fake };
  try {
    const device = await navigator.usb.requestDevice({ filters: FILTERS });
    return { device, match: { vendorId: device.vendorId, productId: device.productId, serialNumber: device.serialNumber } };
  } catch (e) {
    throw new DongleError('choose', e);
  }
}

// the Bluetooth chooser only (darts by name, NAME_PREFIX): the BluetoothDevice,
// opened elsewhere (the IMU pages' main-thread sampler, lib/mainSampler.js)
export async function chooseDongleBle() {
  try {
    return { device: await navigator.bluetooth.requestDevice(BLE_REQUEST) };
  } catch (e) {
    throw new DongleError('choose', e, 'ble');
  }
}

// the HID chooser only (MCP2221s): the HIDDevice, opened elsewhere (the
// main-thread sampler, lib/mainSampler.js)
export async function chooseDongleHid() {
  let device;
  try {
    [device] = await navigator.hid.requestDevice({ filters: MCP2221_FILTERS });
  } catch (e) {
    throw new DongleError('choose', e, 'hid');
  }
  // the chooser closed with nothing picked: an empty list, not an error
  if (!device) throw new DongleError('choose', Object.assign(new Error('no device selected'), { name: 'NotFoundError' }), 'hid');
  return { device };
}

// an MCP2221 over WebHID, opened as an I2C bus at sclHz
async function openHid(sclHz) {
  const { device } = await chooseDongleHid();
  try {
    return await new Mcp2221(device).open(sclHz);
  } catch (e) {
    try {
      await device.close();
    } catch {
      // not open: nothing to close
    }
    throw new DongleError('open', e, 'hid');
  }
}

// a Dart over Bluetooth, opened as an I2C bus at sclHz (the device picked in
// the Bluetooth chooser)
async function openBle(sclHz) {
  let device;
  try {
    device = await navigator.bluetooth.requestDevice(BLE_REQUEST);
  } catch (e) {
    throw new DongleError('choose', e, 'ble');
  }
  try {
    return await new Dart(device).open(sclHz);
  } catch (e) {
    try {
      device.gatt?.disconnect();
    } catch {
      // not connected: nothing to disconnect
    }
    throw new DongleError('open', e, 'ble');
  }
}

// the chooser (CH341s, CH347s and darts over USB, via 'ble' a Dart over
// Bluetooth, via 'hid' an MCP2221), then the one picked opened as an I2C bus
// at sclHz
export async function openDongle(sclHz, via = 'usb') {
  // ?fake / ?fake=kid: no hardware, an MPU-6050 in motion (lib/fakeDongle.js),
  // for measuring the pages; never on i2c.ninja itself
  const fake = fakeMode();
  if (fake) {
    const { FakeDongle } = await import('./fakeDongle.js');
    return new FakeDongle(fake);
  }
  if (via === 'ble') return openBle(sclHz);
  if (via === 'hid') return openHid(sclHz);
  let device;
  try {
    device = await navigator.usb.requestDevice({ filters: FILTERS });
  } catch (e) {
    throw new DongleError('choose', e);
  }
  try {
    return await new (adapterFor(device))(device).open(sclHz);
  } catch (e) {
    try {
      await device.close();
    } catch {
      // not open: nothing to close
    }
    throw new DongleError('open', e);
  }
}

const PERMISSION_HINT = {
  linux: 'Linux keeps USB devices to root unless a udev rule gives the bridge to you (Get started, step 3); then unplug and plug the bridge back in.',
  windows: 'Windows lets the browser open only devices on the WinUSB driver: bind the bridge to WinUSB with Zadig (Get started, step 3), then unplug and plug it back in.',
};

// { title, detail } for a DongleError (or anything thrown talking to it)
export function explain(e, platform) {
  const cause = e.cause ?? e;
  // a Dart over Bluetooth: its own wording
  if (e.via === 'ble') {
    if (e.stage === 'choose') {
      // NotFoundError covers both "no adapter" and "the chooser was dismissed
      // with nothing picked"; the message tells them apart
      if (cause.name === 'NotFoundError' && /adapter|bluetooth (is )?(off|turned off|not|unavailable)/i.test(cause.message)) {
        return { title: 'No Bluetooth adapter', detail: 'The browser found no Bluetooth adapter. Turn Bluetooth on. On Linux it must be bluetoothd\'s (not held by a mesh service), and if you freed it after opening the browser, restart the browser so it picks the adapter up.' };
      }
      return cause.name === 'NotFoundError'
        ? { title: 'No Dart chosen', detail: 'If none appeared in the chooser: power the Dart on. It advertises as "Dart-XXXX" while nothing else is connected to it.' }
        : { title: 'The Bluetooth chooser failed', detail: 'This browser may not allow Web Bluetooth here (it needs HTTPS or localhost, and a Bluetooth adapter).' };
    }
    return { title: 'Connecting to the Dart over Bluetooth failed', detail: 'Move it closer, power-cycle it, and connect again. If it just disconnected from another tab, give it a few seconds.' };
  }
  // an MCP2221 over WebHID: its own wording (on Linux the kernel's
  // hid-mcp2221 hides it from the browser: Get started, step 3)
  if (e.via === 'hid') {
    if (e.stage === 'choose') {
      return {
        title: 'No MCP2221 chosen',
        detail: platform === 'linux'
          ? 'If it wasn\'t in the list: Linux\'s own hid-mcp2221 driver hides it from the browser. Block that driver and give the bridge to you (Get started, step 3), then unplug and plug it back in.'
          : 'If it wasn\'t in the list: check it\'s plugged in.',
      };
    }
    if (cause.name === 'NotAllowedError' || cause.name === 'SecurityError') {
      return { title: 'The system didn\'t let the browser open the MCP2221', detail: platform === 'linux' ? 'A udev rule gives its hidraw device to you (Get started, step 3); then unplug and plug it back in.' : 'Another program may have it open.' };
    }
    return { title: 'Talking to the MCP2221 failed', detail: 'Unplug it, plug it back in and try again.' };
  }
  if (e.stage === 'choose') {
    if (cause.name === 'NotFoundError') {
      return {
        title: 'No bridge chosen',
        detail: 'If the bridge wasn\'t in the list: check it\'s plugged in, and set for I2C: a CH347T in mode 1 (S1 on, S2 off), a CH341T\'s yellow jumper on I2C (on TTL it\'s a serial port, which WebUSB doesn\'t list). A dart is listed as it is. An MCP2221 is never in this list: pick MCP2221 in Connect\'s menu (▾).',
      };
    }
    return { title: 'The chooser failed', detail: '' };
  }
  if (e.stage === 'open' && cause.name === 'SecurityError') {
    return {
      title: 'The system didn\'t let the browser open the bridge',
      detail: PERMISSION_HINT[platform] ?? `${PERMISSION_HINT.linux} ${PERMISSION_HINT.windows}`,
    };
  }
  if (e.stage === 'open' && cause.name === 'NetworkError') {
    return {
      title: 'The bridge is busy',
      detail: platform === 'linux'
        ? 'On a CH341, most likely the kernel\'s spi-ch341 driver holds it: release it (Get started, step 3, after each plug), or block the driver. Otherwise another tab or program has it open.'
        : 'Another tab or program has it open: close it, or unplug and plug the bridge back in.',
    };
  }
  return { title: 'Talking to the bridge failed', detail: 'Unplug it, plug it back in and try again.' };
}

export const hex = (a) => `0x${a.toString(16).padStart(2, '0')}`;
