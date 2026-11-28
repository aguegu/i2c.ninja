// The USB bridges we know, the MCP2221A breakout first (the user, 2026-11-28:
// the most globally acquirable; first is enough, no 'recommended'), then
// WCH's CH347F EVT: each one run on our bench, drawn from the board
// itself (atiic's cheatsheets, public/dongles/) and its chip's datasheet.
// site: whether this site runs on it; effort: how hard the board is to find
// your way on, by its pins, 1 (easy) to 5 stars, and why; look: how to
// recognise one; search:
// the words that find it in a shop. No shop links: the boards come from
// many sellers under many names.
export const ATIIC_DOCS = 'https://github.com/aguegu/atiic/blob/main/docs';

export const DONGLES = [
  {
    id: 'mcp2221',
    name: 'MCP2221A breakout',
    kind: 'USB to I2C / UART / GPIO, over HID',
    sheet: '/dongles/mcp2221-breakout.svg',
    alt: 'The MCP2221A breakout, USB-C down: its two 6-hole rows, each pin\'s job, the STEMMA QT socket, the Vlogic jumper on the back',
    site: true,
    effort: 2,
    effortWhy: 'its header pins come loose, to solder on yourself (few modules have its STEMMA QT / Qwiic socket); then two labelled rows of 6, the four wires SDA, SCL, GND and 3V, nothing to set',
    look: [
      'A small black board, about 27 x 18 mm with its USB-C socket',
      'Two rows of 6 holes: RX, TX, G3, G2, G1, G0 and 5V, GND, 3V, R\u0305, SCL, SDA (its header pins come loose, to solder on)',
      'A STEMMA QT socket (JST SH, 4 pins) marked I2C at the end away from the USB-C, two gold-ringed holes beside it',
      'MCP2221 printed by a small square chip marked 2221A',
    ],
    search: 'MCP2221A breakout USB to I2C',
    note: 'Pick MCP2221 in Connect\'s menu (▾): the browser reaches it over WebHID, not WebUSB. Each transfer is a few USB round trips of about 2 ms, fine for these pages. On Linux, Get started step 3 first (its kernel driver blocked). Its STEMMA QT socket is the same I2C bus, at 3.3 V.',
    doc: `${ATIIC_DOCS}/mcp2221.md`,
  },
  {
    id: 'ch347f',
    name: 'CH347F EVT (WCH)',
    kind: 'USB to two UARTs / I2C / SPI / JTAG / I/O, high speed, all at once',
    sheet: '/dongles/ch347f-evt.svg',
    alt: 'WCH\'s CH347F evaluation board, USB-B down: its seven headers pin by pin, each pin\'s role and its I/O name, the three jumpers, the EEPROM and flash on its buses',
    site: true,
    effort: 3,
    effortWhy: 'seven headers and three jumpers, but no modes to set, and its cheatsheet names every pin and jumper',
    look: [
      'WCH\'s own blue board with a USB-B socket, "CH347F-EVT-R0-1v0" printed by it',
      'Headers marked P2 and P3 (UART0, UART1), P4 (SPI), P5 (I2C), P6 (JTAG), jumpers JP1, P7, P8',
      'A square CH347F chip (28 pins), an 8 MHz crystal, a 24C02 EEPROM and a W25Q16 flash',
    ],
    search: 'WCH CH347F EVT evaluation board',
    note: 'No modes: I2C, SPI, two serial ports and eight I/O lines at once. JP1 on its bottom pair (3V3 to VIO). Its I2C is on UART1\'s flow-control pins, switched on when the site opens it; its SPI (to 60 MHz) and eight I/O lines drive displays in atiic. The board\'s EEPROM answers at 0x50.',
    doc: `${ATIIC_DOCS}/ch347.md`,
  },
  {
    id: 'ch347t',
    name: 'LXC-CH347 (CH347T)',
    kind: 'USB to UART / I2C / SPI / JTAG, high speed',
    sheet: '/dongles/ch347t-lxc.svg',
    alt: 'The LXC-CH347 board, USB-C down: its two 16-pin rows, each pin\'s silkscreen, back label and role in mode 1, the mode switch',
    site: true,
    effort: 3,
    effortWhy: '32 pins named for every mode at once, several on the same chip pin (the UART0 and JTAG headers repeat SPI and I2C), and a mode switch',
    look: [
      'A purple board with a USB-C socket',
      'Two rows of 16 pins, in groups printed UART1, UART0, SPI, JTAG, I2C',
      'A two-way switch, S1 and S2, that picks the mode',
      'A CH347T chip (20 pins), an 8 MHz crystal, IO0 to IO7 printed on the back',
    ],
    search: 'CH347T USB to UART I2C SPI JTAG module',
    note: 'Mode 1 (S1 on, S2 off). Faster than a CH341 (high-speed USB), and every byte\'s ack comes back, so a refused write is caught. Its SPI (to 60 MHz) and I/O lines drive displays in atiic.',
    doc: `${ATIIC_DOCS}/ch347.md`,
  },
  {
    id: 'ch341t',
    name: 'CH341T "2-in-1"',
    kind: 'USB to I2C / TTL',
    sheet: '/dongles/ch341t-2in1.svg',
    alt: 'The CH341T 2-in-1 bridge drawn to scale, USB down: its 6-pin header with each pin in I2C and TTL mode, the two jumpers, the crystal and LEDs',
    site: true,
    effort: 1,
    effortWhy: '6 pins: the four wires are the header\'s SDA, SCL, GND and VCC',
    look: [
      'A small blue board, about 35 x 18 mm, a USB-A plug on one end',
      'A 6-pin header on the other: RXD, TXD, SDA, SCL, GND, VCC',
      'A yellow jumper marked TTL / I2C and a green one marked 3.3 / 5V',
      'A CH341T chip (20 pins), a 12.000 crystal, two LEDs marked TNOW and RDY',
    ],
    search: 'CH341T 2-in-1 module USB to I2C TTL',
    note: 'The one this site was built on (the sensor pages\' wiring drawings show the MCP2221A breakout now; the same four wires go to this header\'s SDA, SCL, GND and VCC). Jumpers: yellow on I2C, green on 3V3.',
    doc: `${ATIIC_DOCS}/ch341.md`,
  },
  {
    id: 'ch341a',
    name: 'CH341A "V357"',
    kind: 'USB to UART / I2C / SPI',
    sheet: '/dongles/ch341a-v357.svg',
    alt: 'The CH341A V357 bridge, USB down: its 2x8 header and two 10-hole rows, each hole\'s chip pin and role, the jumpers, the crystal and regulator',
    site: true,
    effort: 2,
    effortWhy: '36 holes, a 2x8 header and two rows of 10; I2C on the header among them',
    look: [
      'A blue board with a USB-A plug, "V357" printed by the chip, "LC Technology" on the back',
      'A 2x8 header: GND, RXD, TXD, VCC, GND, SCL, SDA, VCC beside MISO, MOSI, SCK, CS2, CS1, CS0, GND, VCC',
      'Two rows of 10 holes along its sides, named on the back',
      'A CH341A chip (28 pins), a 12.0M crystal, an AMS1117 3.3 V regulator, jumpers marked 3V3 / 5V and I2C/SPI / UART',
    ],
    search: 'CH341A V357 USB to UART IIC SPI TTL',
    note: 'Jumpers on 3V3 and I2C/SPI; I2C is on the header\'s SCL and SDA. Its SPI and D0 to D7 drive displays in atiic.',
    doc: `${ATIIC_DOCS}/ch341.md`,
  },
];

// side by side; a row's cells in DONGLES' order
// out of five: room above the CH347T for boards with more on them (WCH's
// evaluation kits, the most powerful and the most to find your way on)
export const STARS = (n) => '\u2605'.repeat(n) + '\u2606'.repeat(5 - n);
export const EFFORT = ['', 'easy', 'moderate', 'harder', 'hard', 'hardest'];

export const COMPARE = [
  { label: 'Difficulty', cells: DONGLES.map((d) => `${STARS(d.effort)} ${EFFORT[d.effort]}`) },
  { label: 'On this site', cells: ['yes, every page (Connect ▾, MCP2221)', 'yes, every page', 'yes, every page', 'yes, every page', 'yes, every page'] },
  { label: 'USB', cells: ['full speed (12 Mbit/s), USB-C, HID', 'high speed (480 Mbit/s), USB-B', 'high speed (480 Mbit/s), USB-C', 'full speed (12 Mbit/s), USB-A', 'full speed (12 Mbit/s), USB-A'] },
  { label: 'I2C', cells: ['46.5 to 400 kHz', '20, 100, 400, 750 kHz', '20, 100, 400, 750 kHz', '20, 100, 400, 750 kHz', '20, 100, 400, 750 kHz'] },
  { label: 'SPI', cells: ['no', 'yes, up to 60 MHz', 'yes, up to 60 MHz', 'no', 'yes'] },
  { label: 'Digital I/O lines', cells: ['4: G0, G1, G2, G3 (not on this site yet)', '8: IO0 to IO7', '5: IO2, IO4, IO5, IO6, IO7', 'none', '8: D0 to D5 in and out, D6 and D7 in'] },
  { label: 'Serial port', cells: ['beside I2C, always', 'two, beside I2C and SPI, always', 'beside I2C and SPI, always', 'instead of I2C (yellow jumper on TTL)', 'instead of I2C/SPI (jumper on UART)'] },
  { label: 'Voltage', cells: ['3.3 V (Vlogic on 3, as sold) or 5 V', '3.3 V (JP1)', '3.3 V', '3.3 or 5 V (green jumper)', '3.3 or 5 V (jumper)'] },
];
