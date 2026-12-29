# Releases

## 2.5.32

- Awesome Dart: not only tilting games, nor only one sensor.

## 2.5.31

- **Awesome Dart in short**: one line an app.

## 2.5.30

- **games.i2c.ninja in Awesome Dart**, on the Dart page.

## 2.5.29

- **Awesome Dart** on the Dart page: a list of the apps made for it, Meshmass
  Egret the first.

## 2.5.28

- **Meshmass Egret on the Dart page**: a link to <https://egret.i2c.ninja>, the
  plane flown by a Dart.
- **Get started's check names the chips**: the probe moved there from the Dart
  page, one button for both, any bridge; linked from the Dart page and Devices.

## 2.5.27

- **Dart's 3D view turns as the real one does**: connect on the page, and any
  accelerometer and gyro on its bus are fused into its attitude, as on the
  attitude page. *Set straight* takes the gyro's offset and the heading anew;
  the sensor's board pulled off comes off in the view too.

## 2.5.26

- **The MPU-6500's axes beside Dart's 3D view**: X, Y and Z as its board has
  them printed, turning with it, in the charts' colours; a line on what they
  mean for its readings.
- The display connector's pin names off the board in that view: it isn't
  soldered yet.

## 2.5.25

- **The sensor's board with its print and its gold** in Dart's 3D view: the
  pins' names, the MPU-6500's axes. Dart's underside as the designer's picture
  has it: the frames round the pins, the battery's pads, *CR2032* by the edge.

## 2.5.24

- **Dart's 3D view without the chip's name** on the board; *i2c.ninja* stays.

## 2.5.23

- **Dart's 3D view with its print and its gold**: the boards black, as they
  are, with bare pads that glint as the board turns, the antenna, and the pins'
  names in white. The top is traced from the designer's picture, the holes are
  the model's (`scripts/dart-marks.json`; `board-mesh.py --marks`). The sensor's
  board has only its holes' pads so far.

## 2.5.22

- **Dart's LED**: red in the 3D view, as it is (the design model has it
  green), and named; the page says what it shows: blinking while Dart waits for
  a connection, on while Bluetooth is connected.

## 2.5.21

- **Dart's 3D view goes full screen**, by the button in its corner, its names
  larger there; on a phone, a drag then turns the board any way.

## 2.5.20

- **The names in Dart's 3D view at its sides**: each underlined, the line
  going on to its part, in orange. The display's connector isn't named: it
  isn't soldered yet.

## 2.5.19

- **The parts named in Dart's 3D view**: the sensor, the magnetic and display
  connectors, the button, the power switch, USB-C, the coin cell, each with a
  line that follows it as the board turns.

## 2.5.18

- **Dart's page names its designers**, Weihong Guan and Zeyuan Yan; the 3D
  view's boards a darker grey.

## 2.5.17

- **Dart's 3D view with its sensor and its cell**: the MPU-6500's board
  snapped on to the magnetic connector, *Take off the sensor* to see how it
  joins, and a CR2032 in the holder underneath (drawn to IEC 60086's size,
  20 x 3.2 mm). The boards are grey, not black as they are, so the dark
  parts show. The meshes are `scripts/board-mesh.py`'s: its `--cell` and
  `--place`.

## 2.5.16

- **Dart's board in 3D on its page**: its design model, turned by a drag or
  the arrow keys, *Other side* for the coin cell's holder underneath. Drawn
  by the browser's own WebGL (`BoardModel.vue`, no 3D library) from a 249 KB
  mesh made of the board's STEP file by `scripts/board-mesh.py`, fetched
  only as the view nears; without WebGL the page keeps its text alone.

## 2.5.15

- **The Dart page probes its sensors**: *Connect and probe* scans the bus,
  then asks every chip i2c.ninja knows that can sit at each address that
  answered whether it's that chip, by its own ID (atiic's identify, or its
  ID register against its WHO_AM_I), and links each one found to its page.
  An address that answers with no ID matching lists the chips that can live
  there. It only asks for IDs: no setting on any chip is changed. On a Dart
  over Bluetooth, an MPU-6500 at 0x68 and a BMP280 at 0x76, in 0.3 s.

## 2.5.14

- **An IMU with a large bias calibrates**: an MPU-6500 reading 1.34 g at
  rest, flat on the desk, was turned away ("not near 1 g: is something
  pressing on it?"), the chip that needs calibrating most. A position now
  counts as still when the gyro and |a| hold steady through it (|a| varying
  under 0.05 g), wherever |a| sits; a reading outside 0.5-1.5 g is called a
  wrong range or a broken chip, and one beyond the datasheet's 1 ± 0.15 g is
  said ("calibration takes that off") and recorded all the same. The face
  check leaves room for the bias too (the up axis 0.5 g or more, the others
  0.45 g or less, was 0.8 and 0.3), so every face of such a chip is told.

## 2.5.13

- **A sensor's gap seen however far down the page one is**: while it
  doesn't answer, an amber glow round the whole browser view, fading towards its centre, its tag at
  the bottom ("MPU-6500 not answering"); it covers nothing, takes no clicks,
  and goes when the sensor answers; in full screen too (a
  chart or a drawing taken full screen). The note at the top still says what's
  going on.

## 2.5.12

- **The charts made from the readings break their lines at a gap too**:
  Attitude and Nine-axis (roll, pitch, yaw), Height, Compass, Magnetism and
  Acceleration's |a| drew a straight line across a sensor's gap in 2.5.11
  (they keep their own series, which the gap didn't reach). The sampler's
  gap now goes to them too (useSources' onGap).

## 2.5.11

- **The MPU pages ride out a sensor that stops answering**: a wire pulled,
  or a magnetic connector parted (Yan's Dart joins its MPU-6500 by magnets:
  the bus and the sensor's power part together, 0.5-5 s a break). Before,
  the first failed read ended the session ("Reading the MPU-6500 failed",
  disconnected). Now the readings stop, a note says the chip isn't
  answering, the charts break their lines there (no line drawn across the
  gap), and when it answers again the chip is set up again with the page's
  scales (it restarts reset) and the readings carry on; the status line
  counts the gaps. Unplugging the bridge is still a failure.
- **The physics and algorithm pages too** (Acceleration, Rotation,
  Magnetism, Pressure, Attitude, Nine-axis, Compass, Height): an MPU there
  is read with the same option; the sampler posts a gap (no readings
  through it) and carries on when the chip answers, a note in the source
  bar, the charts' lines broken. The filters don't integrate across it
  (Attitude, Height already skipped steps over 0.1 s; Rotation's angles now
  skip steps over 250 ms, which added the first reading back times the
  whole gap). Host test `sampler` (a fake MPU-6500 parted and rejoined).
- **atiic 1.9.5** (from 1.9.3): the MPU drivers' `recovery` option
  (1.9.4), and a Dart that doesn't answer reported as such, not as
  node-usb's "borrowed" error.

## 2.5.10

- **atiic 1.9.3** (from 1.9.1): Dart's connect checks the device for
  Dart's bulk endpoints before using it, so another firmware on Dart's USB
  ID is refused with "not a dart: no bulk endpoint 1 OUT and IN on
  interface 0" instead of the browser's "The specified endpoint is not
  part of a claimed and selected alternate interface". 1.9.2 (a CH347 by
  its serial number) comes along; nothing here uses it yet.

## 2.5.9

- **A new icon**: [Sensor](https://iconscout.com/icons/sensor) by
  [Notive Studio's](https://iconscout.com/contributors/notivestudios) on
  [IconScout](https://iconscout.com), as the favicon, the app icons and in
  the header before the name; credited in the footer, the README and
  `CREDITS.md`. Every size made from its SVG by `scripts/icons.py` (the
  favicons as it is, the app icons on the site's light background).

## 2.5.8

- **Get started links the Dart page**: a Dart, our wireless bridge, connects
  over Bluetooth, and its setup has lived on the Dart page since 2.1.0;
  Get started now says so in its intro, with the link (it had none).

## 2.5.7

- **A new page: the INA219** (`/ina219`; the user: "add the INA219 to
  i2c.ninja"), TI's current and power monitor on the blue "INA219 DC
  Current Sensor" module: bus voltage, current, power and the energy meter,
  on atiic 1.9.1's new driver. Its figures from its datasheet (SBOS448G):
  the shunt ±320 mV in 10 µV steps, the bus read at Vin− in 4 mV steps up to
  26 V, its own calibration (0.04096), power in 20 current steps; about
  3.2 A with its R100. It has no ID: the page knows it by bits the datasheet
  fixes, and says so when the chip's math overflows. Tried on r8845's
  CH347F EVT (the user: "it works").
- **Its wiring drawing**, traced from the module's photo at its pin pitch,
  kept simple (the user: "we would just use the 2.54 pins for wiring. in+
  to supply and in- to load"): on the header's pins the supply's + to Vin+,
  Vin− to the load's +; the grounds on a breadboard's − rail.
- The INA226 and INA231 pages and the INA219's are one page fed a chip's
  figures; the LM75 page no longer takes an INA219 for an LM75 (atiic's
  LM75 check accepts one).

## 2.5.6

- **Blog: "Deaf for as long as the test ran"** (the user: "write a blog
  post about the first Zephyr PR for i2c.ninja"), a note for 2026-12-04:
  Weihong's first pull request to Zephyr, merged that day. A Bluetooth
  dongle deaf after a Direct Test Mode test for exactly as long as the test
  ran, the stopped counter behind it, the twelve-line fix and its review.
  Its comic banner and link preview.

## 2.5.5

- **The INA226's VBS tied to IN− by a short jumper wire** (the user:
  "connect vbus and in- with a short jumper wire"), soldered across the two
  pins: VBS's long lead to the breadboard is gone. The four holes on the
  module's right side are drawn evenly and symmetric about its middle, the
  shunt centred between the pads.
- **The INA231's load powered from the breadboard** (the user: "let's do
  the same to the ina231 svg"), as the INA226's in 2.5.4: IN− into the
  rail's + row, the load's + from it; Bus still to the IN− pad. The pages'
  alt text, steps and caption say so.

## 2.5.4

- **The MCP2221A slate** (the user: "by making mcp2221A white would make it
  hard to identify"): 2.5.3's white board read as paper; the black before
  it too dark. Now slate grey with white silk, in every wiring drawing and
  its pin sheet.
- **The INA226's load powered from the breadboard** (the user: "the extra
  wire between load and ina226 is not helping. let's power the load from
  the breadboard"): the rail's + row is the load's supply. IN− and VBS each
  into a hole of it, the load's + from it, its − into the − row; the
  supply above the module, its + straight to IN+. No second lead to the
  load. The page's alt text and steps say so.

## 2.5.3

- **The MCP2221A drawn light** (the user: "the background looks too dark"):
  the breakout in every wiring drawing and its pin sheet
  (`/dongles/mcp2221-breakout.svg`) is now a pale grey-blue board with dark
  silk, not near-black.
- **Every wiring drawing centred** (the user: "most of them got a blank
  left and a crowd right"): the MCP2221A is shorter than the CH341T it
  replaced, so the drawings kept the old width and a gap under the heading.
  Each drawing now sits in the middle, just under its heading. The GND
  wire's bend sits beside the bridge now, not out at the module, where it
  hid pin names (AS7341, BMX055, CHT8305C, HTU21D, LM75, AGR12 and
  others). The BMX055's and LM75's captions no longer run over a plug.
- **The INA231's grounds on a breadboard**, as the INA226's in 2.5.2: the
  module's other Gnd, the supply's − and the load's − each into a hole of
  the rail's − row, no wires joined in the air. The page's alt text and
  caption say so.
- **The INA226's header**: its pin names on the module, level with each
  pin, a pin and a plug on each one used, as on the GY-521; VBS its own
  lead to the load's +.

## 2.5.2

- **The INA226's grounds on a breadboard** (the user: "the supply and load
  negative wire is still hanging on the air"): 2.5.1's drawing joined the
  supply's and load's minus in the air and then into the GND wire between
  the boards. Each board has one GND pin, so the grounds now meet on a
  breadboard's power rail drawn below them: the bridge's GND, the module's
  GND, the load's minus and the supply's minus, each its own wire into its
  own hole of the − row. The page's alt text and its "One ground" step say
  so.

## 2.5.1

- **The INA226's wiring drawing redrawn for the MCP2221A** (the user: "the
  ina226 wiring guide needs some fixing"): it was the CH341T's converted,
  its GND bent into the old path, crossing 3V at the module's pins and
  hiding VCC's name, the ground return joining beside the bridge's pins,
  the CH341T's empty width kept. Now SDA, SCL and 3V to VCC straight, GND
  up a column between the boards hopping 3V's wire, the return joining at
  its foot, the drawing as wide as what's in it; and a note on VBS (the
  chip's VBUS, the bus voltage it measures) and ALE (its ALERT, an
  open-drain alert output, left free). Its generator is ch32v00x's
  `mcp2221-ina226.py`.
- The CH347F EVT's cheatsheet notes its GPIO interrupts (WCH's DLL; not
  used yet).

## 2.5.0

- **Microchip's MCP2221A as a bridge**, over WebHID (atiic #1.9.0; the
  user: "it is a new bridge"): Connect's menu (▾) gains **MCP2221 (USB
  HID)**, the browser's HID chooser filtered to 04d8:00dd; read on the
  page itself (no WebHID in a worker), as a Dart over Bluetooth; every
  page, the single-sensor ones and those on `useSources`; unplugging it
  noticed; its own error wording, and an empty USB chooser points to the
  menu entry. Calibrations kept as "any MCP2221" (no serial number).
- **The MCP2221A breakout first among the bridges** (the user: "more
  globally acquirable"), on Bridges, its side-by-side table and Get
  started: its card (2 stars: its pins to solder on), its cheatsheet
  (`/dongles/mcp2221-breakout.svg`, from the breakout's open design),
  named by its chip, not its maker (search for the chip).
- **Get started for every bridge**: step 1 a Chromium browser (WebHID for
  the MCP2221A, on a computer; WebUSB for the CH347 and CH341, also
  Android); step 3 per platform: on Linux the kernel's hid-mcp2221 blocked
  and a hidraw rule (tried on our bench), on Windows no Zadig (its
  datasheet: standard drivers), on Android not at all (no WebHID); a card
  and a wiring drawing for each of the five bridges, the CH341A V357's new
  (lying as the CH341T's).
- **Every sensor page's wiring drawing with the MCP2221A breakout** in
  place of the CH341T (33 drawings): SDA, SCL and 3V keep their wires, GND
  from its row; the AGS2602 on Vlogic 5 and the 5V pin (its manual: 5 V,
  pulled up to it); titles and notes per drawing (four titles that named
  the wrong module fixed); the pages' alt texts and captions.
- **Search**: the MCP2221A in Bridges' and Get started's titles and
  descriptions, the site's keywords (with WebHID), the default
  description, the README; `/mcp2221` and `/mcp2221a` lead to Bridges.

## 2.4.8

- **The Pressure page reads any barometer** (`/physics/pressure`; a BMP280
  board read "nothing at 0x77 or 0x76 reads as one" there): a BMP280 or an
  SPL06, on `useSources`; its text for both chips from their datasheets
  (the BMP280's relative accuracy at 700-900 hPa, its 1.5 Pa/K); the Mode
  select left to the SPL06's page; the BMP280 listed on Physics.

## 2.4.7

- **The drop timer's second witness** (`/physics/acceleration`): a
  barometer on the bus, if there's one (`useSources` takes optional
  quantities), measures the fall from the pressure held before it against
  the pressure lying still after it, with its own ±, beside ½ g t²;
  `?fake=drop` every 5 s, still 2 s after each landing.

## 2.4.6

- **Height from pressure and acceleration** (`/algorithms/height`, a new
  algorithm page; the user, on a 10-axis board: "is there any combined page
  we can work out?"): a barometer and an accelerometer fused by a
  third-order complementary filter (height, climb, and the accelerometer's
  offset learned; one time constant τ, 1 s to begin with, a slider), the
  accelerometer turned into the room's frame by Mahony's attitude first;
  tiles, the barometer against the fused height, the accelerometer alone
  on its own chart (it runs away; under it, live, ½ · b · t² from the offset
  learned, beside what it shows: the user, "add the note"), the climb, the
  formula with live values.
  `lib/height.js` with host tests: on a simulated 1 m lift with a BMP280's
  noise (13 cm) the fused height within 3 cm RMS, the offset learned.
- **Barometers as a quantity** (`lib/sources.js`): the BMP280 in normal mode
  at 8 times (a result every 20 ms), the SPL06 at its sports mode.
- **?fake=lift**: the fake bridge lifted 1 m and back every 6 s, its
  accelerometer with a 0.02 g offset, and a fake BMP280 at 0x76 whose raw
  counts atiic's own compensation turns back into the lift's pressure.
- atiic #1.8.22 (`Bmp280.compensate` on the class; its normal mode starting
  at 8 times, which first timed out on the user's board).

## 2.4.5

- **BMP280 measuring continuously** (the user: "then we could expose this
  option on i2c.ninja"): a Measuring choice beside Oversampling, one at a
  time (forced, 4 a second, as before) or continuously (its normal mode,
  the shortest standby, 0.5 ms): the page reads each result at the chip's
  own pace, up to 166 a second at ×1, about 26 at ×16 (its datasheet's Table
  14); the rate shown while it runs. atiic #1.8.20 (`Bmp280`'s normal mode).

## 2.4.4

- **BMP280 wiring, straight wires**: the module drawn turned round (its
  labelled face as in the photo, 180 degrees in its plane), so its SDA,
  SCL, GND and VCC meet the CH341T's header in the same order: four
  straight wires where three crossed (the user: "we could flip the sensor
  instead of reverse all the wires").

## 2.4.3

- **BMP280 page** (`/bmp280`, also `/gy-bmp280`): Bosch's barometer live,
  air pressure and temperature with their charts, the datasheet's five
  oversampling settings to pick (Table 4, with each one's steps, noise and
  measurement time from Tables 4, 8 and 13), one measurement at a time four
  times a second; how it's read, and its settings from Bosch's datasheet
  (BST-BMP280-DS001, revision 1.26). The purple GY-BMP280 board's wiring
  (`setup-bmp280.svg`, its labelled face traced from the user's photo; SDO
  left free: 0x76). atiic #1.8.19 (its new `Bmp280`).

## 2.4.2

- **A drop timer** on Acceleration and gravity (`/physics/acceleration`): a
  fall is the stretch where |a| is below 0.5 g, its start and end
  interpolated between the readings either side; its height h = ½ g t², with
  a ± from the readings' largest gap; the landing's peak |a|; the last drop
  large, the four before it in a table. Dips under 80 ms (bumps) and
  stretches over 3 s are not drops.
- **?fake=drop**: the fake bridge dropped 0.45 s (about 1 m) every 3 s,
  landing at 3 g, for testing it.

## 2.4.1

- **Acceleration and gravity** (`/physics/acceleration`): an **|a| chart**,
  √(x² + y² + z²) from the calibrated readings: 1 g at rest however it's
  tilted, more when shaken, toward 0 g in free fall. Its scale starts at 0
  (LiveChart's new `fromZero`), so a drop shows as a dip to 0 between 1 g and
  the landing's spike; the caption gives the height from the dip's length,
  h = ½ g t².

## 2.4.0

A new minor: calibrations kept per sensor, across visits, and a page for them.

- **My sensors** (`/my-sensors`): the IMUs you calibrated, each kept with the
  USB-to-I2C bridge it's wired to, in this browser (localStorage, across
  visits): the chip, its address and the bridge; when; the accelerometer's
  offset and scale and the gyro's offset per axis; Calibrate again, Forget.
  In the footer under Get started.
- **Calibrations kept per sensor on its bridge**: keyed by the bridge (a
  Dart's chip ID, over USB or Bluetooth; a CH347F's USB serial; any CH347T or
  CH341, whose units look alike), the chip and its I2C address
  (lib/bridge.js, lib/calibrationStore.js). Was one per chip type, for the
  browser tab.
- **Always applied**, no switch: on the MPU page and now the physics and
  algorithm pages (Acceleration, Rotation, Attitude, 9-axis...), the
  accelerometer's offset and scale and the gyro's offset taken off every
  reading of the sensor they were saved for; nothing saved, readings pass as
  they are. "your calibration applied (MPU-6500 on Dart-8346)" by the
  controls, linked to My sensors.
- **A hint to (re)calibrate**: an MPU held still reading more than 0.05 g from
  1 g (gravity is always 1 g): "the saved calibration doesn't fit it" or "it
  hasn't been calibrated", linked to the Calibration tab.
- **The Calibration tab:**
  - positions record on in-spec chips: |a| may be 0.3 g from 1 g while still
    (was 0.15; the MPU-6500's datasheet allows 1 ± 0.154 g), and the tab says
    why it waits (still moving, or |a| far from 1 g), on a status of fixed
    height so nothing jumps;
  - the axis lines scale to fit the module (10×, 5×, 2× or to scale);
  - the board drawn on a level table, its arrow labelled +x and turned toward
    the viewer;
  - "Save for this sensor", saying where it's kept; before saving over a
    kept one, kept, new and the change per value, and "Save over the kept
    one".
- **?fake=still**: the fake bridge flat and not moving, for testing.

## 2.3.13

- **Search descriptions** name the new kinds: the home page (compass, air
  quality, spectrum), the devices page (air quality, light, spectrum) and
  the physics page (motion, air, light, electricity); the site's keywords
  the sensor kinds and Web Bluetooth.
- **Device groups**: Air says air quality (VOCs, CO₂ equivalent), Light
  spectrum and proximity.

## 2.3.12

- **The spectrum of light** (`/physics/spectrum`): a new physics topic on the
  AS7341. Its eight bands and the near infrared as one live shape, each bar a
  share of the strongest visible band; up to four spectra held and named to
  compare. What light is made of (wavelength, a photon's energy E = hc/λ);
  lamps each with their own spectrum (daylight, a filament and Wien's law, a
  white LED's blue peak and phosphor, a screen's three primaries); objects
  coloured by what they reflect (a leaf's red edge, two whites alike to an
  eye); infrared; things to try with nothing but what's around.

## 2.3.11

- **Current, voltage and power** (`/physics/electricity`): a new physics
  topic on the INA226 or INA231. Voltage, current, power and the load's
  resistance (R = V / I) live, half a minute of current charted; charge,
  current, voltage and resistance; Ohm's law with your own V-I graph (add a
  point per resistor or supply, a line fitted through the origin, its slope
  the resistance); how the shunt measures a current; power and energy
  (mWh, mAh) summed; things to try: series, parallel, an LED, a stalled fan.
- **Distance topic**: the VL6180X off its device list (its 10 cm don't fit
  a page about motion); its own page `/vl6180x` stays.

## 2.3.10

- **INA226** (`/ina226`) and **INA231** (`/ina231`): a page each for their
  boards, the INA226's eight pins in a row (IN+, IN-, VBS, ALE, SDA, SCL, GND,
  VCC) and the INA231's 7-pin header, on one shared page underneath (the two
  chips alike from the master's side). Each says which chip answered, by the
  INA226's die ID, and takes its voltage limit (36 V, or 28 V).
- **The INA226's wiring drawing**, the blue board from its front: the four
  I2C wires straight, a supply and a load above it (supply + to IN+, IN- to
  load +, load - to supply - and GND), VBS tied to IN-, an arrow on each IN
  wire for the current's direction.
- **The footer**: the devices over four of its seven columns, near even in
  height: Motion with Body, Air over two columns with Electricity under it,
  Light alone; about 150 px shorter on a wide screen.

## 2.3.9

- **VL6180X** (`/vl6180x`, also `/vl6180`): ST's close-range time-of-flight
  sensor: the distance to 100 mm as a number and a gauge, "nothing in
  reach" said plainly rather than a number, its distance over time, its
  ambient light; how it times its light and the start-up settings it needs
  (ST's AN4545). A note that our board's light sensor reads 0 in every
  setting (its unmarked chip perhaps a VL6180, ranging only). Its wiring
  drawing, the black board from its back. On the distance topic beside the
  VL53L1X. atiic 1.8.15.

## 2.3.8

- **AS7341: its LED** switchable on its page (off, 4, 8, 12 or 20 mA: the
  chip drives the black AS734x board's white LED, whose rating isn't
  printed, so the page stays low), set between readings; atiic 1.8.14's
  `As7341.led()`.
- **AS7341: the bands over time**, a small chart each, titled by band and
  wavelength: eight spectral neighbours can't be told apart by colour alone.
  The band colours are tokens in `style.css` (`--band-f1` to `--band-f8`,
  light and dark), the spectrum's bars on them too.
- Its status line shortened, the settings cog back beside the controls.

## 2.3.7

Two light sensors, and the colour page reads either colour sensor.

- **TCS34725** (`/tcs34725`, also `/tcs34727`, `/tcs3472`): ams's colour
  sensor and its 1.8 V-I2C twin: clear, red, green and blue counts with
  their tint, its integration and gain. Its board's white LED, lit unless
  its LED pin is low: a note on when to turn it off (a screen, a lamp) and
  how (GND, a microcontroller's pin, a Dart's PB12).
- **AS7341** (`/as7341`): ams's spectral sensor, its eight bands drawn as a
  spectrum with Clear and NIR, its gain; a screen's red, green and blue to
  try. Its board's LED is the chip's own to drive: dark here.
- **Colour and light** reads a TCS34725 as well as a BH1745NUC, whichever
  answers, each with its own gains and pace; its screen test says to turn
  the TCS34725 board's LED off.
- **Wiring drawings** for the purple TCS34725 RGB Sensor board (its LED and
  sensor drawn) and the black AS734x board. atiic 1.8.13.

## 2.3.6

Four more sensors, each with its wiring drawing.

- **MAX30100** (`/max30100`): the MAX30102's elder, on the same pulse page
  now shared by both (its intro, board and light their own). Its LEDs at
  14.2 mA: a fingertip at half its 16-bit scale and a heartbeat ripple four
  times 7.6 mA's (measured). Its die temperature read once, on connecting:
  any write to its mode register spoils the next sample, which showed as a
  dip every 5 s.
- **SGP40** (`/sgp40`): Sensirion's VOC sensor, its raw signal every second
  (lower is more VOCs), its self test and serial on connecting; the VOC
  Index explained.
- **SGP30** (`/sgp30`): CO2eq and TVOC worked out on the chip, its raw H2
  and ethanol signals beside them, its first 15 s counted down.
- **AP3216C** (`/ap3216c`, also `/ap3216`): light as a level at four ranges,
  infrared, and proximity by its own IR LED, which needs feeding: the two
  pads on the CJMCU-3216's back bridged, or VLED to 3.3 V (not a logic pin).
- **Wiring drawings** for the purple MAX30100 board (its SCL printed SCT),
  the CJMCU-3216 (traced from Wolles Elektronikkiste's photo, its pads
  bridged), the GY-SGP30 and the GY-SGP40.
- The HMC5883L page points to the QMC5883L's, which many GY-271 boards
  carry. atiic 1.8.12.

## 2.3.5

Two more sensors, each with its wiring drawing.

- **QMC5883L** (`/qmc5883l`, also `/qmc5883`, `/gy-271`): QST's
  magnetometer, what most GY-271 "HMC5883L" modules carry now; ±2 gauss at
  50 Hz, the compass and hard-iron calibration as the HMC5883L's, and how to
  tell the two apart (0x0D or 0x1E). A magnetometer source too: the
  magnetism page, the compass and the 9-axis fusion find it.
- **OPT3001** (`/opt3001`): TI's ambient light in lux, as the eye sees it,
  with an everyday level beside the reading; 800 or 100 ms conversions; its
  exponent-and-mantissa result explained. On the colour and light topic.
- **Wiring drawings**: the blue GY-271 from its back turned half round, the
  purple CJMCU-3001 from its back; four straight wires each.
- Device descriptions keep "Earth's" capitalised; atiic 1.8.10.

## 2.3.4

- **SHT4x: its wiring drawing**, the purple SHT40 board from its back: SDA,
  SCL and GND straight, VCC to VIN, one pin past 3Vo (its regulator's
  output, left free); its two JST-SH sockets take a Qwiic or STEMMA QT cable
  instead. Every sensor page has its drawing now.

## 2.3.3

Five more sensors, with what their benches taught.

- **SHT4x** (`/sht4x`, also `/sht40`, `/sht41`, `/sht45`): Sensirion's fourth
  generation, its repeatability to pick, a reading a second.
- **HTU21D** (`/htu21d`): the SHT20's commands, measured in half the time;
  hold master on a Dart. Told from an SHT20 at 0x40 by its electronic ID.
- **HDC1080** (`/hdc1080`): TI's, by registers; once a second, TI's advice.
- **CHT8305C** (`/cht8305`): Sensylink's, its alert limits explained.
- **LM75 / LM75A** (`/lm75`): temperature and its thermal watchdog's limits,
  the chip picked (9 bits, 0.5 °C, or NXP's LM75A, 11 bits, 0.125 °C:
  nothing on the bus tells them apart). A hint to tie its A0-A2: left open,
  ours wandered to 0x49 and 0x4A for seconds at a time.
- **Wiring drawings** for the LM75 (CJMCU-75, its A0-A2 jumpers bridged),
  CHT8305C, HDC1080 and HTU21D boards, traced from their photos.
- **BMX055**: tie SDO1, SDO2 and CSB3 with PS (the drawing's wire from 3.3V
  taps all four): left floating, an address wanders, and readings or a
  calibration drop out. The calibration gauge counts an axis full at 90 % of
  the widest swing again.
- The humidity physics page finds all seven humidity sensors; atiic 1.8.8
  (the five drivers; the 0x40 checks never throw or claim another chip).

## 2.3.2

- **The attitude indicator on the home page**: a slide of its own in the
  carousel, banking, pitching and turning through north, its heading tape
  sliding along the horizon; a click to the 9-axis page.
- **"9-axis attitude and heading"**: the 9-axis page's new, shorter title, so it
  doesn't wrap in the menus and cards (its address stays `/algorithms/nine-axis`).
- **The footer's site map on one grid**: six columns on a wide screen (the
  devices three, then physics, algorithms with learn, get started with
  elsewhere), three on a tablet, every heading in line; about 40 % shorter. A
  phone still folds each group to its heading.

## 2.3.1

- **Moved pages forward cleanly for search engines.** The old addresses (`/setup`,
  `/dongles`, `/learn/imu` and its chapters) no longer say `noindex` beside the
  canonical link to their new pages: Google read the pair as mixed signals and
  reported them "Excluded by 'noindex' tag". Now an instant forward plus the
  canonical, which it treats as a permanent redirect. The 404 page keeps its
  `noindex`.

## 2.3.0

A third algorithm, **9-axis fusion**, and a reworked **attitude indicator**.

- **Attitude and heading: 9-axis fusion** (`/algorithms/nine-axis`): an
  accelerometer, a gyro and a magnetometer (one BMX055, or boards side by side)
  in Mahony's filter, the compass steering the heading only, so roll and pitch
  stay gravity's. The heading is magnetic north, quick as the gyro and drifting
  nowhere; held still, the filter learns the gyro's offset on all three axes.
  Zero, Calibrate with the gauge, and a switch to take the compass out and watch
  the heading creep. The numbers card works the compass's correction step by
  step; the yaw chart shows the gyro alone, the compass and the fused heading.
- **North on the views**: N, E, S and W on the glass box's floor and on "The
  floor, from above", an aircraft's N/E/S/W card on the heading indicator, and a
  heading tape along the attitude indicator's horizon, as in a glass cockpit.
- **The attitude indicator, reworked** (everywhere it shows): a roll scale in its
  own band round the face (10, 20, 30, 45, 60 and 90 degrees either side), an
  amber roll pointer reading against it, lane lines on the ground, the aircraft
  symbol see-through, and the pitch ladder to 70 degrees. On the fusion pages it
  and the heading indicator are larger (288 px), their marks easier to read.
- **Each chip read at its own pace**: a 10 Hz magnetometer no longer slows the
  accelerometer and gyro read beside it; its last reading repeats in between.

## 2.2.0

**BMX055** joins, Bosch's 9-axis module, and a new algorithm: a **tilt-compensated compass**.

- **A BMX055 page** (`/bmx055`): accelerometer, gyro and magnetometer in tabs,
  found by their chip IDs (0x19, 0x69, 0x13 on a CJMCU-900F). The wiring drawing
  shows the four wires and PS bridged to 3.3V (PS low or floating, the module
  answers nothing on I²C). A card on its **hard iron**: measured on our module,
  about 77 µT, twice Earth's level field here, so uncalibrated a heading only
  rocks about ±30° and never goes round; drawn to scale.
- **BMX055 on the physics pages**: a live source for acceleration, rotation,
  magnetism and the attitude algorithm. Its magnetometer is turned into the
  accelerometer's axes first (Bosch's datasheet, Figure 41).
- **A tilt-compensated compass** (`/algorithms/compass`): an accelerometer and a
  magnetometer (one BMX055, or two boards). The level-only and the compensated
  heading side by side, the live calculation step by step, charts comparing the
  two headings, the tilt and the dip, and the board in the room in 3D.
- **Magnetism**: a live chart of |B|, in violet; bring a magnet near and watch it
  climb.
- **A calibration gauge** for every magnetometer: a bar per axis for how far it
  has swung, and which way to turn the board next. An axis counts as full at 70 %
  of the widest swing, about 45° tilts each way.
- The magnetometer views drop "the board against the field": Earth's field isn't
  vertical, so drawing it straight down misled.

## 2.1.0

A page of its own for **Dart**, and a tour of the browser tech the site runs on.

- **Dart has its own page** (`/dart`): what it is — our wireless USB-to-I²C
  bridge over Bluetooth LE, still in development — and how to connect over
  Bluetooth and over USB, with the per-OS setup in tabs (Linux, Windows, macOS,
  Android, iPhone/iPad) like Get started. **Bluefy** links to its App Store
  page. Reached from the Bridges page and the footer.
- **Get started is back to the USB bridges alone.** The long Dart-over-Bluetooth
  section that sat between the numbered steps moved to the Dart page, along with
  the dart udev rule and the inline dart mentions — so a not-yet-shipping bridge
  no longer distracts someone setting up a real one.
- **About lists the browser features** i2c.ninja relies on, each linked to
  [caniuse](https://caniuse.com): WebUSB, Web Bluetooth, Fullscreen, Service
  Workers, Web App Manifest, Web Workers, Screen Wake Lock, Async Clipboard.

## 2.0.2

Two things for **Bluefy on an iPhone or iPad**:

- **Get started** spells out the iOS path — no built-in browser there has Web
  Bluetooth, so install a Web Bluetooth browser (Bluefy), turn Bluetooth on,
  and open the site inside it.
- **Full screen on iOS.** The full-screen button on every drawing and chart was
  hidden on iOS, which has no Fullscreen API; it now falls back to a fixed
  overlay that fills the viewport, so the button works there too.

Tested on an iPad with Bluefy.

## 2.0.1

**Reachable on an iPad.** The connect control appeared only where the browser
had WebUSB, so a Bluetooth-only browser (Bluefy on iPhone and iPad) saw just a
"no WebUSB" notice and could never reach a Dart. Now a page offers its Connect
button whenever *either* transport is present.

- **Connect where there's Bluetooth but no USB**: pages gate on
  `hasWebUsb || hasWebBluetooth`, not WebUSB alone. In a Bluetooth-only browser
  the Connect button opens the Dart over Bluetooth directly; the notice shows
  only when neither transport exists, and names a Web Bluetooth browser
  (Bluefy) for a Dart. **USB stays primary** everywhere it is available — the
  button opens a bridge, with the Bluetooth choice in the caret.
- **Get started** gains an **Over Bluetooth: a Dart** section: the Dart on a
  coin cell, the browsers with Web Bluetooth, and the `chrome://flags` toggle a
  Linux desktop Chrome needs (it keeps Web Bluetooth off by default).

## 2.0.0

**Dart over Bluetooth.** Every live page can now reach a Dart over Bluetooth
LE, not only a USB bridge — the same I2C sensors, no cable. The connect
control is the Connect button; where the browser has Web Bluetooth, a caret
beside it opens a menu to pick **USB bridge** or **Dart over Bluetooth**.

- **The bus over BLE**: atiic's Dart adapter speaks either transport (atiic
  1.8.2, `adapters/dart`); `src/lib/dongle.js` opens one through the Bluetooth
  chooser (`navigator.bluetooth`, darts by their `Dart-` name) as it does a
  USB bridge, with its own wording when it can't.
- **The IMU pages on the main thread over BLE**: the USB pages sample in a
  worker, but Web Bluetooth can't run in one, so the worker's core is now a
  shared sampler (`src/lib/sampler.js`) that a main-thread runner
  (`src/lib/mainSampler.js`) drives for a BLE Dart. The Dart's FIFO pump
  reads a period in one round trip, so the main thread keeps up. A Dart that
  drops is noticed (`gattserverdisconnected`).
- **Every sensor page** gets it through one connect control
  (`ConnectButton`, a split button with the Bluetooth choice in its
  dropdown), so the direct pages and the IMU pages alike offer Bluetooth with
  no per-page work.

Needs a browser with Web Bluetooth (Chromium: Chrome, Edge), over HTTPS or
localhost, and a Dart on BLE firmware (advertising as `Dart-XXXX`). The USB
path is unchanged.

## 1.9.0

Two Aosong sensors: the AGS2602 (TVOC) and the AGR12 (gauge pressure). The
AGR12 part went out first as 1.8.15 (commit fde008e); the user renumbered
it 1.9.0.

- **AGS2602 page** (`/ags2602`): Aosong's TVOC sensor live, found by its
  version's CRC at 0x1A, read every 2 s (its manual's sampling period) at
  100 kHz: the TVOC in ppb and its film's resistance, two ten-minute charts
  that mirror each other, and why (the hot metal oxide's resistance falls as
  VOCs reach it). A warm-up countdown from connecting (its 120 s; 30-60
  minutes after days unpowered), then its RDY bit. **It needs 5 V**: its
  drawing has the CH341T's jumper on 5V, ringed in red, GND straight across
  and VCC around the sensor (`ch32v00x/scripts/wiring/ch341t-ags2602.py`;
  `ch341t_dongle.draw()` takes `five_volt`). The Air group's blurb adds
  gases.
- **AGR12 page** (`/agr12`; `/agn12` and `/agp12` lead there): Aosong's
  gauge pressure sensor live, read at 20 kHz (its 2026 manual: 30 kHz at
  most). Its siblings, the AGN12 (vacuum) and AGP12 (both ways), work on
  the same page: one manual, the same pins and command. The page, the
  device list and the drawing name it AGR12 alone (the user).
- **Measured on our AGP12-040C** (a CH347T at 3.3 V, open to the room): at
  100 kHz 6 of 50 readings came back 25.5 kPa, wrong, with the check
  passing, 33 more failed; at 400 kHz none of 50 read; at 20 kHz 48 of 50
  read 0 or -0.1 kPa, the 2 the check refused skipped.
- **Never auto-detected**: nothing read tells it from an AT24C EEPROM at
  0x50, and its command would write into one; the page stops if 0x51-0x53
  answer, and a short note asks for 0x50 alone (WCH's CH347F EVT board has
  a 24C02 there: ours took the command into its byte 0xAC).
- **Its wiring drawing**: the CH341T to the AGR12 from its pins, drawn to
  the manual's figures (`ch32v00x/scripts/wiring/ch341t-agr12.py`).
- **The settings table**: "This page uses" stays on one line.
- **atiic 1.8.2** (from 1.6.1): the `Agr12` and `Ags2602` drivers.

## 1.8.14

- **macOS tried**: a CH347 on the user's Mac read through the site with
  nothing set up, as the setup page's macOS steps say, so they no longer
  carry "Not tried on our bench yet".
- **Apple silicon laptops**: the macOS steps add the one documented
  difference: from macOS 13 on, the first time a new USB accessory is
  plugged in, macOS asks whether to allow it, and until then the bridge
  isn't in the browser's list. Labelled as Apple's documented step (the
  Mac tried is an Intel one).
- **Windows: Zadig and antivirus software** (the user: "some antivirus
  software may block the driver installation"): Zadig signs the driver
  package it builds with its own certificate, which some scanners block; the
  Windows steps say what that looks like and to allow Zadig for the install.
- **Device pages' structured data: the chip a Thing, not a Product**
  (Search Console, 2026-11-12: "Either offers, review, or aggregateRating
  should be specified"): each device page is a TechArticle about the chip;
  as a Product, Google looked for a price, reviews or a rating for product
  results. Now `about` is a Thing with its name and its maker in the
  description; the pages index as articles as before.
- **"Bridge", not "dongle", in the pages' text** (the user's word: a
  machine translator renders "dongle" as a copy-protection key): the
  macOS and ChromeOS steps, the not-found page, the seven device pages'
  "Live over a USB-to-I²C bridge", the motion course's first step and the
  About page. The blog posts keep theirs (published, one in its address).

## 1.8.13

1.8.10 to 1.8.13, deployed together.

- **A post: [Another tech stack, the same sensors](/blog/another-tech-stack)**
  (the pitfall story behind "another tech stack": a decade of maker boards,
  sensors with their own timing, one code for every chip, and the fun of
  less), with two comics. Its sequel, the datasheet first and why atiic is
  built as it is, waits for a later post.
- **Weihong's quotes tidied** in the science-first post (the user: "you
  could fix my quotes").
- **Sharing on X**: the share text is the page's own name. With "| i2c.ninja"
  in it, X linked the bare domain and showed the home page's card, not the
  post's comic (the user's share of A dongle for a bridge).
- **A new general preview card**, drawn as comics (the user: "we have many
  pretty materials to make cards now"): physics, devices and algorithms over
  the site's band. Every preview image's address now carries `?v=` and its
  content's hash, so a redrawn card is fetched again.

## 1.8.9

The science-first post: **Ideas come from combining** (the user:
"creativites emerge from combining physcics concepts, not by 'bus',
especially for kids and students"): gravity and turning give an attitude,
pressure and temperature a height, distance over time a speed.

## 1.8.8

A post: [The science first, programming optional](/blog/the-science-first)
(the user: "it helps students to focus on the physcis part, like science"):
a sensor lesson without another tech stack, four wires, a bridge and a
browser, and the lesson on the physics and the maths. Two comics: the
banner (the usual way, four wires, the science) and one for what is
measured, what the numbers tell and the real world. The other tech-stack
stories wait for later posts.

## 1.8.7

The recorder (1.8.0 to 1.8.7, deployed together; the user: "we will do
recorder in 1.8.0").

- **Record, beside every live page's Stop**: every series the page reads,
  written to a CSV as it comes, for as long as it runs. The disk is the
  limit, not the memory (the user: "they may got it recording for days,
  let their hard disk be the limit"): the file lives in the browser's
  private storage for the site (OPFS), a worker appends and flushes it
  each second. Stop recording, Stop, or leaving the page saves it to the
  downloads. While it runs, a soft rose bar at the top of the page, in
  sight as it scrolls (the user: "show an alert on page top, when it is
  recording"; red was "way too bright"): the time, the rows, the size, the
  room left, the file's name and a square stop with its tooltip; Record
  hides meanwhile, one stop for the recording. The screen kept on (Screen Wake Lock); closing the tab asks
  first.
- **Raw CSV, no chart images** (the user: "users can generate chart with
  their preferred tools"): `time` (ISO 8601, UTC), `t_ms` from the first
  row, then a column per series, "<chart> <axis> (<unit>)", the values as
  the page has them, unrounded; series read at the same moment share a row.
  Named after the page and its start, `mpu6050-2026-11-11-112952.csv`.
- **The sensors' own readings first** (the user: "what multiple sensors? like
  adxl345 + itg3200"): each sensor a page reads is recorded as it comes,
  named by its chip, "ADXL345 accelerometer x (g)", "ITG3200 gyroscope x
  (°/s)", before what the page works out from them (the attitude page's
  angles); two chips read in the same round share a row. UTF-8 with a byte
  order mark, so Excel shows °, µ and φ.
- **Stop is orange** (the user: "no need to be same red as the recording
  one"), white text, lighter on hover, so the page's Stop and the
  recording's red don't blur.
- **One recording kept, no history**: a recording cut off (the tab closed,
  a crash) is offered on the next visit, Save or Delete; a saved one is
  deleted on the next visit. The downloads are the history.

## 1.7.14

What the site gives, said plainly (1.7.1 to 1.7.14, deployed together).

- **Get started, step 5: what it gives you**: a card each for students
  and hobbyists, teachers, and makers and engineers, with an icon and
  where to go next. Students: the science first, then play and
  experiment, their own questions, the raw readings logged and charted
  for the report (the user: "That would be great for a A+ home
  assignment"). Teachers: class demos on the projector, every live chart
  a click from full screen; lab work and home assignments; the drawings
  and text free for slides and handouts, with credit, paid courses
  included. Makers: a module checked in a minute, and atiic's drivers,
  field-tested here, to use as they are or as a reference for their own
  (the user: "it could be good reference if they would just use it or
  write their own driver").
- **The science first, programming optional**: a card on Home above the
  others (the user: "it helps students to focus on the physics part, like
  science ... There is no need to dive into 'arduino', 'raspberry pi', and
  learn another tech stack to make it work"): the lesson goes to the
  physics and the maths, what is measured, why and how, what the numbers
  tell and how to use them in the real world.
- **An Algorithms index** at /algorithms (the user: "maybe we need a
  algorithm index page too"), as Physics': a card each, the physics it
  combines as chips. The menus, the footer, Home and Get started link it.
- **Get started, step 1**: Firefox and Safari's lack of WebUSB in
  brackets.
- **Still to come**: the data log the cards above promise (record,
  CSV, the chart as an image) is 1.8.0's.

## 1.7.0

A new dongle, a minor version (the user: "I think i2c.ninja can bump to
1.7.0 with a new dongle support too").

- **WCH's CH347F EVT, the first dongle** (the user's plan of 7
  November: "I would like to have ch347f evt as the first recommendation of
  dongles before we made our own one"), on atiic 1.6.1, which switches its
  I2C on when it opens (its I2C pins start as UART1's flow control) and
  drives it right after a missing device. Board-tested on our bench: I2C
  (an MPU-6500, its FIFO at 1 kHz), SPI to 60 MHz and all eight I/O lines
  (an ST7789 240x320). Dongles: first (no "recommended": the user, "giving
  it #1 is enough for now"), its cheatsheet
  (`public/dongles/ch347f-evt.svg`: the headers, the jumpers, the EEPROM
  and flash on its buses), a column in the table, ★★★ like the CH347T (the
  user: "Our cheatsheet has made the job much easier"); the CH347T after it.
  Get started: the CH347F first (JP1, four wires from P5) with its wiring
  drawing (`public/setup-ch347f.svg`, ch32v00x's `scripts/wiring`: the
  GY-521 straight across from P5), the CH347T after. The user tried the
  attitude page on it: "it works".
- **Get started: the dongles as a grid** (the user: "show all dongles with
  the wiring guide (fullscreen-able) in grid"): a card each, in Dongles'
  order, its setup in two sentences and its wiring drawing (full screen
  from its corner); three columns wide, one on a phone. The CH341A has no
  drawing yet: on Dongles only.
- **A USB-to-I2C dongle, not a bare "dongle"** (the user: "dongle has an
  old meaning like software protector or hardware-auth ... We build in
  public", and "it could also be something like devkit"): each page's
  first mention names it a USB-to-I2C dongle (or devkit, as the CH347F
  EVT): the Dongles page's heading and intro, Get started, Devices, Home,
  About, the physics index, the course, the not-found page, every sensor
  page ("Live over a USB-to-I2C dongle"), the search descriptions and
  titles. Home's bridges include the CH347F EVT.
- **Bridge in the text, never dongle** (the user: "The worse problem is
  the browser built-in translator. I have seen dongle is translated into
  '加密狗', which is totally wrong"): every "dongle" in the pages' text,
  captions, alt texts, error messages and the nav's "Set up the bridge"
  is now a bridge, and the page text writes USB-to-I²C (the user: "use the
  'upper 2'"; the search titles and descriptions keep I2C, as typed). The
  drawings keep theirs: shown as images, a translator leaves them alone.
  The blog posts are left as written.
- **Bridges, not Dongles** (the user: "let's change the 'Dongles' title
  too", then Bridges, the address moved): the page is USB-to-I2C bridges at
  /bridges, "Bridges" in the nav and footer, /dongles forwarding to it (the
  cheatsheets stay under /dongles/); Get started's "2. The bridge".
- **Get started: Where to buy?** (the user: "It could explain about the
  easy to buy part of ch341/ch347 and the various-ness of i2c sensors"),
  before the steps: the dongles common and cheap, found by the chip's name
  (each Dongles card's search words; the CH347F EVT by its own); the
  sensors on many boards for one chip, which differ in their pins' order,
  supply, pull-ups and address pin, so wire by the board's print and check
  its chip against the listing. No shop links, no prices.
- **Vendor and dealer neutral**, said so (the user: "i2c.ninja stays
  vendors/dealer neutral unless sponsorship"): on About, before the
  commercial opportunities (a vendor's link now a sponsored one, marked),
  and under Where to buy?.

## 1.6.15

- **The releases name no company**: the notes of 1.0.27, 1.6.2 and 1.6.14
  told who stood behind the site and Dart; they say what changed, as the
  rest do.

## 1.6.14

- **Using the site is free for anyone** (the user, after weighing a licence
  for paid courses: "I think the website could be free even for paid
  courses", then "yes" to their own slides): with any dongle, paid courses
  and workshops included, and a course may put the drawings and text in its
  own slides and handouts, with credit. The licenses are about copying: a
  copy of the site, the code in a product, the drawings and text in
  material sold on its own (a book, a course pack). The About page says so
  first; the footer reads "free to use; for copies and reuse, …" (was "free
  for noncommercial use"); the licenses post gets a row for schools and
  training centres and an update of 11 November.
- **The About page names the author only**: the contact is the email
  alone, the disclaimer the author's, and the copyright line reads
  "© 2026 Weihong Guan (aGuegu)", as LICENSE does.

## 1.6.13

- **The SPL06** (atiic 1.5.11; the user's purple CJMCU board on our bench's
  dart, 3.3 V only): /spl06 (alias /spl06-001), air pressure and
  temperature live, its datasheet's three use cases (weather, indoor,
  sports) to pick, a wiring drawing, its settings. The user: "it works".
- **Air pressure and height**, a physics page (the user: "go ahead with the
  air pressure physics page"): the weight of the air (live: tonnes on a
  square metre, pascals a metre of air), the gas law and the hypsometric
  equation, height from a "Zero here" in the sports mode (about 4 cm of
  noise), the standard atmosphere's curve with the reading on it, height
  above the sea from the day's sea-level pressure, highs and lows (1 hPa
  about 8.5 m), the chip's limits, things to try. `lib/pressure.js`
  (ISA, hypsometric, density) with its tests; `PressureCurve`.
- **The devices in five groups**, by what a sensor senses (the user: "it
  is about time to category our sensors", then "go with the five groups"):
  Motion (MPU-6050, ADXL345, ITG-3200, HMC5883L), Air (SHT20, SHT3x,
  AHT21B / AHT30, SPL06), Light (BH1745NUC, VL53L1X, MLX90614), Body
  (MAX30102), Electricity (INA231). `group` per device and DEVICE_GROUPS in
  `lib/devices.js`, the list in their order (test/devices.test.js keeps it
  so); /devices a section per group with a line on it, the header's
  Devices menu and the phone menu with a small heading per group, the
  footer a line per group, the prerendered site map a list per group.
- **A colour per group** (the user: "i think we can create color pattern for
  categories"): Motion blue, Air teal, Light amber, Body rose, Electricity
  purple, Tailwind steps searched for and checked by the dataviz palette
  validator over all pairs, light and dark each its own steps (worst
  normal-vision 15.8 / 19.1, colour-blind 13.2 / 11.0); cyan and red were
  out (cyan too grey at a passing step, red reads as an error). Marks only,
  always beside the group's name: a dot by each group's name (/devices, the
  menus, the footer) and a stripe atop each card. `--group-*` in style.css.
  A card's sensor type in its group's hue too (the user: "The sensor type
  could use the same color of the category"), a darker step for text
  (`--group-*-text`: the 700s on white, 5.0-7.0:1; the 400s on slate-800,
  5.4-8.8:1). The cards' "field-tested" tag gone (the user: "I think we
  could remove the 'field-tested' tag"): the page's intro says it once for
  all of them. "Your sensor isn't here?" a footnote under the groups, not a
  card (the user: "It could just be a footnote"). A card's hover and focus
  ring in its group's colour too (the user: "the sensor card hover border
  color is not 'by category'"): `--tw-ring-color` set per card. The
  footer's top margin 48 px to 8 px, site-wide: 24 px from a page's end to
  the footer (the user: "the space under the footnote looks too big", then
  "still too big"), and the footnote one line (the user: "and we can make
  it shorter"). The footer's devices a column per group, its name on top
  (the user: "the right half is kinda empty now"); a wrapping line per group
  on a phone.
- **A quick filter on /devices** (the user: "let's add a quick search/filter
  of sensors on somewhere top right"): a box at the title row's right end
  (full width under the title on a phone). Every word typed must match:
  an address like 0x44 against each sensor's addresses (the INA231's
  0x40-0x4F range counts each), anything else, ignoring case, spaces and
  dashes, against name, short names (SHT31 finds the SHT3x), maker, type,
  group and what it measures. Empty groups hide, "n of 13 sensors" shows,
  and with none the footnote says so and offers the GitHub issue. Kept in
  the address as ?q= (a filtered list to share); / focuses it, Esc
  clears it. `lib/deviceSearch.js`, test/deviceSearch.test.js.
- **/physics, an index page** (the user: "go ahead with the physics index
  page"): a card per topic, its icon, title and what it explains, and the
  sensors that measure it as chips in their device group's colour. Reached
  from the Physics menu's "All topics", the phone menu's and the footer's
  Physics heading, and the "Physics" over each topic's title; in the
  topics' breadcrumbs for search engines, its topics as its prerendered
  links. A topic's icon in its sensors' group colour, there and in the
  menus (the user: "We can make the physics icon match the catogory color
  too"): Acceleration, Rotation and Magnetism blue, Humidity and Air
  pressure teal, Distance and Colour amber, the text step for lines that
  thin. `lib/topicColor.js`; test/topicColor.test.js keeps each topic's
  sensors in one group.
- **The footer:** Physics a full row under Devices, as it grows (the user:
  "The Physics column in the sitemap is also getting taller. maybe it could
  use a full row").

## 1.6.12

- **The AHT30** (atiic 1.5.11: one driver for the AHT21B and AHT30, not told
  apart on the bus; the user's AHT30 on r8845's dart, with its datasheet):
  the page is "AHT21B / AHT30", /aht30 an address of it, a wiring drawing
  of the purple AHT30 board (VIN, GND, SCL, SDA: all four wires cross) after
  the AHT21B's, and what differs (the user: "there is something different
  between aht21 and aht30, right?"): the AHT30 to 120 C, started in 5 ms,
  read every second or more; the page's 2 s suits both. Humidity and dew
  point names both.

## 1.6.11

- **Search engines** (the user: "any improvement we can do regarding SEO?",
  then "go ahead with 1-5"):
  1. The short addresses /sht30, /sht31, /sht35 and /bh1745nuc answered
     404 to a crawler: the aliases are one list now (`lib/aliases.js`), the
     router's and the prerender's, each its own page canonical to the main.
  2. Each page's HTML carries its heading, description, the pages it leads
     to (a device's physics, a topic's devices) and the site's map inside
     #app, for crawlers that don't run the app; the app replaces them as it
     starts (one heading, no leftovers: checked on the built site).
  3. Structured data on every page: breadcrumbs; a device page a
     TechArticle about its product and maker, a physics or algorithm page or
     a course a LearningResource, a post a BlogPosting (its date, its
     author, its image).
  4. The sitemap's lastmod is each page's own last commit (git; the deploy
     checks out the whole history), not the build's date.
  5. Every description within 160 characters (the longest 158), a shared
     tail shortened ("Live in your browser over USB."), search descriptions
     of their own where a card's blurb runs longer; the build fails past 160.

## 1.6.10

- **The home page's carousel** (the user: "we got multiple candidates for
  the visual on the cover page now. we could show them in carousel"): the
  site's own views in turn, each in a made-up motion, no sensor: the glass
  box, the gyro's rings, the compass, the saturation curve with a breath,
  Maxwell's triangle round the colours, and a ball dropped under a
  distance sensor, its x, v and a (the user: "the tof one is not animated
  yet ... s/v/a chart is animatable"), in slow motion (the user: "scroll
  slower"). One height for all, no full-screen buttons in it, each caption
  just its topic's title (the user, three times). On every 7 s (the ball's
  9), paused under the pointer or focus; arrows, dots, a swipe; still
  pictures for reduced motion. The saturation curve and the colour
  triangle are components now, shared with their physics pages; the
  curve's "the air now" label moves clear of the curve on the right.

## 1.6.9

- **Colour and light**, a sixth physics page (the user: "I am new to this
  sensor too. let's create the physics page for it. how light is mixed
  with color, etc."): from the BH1745NUC, what it sees as a tint and as
  shares of red, green and blue, a dot in Maxwell's colour triangle, "Call
  this light white" (its channels' sensitivities differ: the datasheet's
  red 4000, green 3350, blue 2370 counts for equal light), its tint over
  time, a mixer of three lights; **the screen as a light**: a colour full
  screen, how to hold the sensor (a drawing: the user, "I need a
  instruction svg too"), what it sees in a window in the corner (the user)
  with its counts, the arrow keys stepping through the colours (the user);
  light as a spectrum, the eye's three cones, adding light against taking
  it away, the sensor against the eye, the clear channel; things to try.
  On the user's bench the screen's colours read as expected ("close enough
  I would say"), green and blue not swapped.
- The BH1745NUC page: what "clear" is, and a link to the physics page.

## 1.6.8

- **The BH1745NUC**, ROHM's colour sensor (atiic 1.5.9's `Bh1745`; the
  user: "Next would be the bh1745 page"): red, green, blue and clear as
  counts, a measurement time (160 ms to 5.12 s) and gain (1x, 2x, 16x) to
  pick, its tint roughly (the three counts as a screen colour, scaled to
  the brightest: not a colour measurement), **its tint over time** (the
  user: "let's also make a color stripe scrolling with the mixed color it
  sees"), the four channels each in the colour it measures, a quiet note
  when one saturates, counts not lux (the datasheet gives no formula), its
  settings. A failed reading skipped quietly, as on the humidity pages.
- **Wiring drawings for the SHT3x and the BH1745NUC** (the user: "Oh, we
  fogot about the wiring guide", with their modules' photos): the blue
  SHT3X-DIS board, scl sda gnd vcc; the purple BH1745 board, VCC GND SCL
  SDA INT ADD, its outline traced from the photo (the user, three times:
  "match the shape of photo", "with the sensor section stepped out", "the
  up half is okay, but the bottom half is not"): a strip with the pins
  and two holes, 45-degree shoulders out to the sensor section, symmetric.

## 1.6.7

- **The SHT3x** (SHT30, SHT31, SHT35; atiic 1.5.10; the user's SHT30 on
  r8845's dart): its page on the shared humidity page, a repeatability to
  pick (high, medium, low), read four times a second (its datasheet allows
  ten but warns it may warm itself there), hold master on a dart; no wiring
  drawing yet (the module's pin order not seen), the caption says how. On
  Humidity and dew point too, beside the SHT20 and the AHT21B; "How a chip
  measures it" says which datasheet says what.
- **A failed reading doesn't stop a humidity page** (the user: "I think the
  sht30 reading breaks easily", then "as long as the reading continue, I
  think it is fine ... no need to make the error report that eye catching.
  teachers or non-engineers may go panic"): it's skipped and counted, a
  quiet "· 2 readings skipped" (the error in its tooltip); three in a row
  stop it. r8845's SHT30 module dropped about 1 in 60 readings for a while
  (its SDA not driven: a missed acknowledge or 0xFF bytes), then 1 in 1600;
  the SHT20 and BH1745NUC beside it, none.
- The Devices list: the SHT3x; the SHT20's and AHT21B's lines no longer
  promise the dew point (on the physics page now).
- **Humidity and dew point reads the SHT3x first** (the user: "so we got
  sht20 and sht3x both online, which one would the physics page pick?"):
  every humidity sensor that answers is found, the most accurate read
  first (SHT3x, SHT20, AHT21B), and with more than one a switch picks
  which, the charts cleared: the same air, two answers.
- **The Physics menu's Recent** (the user: "the 'physcis postfix' would
  line wrap"): its pages with their icons, no "Physics" note; the same in
  Algorithms once it has a Recent.

## 1.6.6

- **Humidity and dew point**, a fifth physics page (the user: "all 3
  readings come from sht20, right? Let's create a physics page for it", then
  "move the dew point to the physics page" and "'How it measures' could be
  moved the the physics page too"): from an SHT20 or an AHT21B, whichever
  answers; temperature and relative humidity measured, the water in the air
  (g/m3) and the dew point worked out (the Magnus formula with Sensirion's
  and the WMO's constants, within 0.3 % of the steam tables from 0 to 40 C;
  `test/humidity.test.js`); the saturation curve drawn with the air's state
  on it; relative against absolute humidity, each its own chart; the dew
  point; how a chip measures it (a capacitor taking up water, its 8 s
  response, self-heating, fine steps against accuracy); things to try.
- **The SHT20 page** (on atiic 1.5.9; the user: "0.5hz looks not that
  active"): a resolution to pick, 11/11 bits by default, read as often as
  its datasheet allows (10 % active: every 0.26 s, 1.14 s at 12/14 bits);
  on a dart in hold master mode (the user: "dart is waiting sht20 on the
  bus, right?"), dart waiting on the sensor's held SCL.
- The SHT20 and AHT21B pages show what they measure, temperature and
  relative humidity; the dew point and how they measure moved to the
  physics page; "How it measures" there is "Reading it": the commands,
  the bytes, the rates.

## 1.6.5

- On atiic 1.5.8: a dart with command set 1.1 names a bus held low (`bus
  held low: SCL`) where 1.0 said `BUS_BUSY`; the pages' speeds unchanged.

## 1.6.4

- **Distance and time of flight**, a fourth physics page (the user: "the
  physics page is mainly about distance"): the VL53L1X at 30 readings a
  second (short mode, 33 ms); position, speed and acceleration, each its
  own chart; speed as the slope of a line fitted to the last few readings,
  acceleration as twice the t² term of a parabola fitted to a few more
  (lib/motion.js), from neighbours only (2 and 3 readings), 5 and 9, or 9
  and 15; why every derivative blows the noise up (1 mm of noise at 33 ms:
  0.044 m/s and 2.3 m/s² from neighbours, 0.010 and 0.10 from 5 and 9);
  How it measures, moved from the device page; Light or sound (the user:
  "there could be other way to measure distance. like ultra sonic"); a
  drop to see g.
- **The VL53L1X page** (on atiic 1.5.7), as a module smoke test (the
  user): distance mode, timing budget (the datasheet's) and region of
  interest to pick; each reading's light back, background (a SPAD, against
  the datasheet's office light, sunny window, direct sun) and SPADs, the
  light back and the background each its own chart in its own colour (the
  user); Check the module: ten readings each with 16 x 16, 8 x 8 and 4 x 4
  SPADs; its settings from ST's datasheet (DS12385 rev. 8).
- **Icons in the Physics menu** (the user), desktop and phone.
- **A shorter footer** (the user: "the sitemap section has grown big"):
  short names (Acceleration, Rotation, ...); on a phone every group folds
  to its heading.
- "Rotation and gyroscope", "Magnetism and compass" (the user: without
  "the"), the 1.3.0 post's links too.
- A display formula wider than a phone scrolls in its own box, not the
  page.

## 1.6.3

- On atiic 1.5.3: a dart is told by its answer, not its name, so a
  renamed dart still opens; a device that doesn't answer as one is refused
  within a second.

## 1.6.2

- On atiic 1.5.2: a dart opens again after a page closes it (its interface
  released), and its new name, "Dart" (the user's), is taken; 1.6.1's
  atiic wanted "dart" exactly. The browser's USB chooser
  lists it as "Dart".

## 1.6.1

- **A udev rule per dongle** (the user: "let's give dart its own rule. maybe
  the rule for ch341 and ch347 could be separated too"): Get started's Linux
  step shows three, each its own file: `70-ch341.rules` (1a86:5512),
  `70-ch347.rules` (55db, 55de), `70-dart.rules` (ffff:da92), so only the
  dongle in hand needs one. 1.6.0's combined `70-ch341.rules` keeps working.

## 1.6.0

- **dart, a third dongle** (the user: "let's get i2c.ninja to support dart,
  started with 1.6.0"): the user's own USB-to-I2C bridge (atiic's
  docs/dart.md), on atiic 1.5.1. The chooser lists it beside the CH341 and
  CH347, and every page takes it as it takes them: the same bus. What it
  adds: it waits for a device holding the clock (the CH341 and CH347
  don't), and a refused data byte is told from a missing device. Get
  started's Linux udev rule covers it (`ffff:da92`); on Windows it binds
  WinUSB by itself, no Zadig. Not on the Dongles page yet: its firmware
  isn't out.

## 1.5.4

- **Wiring drawings redrawn**: every sensor page and Get started show the
  CH341T as on its cheatsheet (its USB-A over the board's edge with its four
  leads, its jumpers on I2C and 3V3, its LEDs where they are) and the CH347T
  as on its board (the mode switch black with white caps, marked ON OFF; the
  crystal between the switch and the chip; the USB-C socket seen from
  above). Both dongles' headers are right-angle pins like the modules', and
  the wire ends sit alike off both boards.
- **Dongle cheatsheets in step**: the same USB sockets, switch and crystal;
  the CH341T's sheet in I2C mode alone, its TXD and RXD shown as digital I/O
  (measured: the datasheet gives them no job in I2C mode).
- **Why up, not down?**: a note under the accelerometer views: the chip
  feels what holds it up, not gravity (free fall reads 0 g).

## 1.5.3

- **Cards that fold on every live page**: the device pages (the IMU's raw
  numbers and calibration, the humidity, power, pulse, distance and
  thermometer pages) and the physics pages, 42 cards, each by its own
  heading; the control rows stay.
- **The settings cog on every Live control row**, the device pages' too,
  at its right edge: the timing meter switch.
- The offline copy (service worker) on i2c.ninja only: a build previewed on
  our own machines always runs fresh.
- bench/live.mjs measures any live page (BENCH_PATH): the MPU-6050 page holds
  60 frames a second even on a machine four times slower than the Pi.

## 1.5.2

- **Cards that fold** (the Attitude page): a chevron in each card's corner
  minimises it to its title and back; folded, its charts and drawings stop
  (their data kept), so a lesson keeps only what it needs and the page gets
  lighter. Remembered per page in this browser.
- The pilot's gauges in a card of their own; the glass box with its walls
  unfolded in another.
- **Live card settings**: a cog with a Timing meter switch (the frames and
  readings in a corner; the same setting as ?perf, for this tab).
- The glass box's floor label centred across the floor, clear of its frame.

## 1.5.1

- **The glass box and the flat views drawn on canvases** (lib/canvas.js):
  their walls, grids and axes drawn once, the board and its axes over them
  each frame. Each view about half its cost; on the Pi 5 the Attitude page
  holds 60 frames a second under a child's shaking.
- **The numbers card rests while scrolled away**: no refresh and no layout
  off screen, catching up as it comes back (a slower machine, at the
  gauges: views updated twice as often).
- **The math, drawn, holds still**: the live captions' numbers at a fixed
  width, the triangle's caption in two lines, so the text under them no
  longer jumps.
- For measuring: the timing meter says which server and build each entry
  came from; ?hide= leaves parts of the Attitude page out (not on
  i2c.ninja); bench/live.mjs sweeps them.

## 1.5.0

1.4.x closed (the CH347, Dongles, the wiring drawings); 1.5.x opens with
smoothness: the live pages measured on a Raspberry Pi 5 (the user: a fair
low-end computer) and made to hold up when a child shakes the board.

- **Readings in a background thread** (a worker, for the Attitude and
  physics pages): the page shows the dongle's chooser, the worker opens it
  and reads on its own timer, so a busy page no longer delays a reading.
  With a hard shake on a machine four times slower than the Pi, readings
  held 51 a second (were 10 to 12); the filter integrates each at its
  own time.
- **An adaptive frame rate**: when frames run long, the views update on
  every second frame (or every third), all together, so the motion stays
  even instead of stuttering; every frame again once there's time.
- **Cheaper frames**: charts with their size and colours cached, their
  legend 8 times a second, nothing drawn off screen; the attitude and
  heading gauges turned by the GPU (CSS transforms), their fixed parts
  painted once; every live view skips its style, layout and paint while
  scrolled away; readings reach the views once a frame.
- **The Attitude page's numbers, tidy**: a short term on each row, its
  explanation in a tooltip; values hold their width, so the page no longer
  jumps; the card refreshes 8 times a second and says how fast the filter
  computes (computed 51 times a second · shown 8 · readings so far).
- **Tooltips of our own** (InfoTip): wrapped, kept on screen, shown on
  hover, focus or a tap (phones too).
- **Connect and Stop** with icons, Stop in its own colour.
- Get started: **Windows tried** (a CH347T on WinUSB through Zadig).
- For measuring (not on the site's pages): **?perf**, a timing meter
  (frames, readings, slow frames' anatomy); a **fake dongle** for our own
  servers (?fake, ?fake=kid); bench/ in the repo (the views' frame times in
  headless Chromium, the live page driven by the fake dongle).

## 1.4.2

- **Get started, the wiring drawn for each dongle**: the CH347T's own
  (setup-ch347t.svg: the board USB-C down, S1 on and S2 off, SDA, SCL, GND
  and 3V3 to a GY-521), its cheatsheet linked beside; the CH341T's redrawn
  the same way (setup.svg is now setup-ch341t.svg): lying, as before, its
  parts placed from its cheatsheet, the LEDs where they are (TNOW, RDY),
  four straight wires.
- Get started, Linux: the CH341's spi-ch341 steps as their own card, 3.1
  Optional; a CH347 is ready after the udev rule.
- **Home: Common hardware, no lock-in**, a band under the cards, to
  Dongles: no board of ours to buy, WCH's everyday bridges through open
  drivers, the sensors the common modules any seller has. Nothing to
  install now about the browser alone.
- **Ask for a sensor**: Devices ends with "Your sensor isn't here?", an
  issue on GitHub; Dongles the same for a dongle.
- **Dongles: Difficulty**, out of five stars, by the board's pins (the
  user): the CH341T easy (6 pins), the CH341A moderate (36 holes), the
  CH347T harder (32 pins named for every mode, a mode switch). The
  description the page's width; the I2C row the speeds alone.
- **The disclaimer: the readings are the sensor's, not ours**: what each
  sensor offers, as its datasheet describes, not certified or endorsed,
  the code open to check. The footer points to it.

## 1.4.1

- **The CH347T recommended** (the user): first on Dongles (a badge, the
  table's first column), first in Get started's step 2 (its switch, S1 on
  and S2 off; its four wires; its sheet), the CH341T 2-in-1 after it; the
  CH347 named first wherever the pages name the dongle.
- Get started, Linux: the kernel's spi-ch341 steps for a CH341 only; a
  CH347 needs just the udev rule (the kernel takes its serial port and
  leaves the rest to the browser).
- Dongles out of the header: the footer and Get started link it.

## 1.4.0

1.3.x closed (Algorithms, the home page, the blog, the licenses); 1.4.x
opens with a second dongle.

- **The CH347** (the user, on the bench: "wow, it works"): the browser's
  chooser lists CH341s and CH347s, a CH347T in mode 1 (1A86 55DB) or a
  CH347F (55DE), and the one picked opens through atiic's CH347 adapter
  (atiic 1.4.33). Both give every page the same I2C bus; on the CH347 every
  written byte's ack comes back, so a refused write is caught. Tried on a
  CH347T (LXC-CH347) with an MPU-6050: the setup check found it, its page
  ran live.
- **Dongles** (/dongles, in the header and the footer): the three we
  tested side by side (on this site, USB, I2C, SPI, digital I/O lines, the
  serial port, voltage), then each with its cheatsheet (atiic's, drawn from
  the board and its datasheet), how to recognise it and the words that
  find it in a shop: the CH341T 2-in-1, the CH341A V357, the CH347T
  (LXC-CH347). Get started points to it.
- Get started for the CH347: the Linux udev rule takes 5512, 55DB and 55DE;
  Windows names the CH347T's Interface 2 for Zadig (not tried); a CH347T's
  mode switch in step 2 and in the chooser's hint.
- "The USB dongle (a CH341 or a CH347)" where the pages said the CH341
  dongle, the search descriptions too.

## 1.3.5

- Two licenses for two kinds of work: the code stays under PolyForm
  Noncommercial 1.0.0 (LICENSE); the content (the text of the pages, the
  drawings and images, the blog and the courses) is now under CC BY-NC-SA
  4.0 (LICENSE-CONTENT.md), a class's slides and handouts welcome with
  credit. atiic stays MIT. The README, About and the footer say both.
- Blog: Built in public, under three licenses (why the drivers, the site's
  code and its content are licensed apart; yes, it can be copied, and why
  build in public anyway), with its comic and link preview.
- Home: Open learning, built in public, to the blog, in place of Open for
  learning.
- Tables in blog posts styled.

## 1.3.4

- Link previews: each blog post shares as its own card (its comic strip and
  title, as an article with its date); the site's card says what the site
  is now (the I2C name, by physics, by device, field-tested, by
  algorithm).
- Two comic bubbles widened, so their words fit wider fonts too.

## 1.3.3

- Share this page without Instagram: it takes no link from a web page, so
  its button could only copy the link. The phone's own share sheet still
  reaches it.

## 1.3.2

- A blog (/blog), in the open: how atiic and i2c.ninja come about, in
  Weihong's words. Posts in markdown (src/blog), each with a comic strip at
  its top and drawings inside: Reloaded (the datasheet in code, loyal to no
  chip; a coding agent alongside), A dongle for a bridge (the CH341T in place
  of the homemade bridge, WebUSB), Three sensors from 2012 (devices, physics,
  algorithms: deep, and stereo), and a note, The last generation? (greenrain,
  2013). Blog in the footer.
- Field-tested, said: the Devices page and every device card, the home's
  Devices card: each device's driver run on a real module and its page tried
  on the bench before it joined.
- Share this page: a QR code of the link, popping up (uqr, drawn in the
  page).
- The course and the blog share one markdown renderer (MarkdownArticle).

## 1.3.1

- Home as a simple landing page: the hero (where the name comes from, I2C,
  the two-wire bus most small sensors speak; Explore sensors and Get
  started; the glass box with the board swaying in it, still for reduced
  motion), six cards (physics, devices, algorithms, smoke-testing a module,
  nothing to install, open for learning), three quotes on measuring with
  their sources. The carousel gone.
- A Devices page (/devices), every device a card; All devices at the foot of
  the Devices menu. The header: Physics, Devices, Algorithms.
- Share this page, in the footer: the device's share sheet where there is
  one, X, Facebook, LinkedIn, Reddit, Instagram (copies the link: it takes
  none from a page), email, copy link, as their logos (Simple Icons); plain
  links, nothing loaded from the networks.
- The MPU-6050 page reworked: tabs for the accelerometer's and the gyro's
  views (as the ADXL345's and ITG-3200's pages), the raw numbers and the
  calibration; Both together links to the attitude page.
- Learn as courses written in markdown; the first, Motion (the physics, the
  wiring, what the sensors give, the maths, practice, and the questions).
  Not in the header yet. Learn the IMU folded into the pages (raw numbers
  and calibration on the MPU page, the kp/ki sliders on the attitude page);
  its old addresses forward.
- The attitude page: v-hat in the atan2 triangles beside gravity's, the gap
  between them; kp and ki adjustable.

## 1.3.0

- Algorithms, a third way in beside the devices and the physics: a page an
  algorithm combining physics (lib/algorithms.js), the Algorithms menu, By
  algorithm on the home page, a footer column, Recent. The first: Attitude
  from accel and gyro (/algorithms/attitude), 6-axis sensor fusion. Tried
  with an ADXL345 + ITG-3200 pair and with an MPU-6050.
- A Live card finding a pair: an accelerometer and a gyro, from one chip
  (an MPU's two halves paired) or two boards (a hint to line up their
  axes); lib/useSources.js scans for several quantities at once (useSource
  now built on it). Zero: the gyro held still two seconds, b0 taken off.
- The numbers and the formulas, drawn by KaTeX (TexMath, loaded with this
  page only), each with its live value: the readings, gravity's tilt, the
  gyro alone, q (q0 from gravity, beta and n), Mahony's filter step by step
  (kp, ki, kd = 0 as PID, a-hat, v-hat, e, b-hat, omega', q turned, the
  fused angles). Every angle subscripted by its path: g gravity's, omega
  the gyro alone, q fused, c the complementary filter's.
- The math, drawn: atan2 as triangles, Mahony's two ups. Charts for phi,
  theta and psi, each way named as in the formulas.
- The result: an attitude indicator and a new heading indicator (a pilot's
  gauges), the board in a glass box (its projections on three walls, the
  world's axes from their corner) and the walls unfolded as flat views.
  The body frame (x, y, z) and the world frame (X, Y, Z) named, with a card
  on what q is for; more to read (the papers, the maths, PID).
- The board drawn in a neutral slate everywhere (lib/board.js): blue,
  orange and green are the axes'. The gyro pages' flat views styled as the
  glass box. See also from Acceleration and Rotation to the new page.

## 1.2.2

- Physics: Magnetism and the compass (/physics/magnetism): a Live card that
  finds any magnetometer on the bus (the HMC5883L, read at its 15 a second),
  the magnetometer's views, Earth's field and its dip drawn, a permalloy
  bridge and set/reset, a compass and declination (NOAA's calculator), the
  board's own field (hard and soft iron), things to try. Tried with an
  HMC5883L.
- MagnetometerViews: the magnetometer's views as one component (the field
  with the compass rose, Calibrate, three ways, the board against the field,
  the chart), fed by each page's adapter; useHardIron calibrates any stream
  of readings. The HMC5883L page's composable now an adapter.
- Device pages end with Its settings: what the chip offers and what the
  page uses, the few that matter (SpecTable), its maker's home page at the
  heading, See also its physics page; in place of How it measures on the
  ADXL345, ITG-3200 and HMC5883L pages.
- The Live card says the chip's own rate. Device and physics pages' opening
  paragraph full width.

## 1.2.1

- Physics: Rotation and the gyroscope (/physics/rotation): a Live card that
  finds any gyroscope on the bus (MPU-6050, MPU-6500, ITG-3200: the MPUs
  asked first, the ITG-3200 woken only where none holds the address), the
  gyro's views, angular velocity and the right-hand rule, the Coriolis push
  drawn, from rate to angle and its drift, things to try. Tried with an
  ITG-3200.
- GyroViews: the gyro's views as one component (the rates with Zero, the
  ball, turned so far, the chart), fed by each page's adapter: the
  ITG-3200 page (its composable now an adapter), the MPU page's Gyro tab,
  the Rotation page. useTurned adds up any stream of gyro readings.
- The ITG-3200 page's How it measures shortened, linking Rotation.
- Recent keeps physics pages too (noted Physics). Physics left of Devices
  in the header.

## 1.2.0

- Physics, a second way in beside the devices: a page a topic
  (lib/physics.js), the Physics menu, By physics on the home page, a footer
  column, their titles for search. The first: Acceleration and gravity
  (/physics/acceleration): a Live card that scans the bus for any
  accelerometer the site knows (ADXL345, MPU-6050, MPU-6500; lib/sources.js,
  lib/useSource.js, SourceBar: each chip linked to its page and wiring),
  the views, a mass on springs and the capacitor drawn, tilt from gravity,
  things to try.
- AccelerometerViews: the accelerometer's views as one component (the
  readings with the dial and a hint, three ways, the board in the room, the
  chart), fed by each page's own adapter: the ADXL345 page, the Acceleration
  page and the MPU page's Accelerometer tab. HintNote, a light bulb beside a
  hint.
- The ADXL345 page's How it measures shortened to its own, linking the
  physics. "New to the dongle? Get started." under every device page's
  wiring drawing.

## 1.1.3

- The MPU-6050/6500 page to the newer pages' standard: its wiring drawing
  with the GY-521's printed axes (setup-mpu6050.svg), acceleration and
  rotation tiles with the temperature, the dial (fused roll and pitch), and
  three tabs in the address: both fused (Mahony's filter on the 3D board,
  Start again), the accelerometer's views (three ways, the board in the
  room) and the gyro's (the ball, turned so far with Zero and Reset), for
  those who have only this board. How it measures waits for its datasheets.

## 1.1.2

- The service worker sends pages to the network first: from the cache
  (1.1.0) they never passed Cloudflare, whose Web Analytics beacon is added
  on the way, so returning visits and the installed app went uncounted.
  A copy is kept as each page passes; offline (a failsafe), a page comes
  from its copy or the precached app shell, whose router opens it. The
  scripts, styles and drawings stay precached (73 files, 784 KiB). Tried on
  r8845: a change on the server shows up online; offline a page opened
  before and one never opened both load.

## 1.1.1

- Recent: the device pages this browser opened last (four, newest first),
  on the home page (with "clear") and on top of the Devices menu. Kept in
  localStorage (lib/recent.js): this browser only, offline too, other tabs
  follow. Tests.
- About says what the site remembers, and that page visits are counted
  anonymously with Cloudflare Web Analytics (no cookies, no cross-site
  tracking, the EU not counted).
- Fixed: opening an alias (/mpu6500) inside the app titled it Not found.

## 1.1.0

- A PWA: installable as an app (desktop, Android), and offline once visited.
  A service worker (Workbox, scripts/sw.mjs, after prerender) precaches
  every file, each page's own HTML included (98 files, 828 KiB); a new
  release waits for a "Reload" prompt rather than cutting a lesson off.
  The manifest completed (description, scope, theme colours, a maskable
  icon, categories education). Tried on r8845: installable, and with the
  network off /adxl345 and /learn/imu/tilt load from the cache.
- Workbox's glob given 14.0.3: the minimatch override (11.0.4) had left its
  glob 11 matching nothing; 14 fixes its own advisory too.
- About and README: install it, use it offline.

## 1.0.28

- About's title: "About | i2c.ninja" (was "About i2c.ninja | i2c.ninja").

## 1.0.27

- SEO: every page has its own title, description, canonical address and
  link-preview tags (lib/pages.js), set as you browse and written into its
  own HTML at build (scripts/prerender.mjs), so each address answers 200,
  not GitHub Pages' 404; sitemap.xml, robots.txt, the home page's JSON-LD;
  a link-preview card (og-card.png, 1200x630).
- The header: the version (opening the releases), Devices and Learn menus,
  Get started, a GitHub link to atiic; one menu on a phone. The footer: a
  site map. A Not found page.
- Setup is Get started, at /get-started (/setup forwards).
- Home: a headline, a carousel of the pages' drawings, what it's for (STEM
  lessons, digital experiments, an electronics smoke test).
- About: About and Releases as tabs; what it's for; the Discussions as the
  forum; commercial opportunities (vendors' links, marked; kits; licenses)
  by email.
- README: the devices, the Discussions; commercial licenses by email.

## 1.0.26

- The ITG-3200 page: x, y, z rates and its temperature live, Zero (its
  bias, held still), the gyro ball, turned so far (the rates added up,
  three flat views, the drift, why it can't feel the Earth turn), the
  chart, how it measures (a vibrating mass, the Coriolis push drawn, a
  capacitive pickoff), its wiring (the blue ITG-3200 module; VIO tied to
  VDD). Woken before it's asked for its ID (asleep it reads 0).
- The gyro ball: each ring's positive way marked, a spin arrow while
  turning, its axes in the charts' colours.

## 1.0.25

- The HMC5883L page: x, y, z and |B| live, the field's dip, a compass rose
  (held level; the board's x, y, z marked in the charts' colours), a
  hard-iron calibration (turned round, each axis's middle taken off), what
  the chip feels three ways and the board against the field line held still
  (the ADXL345's views with the field for gravity), the chart, its self
  test both ways, how it measures (one axis's bridge, set and reset, the
  field's dip drawn), its wiring (the Adafruit breakout). Checked on the
  bench: x to north reads north, to the east 90.
- VectorViews (was GravityViews) and AttitudeViews take a unit, a scale, a
  colour and a magnetic mode.

## 1.0.24

- The ADXL345 page: x, y, z and |a| live, the attitude dial (roll and
  pitch from gravity), what the chip feels three ways (its reading's arrow
  from above, its right side and its nose), the board in the room with
  gravity held still (pitch, roll; yaw out of an accelerometer's reach), the
  chart, its self test against the datasheet's limits, how it measures (a
  mass on springs, the differential capacitor), its wiring (the Adafruit
  breakout). atiic 1.3.23.
- The attitude dial goes full screen.

## 1.0.23

- License: PolyForm Noncommercial 1.0.0 (was MIT): free for noncommercial
  use, educational institutions included; commercial use by a separate
  license, asked for on GitHub. Releases up to 1.0.22 stay MIT for copies
  taken from them. README and About say so; atiic stays MIT.

## 1.0.14

- Setup: Android marked tried (the user's phone, Chrome, the dongle on an
  OTG adapter: it works).

## 1.0.13

- Learn the IMU, step 7, `faq`, "Questions" (no board needed, each a fold-out):
  how commercial drones calibrate, how fast a drone reads its IMU, why not
  I2C, the gyro's drift, heading, vibration, position from the
  accelerometer (the drift worked out), Mahony / Madgwick / Kalman, IMU /
  AHRS / INS; each linked to the step that shows it.

## 1.0.12

- Learn the IMU, step 6, `calibration`: why the chip in hand needs it and the
  values a flight controller keeps. The gyro's offset with the temperature
  (measure, warm the chip, measure again); the accelerometer's offset and
  scale per axis from six positions, guided one at a time (the pose shown
  in 3D, the face told live, recorded by itself after a second still),
  each axis on a number line (errors drawn 10x), |a| across the six raw
  against corrected; the values as a block. Tried on r8845.
- The calibration kept for the tab (`sessionStorage`, per chip type): Save
  and Forget on step 6; `useImu` takes it off every reading for the chip it
  was saved for, in steps 2-5 and on the motion page; the controls say
  "calibrated" with a switch, or "not calibrated · calibrate". Steps 1 and 6
  stay raw. Steps 3 and 4's drift exercises say to untick it first.
- `src/lib/calibration.js` (the six-position fit) and
  `src/lib/calibrationStore.js`, with host tests (15 in all);
  `AxisCalLine.vue`.

## 1.0.11

- Learn the IMU, step 5, `attitude`, "3D attitude", the last step: the board
  in 3D turned by Mahony's quaternion (`Board3D.vue`), the one turn's axis
  through it, q's four numbers and the same as one turn of θ about an axis,
  roll · pitch · yaw beside; Euler's one-turn theorem, q = [cos θ/2,
  axis sin θ/2], 360° giving −q, gimbal lock. Tried on r8845.
- The PID step dropped: Learn the IMU ends at the attitude (five steps).
- `src/lib/quaternion.js` (rotate, axis-angle) with host tests (10 in all);
  `src/lib/view.js`, the camera the gyro ball and the 3D board share.

## 1.0.10

- Learn the IMU, step 4, `fusion`, "Combining the two": the complementary
  filter (τ on a slider, α shown; roll and pitch, each charted combined,
  gravity's, the gyro's alone) and Mahony's filter (the attitude indicator
  and yaw, kp and ki on sliders, the offset its integral learns, live).
  Tried on r8845.
- `src/lib/fusion.js`: `Complementary` and `Mahony`, in step 2's frame and
  signs; host tests (`npm test`, Node's runner, 7: signs each way, a biased
  gyro held still, the offset learned on x and y, not z). The Pages
  workflow runs them before it deploys.

## 1.0.9

- Learn the IMU, step 3, `gyro-angle`, "Angle from the gyro": rate x the
  time between readings, added up each reading (roll += gx, pitch -= gy,
  yaw -= gz in step 2's frame): the angles, yaw too; roll and pitch charted
  against gravity's, yaw alone. The offset: left in (full drift), measured
  over 2 s of stillness and taken off, forgotten again; the drift live in
  degrees a minute. To try: the drift, a quarter turn and back, a shake, a
  fast turn past ±250 deg/s.
- `GyroBall.vue`: what the gyro sees. The board's x, y, z as rings, seen
  from behind and to its right (a true camera view, right-handed); a dot on
  each ring turning about its axis as the board does (it creeps at rest:
  the offset), and the angular velocity as one arrow along the spin axis.
  Tried on r8845.
- `useImu` calls `onReading` listeners on each reading; `lib/tilt.js` (step
  2's angles, shared); `lib/series.js` (a page's own chart buffers). The
  indicator's ±90° marks without numbers (they sat under the rim).

## 1.0.8

- Learn the IMU, step 2, `tilt`, "Tilt from gravity": the board held like a
  plane (its x arrow the nose, face up); roll = atan2(ay, az), right side
  down +; pitch = atan2(ax, √(ay² + az²)), nose up +, with the live numbers
  in. An attitude indicator (`AttitudeIndicator.vue`: the horizon moves, the
  aircraft stays; its pitch ladder to ±90°), roll and pitch charted, |a| telling when a push makes the
  angles wrong. To try: tilting, yaw that gravity can't see, a shake, nose
  straight up where roll means nothing. Tried on r8845.
- Steps 1 and 2 link to each other.

## 1.0.7

- Learn the IMU (`/learn/imu`): a path from the chip's bytes to the loop
  that holds a quadcopter level, six steps, one idea each, live from the
  MPU-6050 or MPU-6500 in hand. Step 1, `raw-numbers`, "Raw numbers to
  physics": the one I2C read (write 0x3B, read 14 bytes), the pairs into
  signed counts (high byte first, two's complement), the counts into g,
  deg/s and degrees C by the scale (a live table of every stage), an
  accelerometer chart, and things to try with the board. Tried on r8845.
- `src/lib/useImu.js` and `ImuControls.vue`: the IMU's connection, driver
  by WHO_AM_I, scales and read loop, shared by the motion page and the
  lessons; the loop reads the 14 bytes itself and converts them with the
  driver's sensitivities, so a lesson can show each stage.
- The nav: Learn. Home and the motion page link to it.

## 1.0.6

- The motion page takes the MPU-6050 or the MPU-6500: after the scan it
  reads WHO_AM_I and picks atiic's driver (`Mpu6050` or `Mpu6500`); the
  title says which; any other chip is refused with what it read. `/mpu6500`
  opens the same page. Tried on r8845 with an MPU-6500 in Chromium.
- atiic 1.0.6 (GitHub tag), with the MPU-6500.

## 1.0.5

- `/mpu6050`, the first device page: atiic's MPU-6050 on the CH341 at
  400 kHz. Connect scans and picks 0x68 or 0x69, `init()` with the scales
  chosen (changed while running: set up again, the charts kept), then a
  reading each sample period (62.5 Hz: faster only repeats the last
  sample). The accelerometer (g) and gyro (deg/s) charted over the last
  10 s, the latest values in each legend, temperature and readings/s.
  Stop, an unplugged dongle or leaving the page puts the chip to sleep and
  closes the dongle. Tried on r8845 in Chromium.
- `LiveChart`: a canvas line chart of our own; x y z in the dataviz
  reference palette's slots 1-3 (blue, orange, aqua), light and dark steps;
  a symmetric range never under a floor (1.2 g, 10 deg/s), 1-2-5 ticks.
- `src/lib/dongle.js`: opening the dongle and explaining its failures,
  shared by the setup check and the device pages. Home: a Devices card.

## 1.0.4

- `/about`: `src/assets/ABOUT.md` (as iap.meshmass.com's: the author, what
  i2c.ninja is and is built with, no backend, the legal disclaimer for USB
  and I2C hardware and the setup's system changes) and these releases, by
  marked; the version beside the title.
- ESLint as iap.meshmass.com's SPA, as it is (`flat/strongly-recommended`,
  `vue/max-attributes-per-line` and
  `vue/singleline-html-element-content-newline` off): the templates back to
  one line a tag.

## 1.0.3

- Wider on desktop: the page and the header's contents at 1024 px (was
  672). The home page's two cards side by side from tablet width; on
  /setup the dongle's text beside its drawing, text held to a readable
  width, commands wrapping in their boxes instead of running out of them
  (phones too). One column on phones as before.

## 1.0.2

- `/setup`: the setup guide for the site's users (vue-router; `404.html` a
  copy of `index.html`, so a route opens directly on GitHub Pages). A
  Chromium browser, the dongle's jumpers (atiic's drawing), once per
  computer the permission per platform, then "Connect and scan": the CH341
  over WebUSB (atiic's `Ch341`), the addresses that answer, and each way it
  fails explained.
- Linux, tried on r8845 (Manjaro, kernel 7.2.9, Chromium): a udev rule with
  `TAG+="uaccess"` (`70-ch341.rules`, before `73-seat-late.rules`) gives the
  dongle to whoever is at the computer, no group needed; and Chrome doesn't
  detach a kernel driver, so the kernel's `spi-ch341` (it binds 1a86:5512)
  has to let go: released after each plug (`unbind`), or blocked for good
  (`blacklist spi_ch341`, at the cost of the kernel's SPI on a CH341). Found
  0x68.
- Windows (Zadig, WinUSB), macOS, Android, ChromeOS: the documented steps,
  marked not tried on our bench yet.

## 1.0.1

- Tailwind CSS 4.3.4 (`@tailwindcss/vite`), no component library: native
  controls (select, checkbox, range, button, dialog) are the most phone
  friendly, and the page stays small (the placeholder: 25 KB JS, 3 KB CSS
  gzip). Light or dark as the device is (`dark:` and `color-scheme`).
- Weighed first on the same small page: Vant 40 + 34 KB, Quasar 75 + 35 KB,
  Vuetify 119 + 44 KB (JS + CSS gzip); PrimeVue 5 dropped, its PrimeUI
  License (from 5.0.0, 2026-07) needs a key and badges the page without one.

## 1.0.0

- Started over: one public repo for the source and the site, published by a
  GitHub Actions workflow (was: the source in the private ble.i2c.ninja,
  built and force-pushed to this repo's `gh-pages`).
- Vite 8 + Vue 3, ESLint 10 (@stylistic as iap.meshmass.com, eslint-plugin-vue),
  atiic 1.0.5 from GitHub. A placeholder page: what i2c.ninja is, the bench,
  the device pages coming back one at a time (the MPU-6050 first).
