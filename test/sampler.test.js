// the sampler (lib/sampler.js) through a sensor that stops answering: an
// MPU-6500 behind a magnetic connector (Yan's Dart), its bus and power parted
// together, back reset (PWR_MGMT_1 0x01), its first read after a rejoin OK
// with zeros. One 'gap' posted, no readings through it, 'resumed', readings
// again from the chip set up anew; no 'failure'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSampler } from '../src/lib/sampler.js';
import { ACCELEROMETERS } from '../src/lib/sources.js';

const MPU = 0x68;
const REG_PWR_MGMT_1 = 0x6b;
const REG_WHO_AM_I = 0x75;
const RESET_PWR = 0x01; // the MPU-6500's

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class MagnetBus {
  isFake = true;

  constructor() {
    this.regs = new Uint8Array(128);
    this.reset();
  }

  reset() {
    this.regs.fill(0);
    this.regs[REG_WHO_AM_I] = 0x70;
    this.regs[REG_PWR_MGMT_1] = RESET_PWR;
    this.regs[0x3c] = 0x20; // ACCEL_XOUT_L... an x reading to tell
  }

  part() { this.parted = true; }

  join() { this.parted = false; this.waking = true; this.reset(); }

  async acks(a) { return a === MPU && !this.parted; }

  async write(a, [reg, ...values]) {
    if (this.parted || a !== MPU) throw new Error(`no ack from 0x${a.toString(16)}`);
    values.forEach((v, i) => { this.regs[reg + i] = v; });
  }

  async writeRead(a, [reg], n) {
    if (this.parted || a !== MPU) throw new Error(`no ack from 0x${a.toString(16)}`);
    if (this.waking) { this.waking = false; return new Uint8Array(n); }
    return this.regs.slice(reg, reg + n);
  }

  async close() {}
}

test('a sensor parted and rejoined: one gap, no failure, readings again from the chip set up anew', async () => {
  const bus = new MagnetBus();
  const posted = [];
  const sampler = createSampler({ openBus: async () => bus, post: (m) => posted.push(m) });
  await sampler.handle({ type: 'open', kinds: { value: 'ACCELEROMETERS' } });
  const found = posted.find((m) => m.type === 'found').found.value;
  const ci = ACCELEROMETERS.chips.findIndex((c) => c.name === 'MPU-6500');
  assert.deepEqual(found, [{ ci, address: MPU }]);
  await sampler.handle({ type: 'start', chosen: { value: { ci, address: MPU } }, readMs: 10 });
  await delay(100);
  const before = posted.filter((m) => m.type === 'reading').length;
  assert.ok(before > 3, `${before} readings`);

  bus.part();
  await delay(100);
  const gapAt = posted.findIndex((m) => m.type === 'gap');
  assert.ok(gapAt >= 0, 'a gap posted');
  assert.equal(posted.filter((m) => m.type === 'gap').length, 1, 'one gap for one break');
  const during = posted.slice(gapAt + 1).filter((m) => m.type === 'reading').length;
  assert.equal(during, 0, 'no readings through the gap');

  bus.join();
  await delay(400); // the re-setup's settle (atiic: 100 ms) and some readings
  const resumedAt = posted.findIndex((m) => m.type === 'resumed');
  assert.ok(resumedAt > gapAt, 'resumed');
  assert.ok(posted.slice(resumedAt).some((m) => m.type === 'reading'), 'readings again');
  assert.equal(bus.regs[REG_PWR_MGMT_1], 0x00, 'the chip woken again');
  assert.ok(!posted.some((m) => m.type === 'failure'), 'no failure');
  await sampler.handle({ type: 'stop' });
});
