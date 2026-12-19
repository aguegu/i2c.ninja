// What answers on the bus, by name: the bus scanned, then at each address
// every atiic driver that lives there asked whether it's its chip, by the
// driver's own test (chip.identify) or its ID register against its WHO_AM_I
// (chip.idRegister, chip.whoAmI). IDs only, no setting changed: a chip that must be woken
// before its ID reads (chip.idWake: the ITG-3200 has its own identify, the
// BMX055's magnetometer hasn't) isn't woken, so a sleeping one stays
// unnamed. A driver whose chip can't take the bus's speed (chip.maxSclHz)
// isn't asked. Each result links the chip's page when there is one.
import * as atiic from 'atiic';

// a driver's page, by its export name
const PAGES = {
  Mpu6050: '/mpu6050', Mpu6500: '/mpu6500', Adxl345: '/adxl345', Itg3200: '/itg3200',
  Hmc5883l: '/hmc5883l', Qmc5883l: '/qmc5883l', Bmx055Accel: '/bmx055', Bmx055Gyro: '/bmx055', Bmx055Mag: '/bmx055',
  Sht20: '/sht20', Sht3x: '/sht3x', Aht21: '/aht21', Sht4x: '/sht4x', Htu21d: '/htu21d', Hdc1080: '/hdc1080',
  Cht8305: '/cht8305', Lm75: '/lm75', Spl06: '/spl06', Bmp280: '/bmp280', Agr12: '/agr12', Ags2602: '/ags2602',
  Sgp40: '/sgp40', Sgp30: '/sgp30', Bh1745: '/bh1745', Tcs34725: '/tcs34725', As7341: '/as7341', Opt3001: '/opt3001',
  Ap3216c: '/ap3216c', Vl53l1x: '/vl53l1x', Vl6180x: '/vl6180x', Mlx90614: '/mlx90614', Max30102: '/max30102',
  Max30100: '/max30100', Ina231: '/ina231', Ina219: '/ina219',
};

// every atiic I2C driver: { name, to, addresses, test(bus, address) or null }
export const PROBES = Object.entries(atiic)
  .filter(([, D]) => typeof D === 'function' && (D.addresses ?? D.chip?.addresses) && D.chip?.name)
  .map(([key, D]) => {
    const c = D.chip;
    let test = null;
    if (c.identify) test = (bus, a) => c.identify(bus, a);
    else if (c.idRegister !== undefined && c.whoAmI !== undefined) test = async (bus, a) => (await bus.writeRead(a, [c.idRegister], 1))[0] === c.whoAmI;
    return { name: c.name, to: PAGES[key] ?? null, addresses: D.addresses ?? c.addresses, maxSclHz: c.maxSclHz ?? Infinity, test };
  });

// [{ address, found: [{ name, to }], maybe: [{ name, to }] }] for each
// address that answers: found, the chips that said it's them; maybe, when
// none did, the chips that can live at that address (none known: empty)
export async function probe(bus, sclHz) {
  const out = [];
  for (const address of await bus.scan()) {
    const here = PROBES.filter((p) => p.addresses.includes(address));
    const found = [];
    for (const p of here) {
      if (!p.test || p.maxSclHz < sclHz) continue;
      try {
        if (await p.test(bus, address)) found.push(p);
      } catch {
        // a read it refused: not this chip
      }
    }
    const names = (list) => list.filter((p, i) => list.findIndex((q) => q.name === p.name) === i).map(({ name, to }) => ({ name, to }));
    out.push({ address, found: names(found), maybe: found.length ? [] : names(here) });
  }
  return out;
}
