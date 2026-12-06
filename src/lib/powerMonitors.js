// The current and power monitors a page can run (lib/usePowerMonitor.js,
// components/PowerMonitorPage.vue): per family its atiic driver, how a chip
// is found and named, and the figures the page shows, from the datasheets.
import { Ina231, Ina219 } from 'atiic';

const INA226_DIE_ID = 0x2260; // its Die ID register (FFh), SBOS547C
const REG_DIE_ID = 0xff;

// TI's INA226 and INA231, alike from the master's side but for the INA226's
// IDs at FEh-FFh (its die ID tells them apart). The limits: the INA226's
// SBOS547C, 5.1 and 5.5; the INA231's SBOS644D, 6.3 and 6.5: the shunt
// voltage +/-81.92 mV at 2.5 uV a count; IN+, IN- and the bus 0-36 V on an
// INA226 (40 V its absolute maximum), 0-28 V on an INA231 (30 V)
export const INA231_FAMILY = {
  name: 'INA226',
  Driver: Ina231,
  async find(bus, address) {
    if (!(await Ina231.chip.identify(bus, address))) return null;
    try {
      const [h, l] = await bus.writeRead(address, [REG_DIE_ID], 2);
      return ((h << 8) | l) === INA226_DIE_ID ? 'INA226' : 'INA231';
    } catch {
      return 'INA231'; // FFh unanswered: not an INA226
    }
  },
  notFound: {
    title: 'No INA226 or INA231 answers',
    detail: 'Nothing at 0x40-0x4F reads TI\'s ID: check the four I2C wires and the module\'s power.',
  },
  intro: 'TI\'s INA226 and INA231 look the same to the bridge; the page tells which answered by the INA226\'s ID.',
  shuntFullScaleV: 0.08192,
  shuntVPerCount: 2.5e-6,
  busVPerCount: 1.25e-3,
  powerSteps: 25,
  calConstant: '0.00512',
  vdd: '2.7-5.5 V',
  voltagePins: 'on IN+, IN− and the bus pin alike',
  limits: { INA226: { v: 36, beyond: '40 V breaks it' }, INA231: { v: 28, beyond: '30 V breaks it' } },
  busHow: 'is measured on its own pin (VBUS, printed VBS on the blue INA226 board), 1.25 mV a count, up to 36 V on an INA226, 28 V on an INA231.',
};

// TI's INA219 (SBOS448G): no ID; atiic's check, after the TI chips with
// one. Its power-on configuration kept: the shunt +/-320 mV (PGA /8) at
// 10 uV a count, the bus read at IN- in 4 mV counts; IN+ and IN- -0.3 to
// 26 V (Absolute Maximum Ratings, 7.1), VS 3 to 5.5 V (Pin Functions)
export const INA219_FAMILY = {
  name: 'INA219',
  Driver: Ina219,
  async find(bus, address) {
    return (await Ina219.chip.identify(bus, address)) ? 'INA219' : null;
  },
  notFound: {
    title: 'No INA219 answers',
    detail: 'Nothing at 0x40-0x4F looks like an INA219 (an INA226 or INA231 has a page of its own): check the four I2C wires and the module\'s power.',
  },
  intro: 'TI\'s INA219 has no ID to read: the page knows it by bits its datasheet fixes.',
  shuntFullScaleV: 0.32,
  shuntVPerCount: 10e-6,
  busVPerCount: 4e-3,
  powerSteps: 20,
  calConstant: '0.04096',
  vdd: '3-5.5 V',
  voltagePins: 'on IN+ and IN−, the bus voltage read at IN−',
  limits: { INA219: { v: 26, beyond: '26 V is its absolute maximum' } },
  busHow: 'is read at IN−, the load\'s side of the shunt (no pin of its own), 4 mV a count, up to 26 V.',
};
