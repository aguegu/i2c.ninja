// lib/probe.js on the fake bridge (lib/fakeDongle.js: an MPU-6050 at 0x68,
// a BMP280 at 0x76): each named by atiic's own tests, nothing else claiming
// them; an address nobody's ID matches lists who can live there
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FakeDongle } from '../src/lib/fakeDongle.js';
import { probe, PROBES } from '../src/lib/probe.js';

const SCL_HZ = 100000;

test('the fake bridge\'s two chips named: MPU-6050 at 0x68, BMP280 at 0x76', async () => {
  const r = await probe(new FakeDongle('still'), SCL_HZ);
  assert.deepEqual(r.map((x) => [x.address, x.found.map((f) => f.name)]), [[0x68, ['MPU-6050']], [0x76, ['BMP280']]]);
  assert.equal(r[0].found[0].to, '/mpu6050');
  assert.equal(r[1].found[0].to, '/bmp280');
});

test('an address that answers but matches no ID: the chips that can live there', async () => {
  const bus = new FakeDongle('still');
  bus.writeRead = async () => [0x00]; // every register reads 0
  const r = await probe(bus, SCL_HZ);
  assert.deepEqual(r[0].found, []);
  const maybe = r[0].maybe.map((m) => m.name);
  for (const name of ['MPU-6050', 'MPU-6500', 'ITG-3200']) assert.ok(maybe.includes(name), `${name} in ${maybe}`);
});

test('every driver with an address can be asked, but for the AGR12 (no ID to tell it from an EEPROM)', () => {
  const untestable = PROBES.filter((p) => !p.test).map((p) => p.name);
  assert.deepEqual(untestable, ['AGR12']);
});
