<script setup>
// The INA219's board (six pins in a row: Vcc, Gnd, Scl, Sda, Vin-, Vin+; an
// R100 shunt; a screw terminal's holes for Vin- and Vin+) on the shared power
// monitor page; its wiring drawn (ch32v00x scripts/wiring/mcp2221-ina219.py)
import PowerMonitorPage from '../components/PowerMonitorPage.vue';
import SvgDrawing from '../components/SvgDrawing.vue';
import { INA219_FAMILY } from '../lib/powerMonitors.js';
</script>

<template>
  <PowerMonitorPage title="INA219" :family="INA219_FAMILY">
    <template #board>
      <SvgDrawing src="/setup-ina219.svg" alt="An MCP2221A breakout wired to a blue INA219 module seen from its front: SDA to Sda, SCL to Scl, 3V to Vcc; the breakout's GND, the module's Gnd and the supply and load minus all into a breadboard's minus rail; Vin+ to the supply plus, Vin minus to the load plus; a plug on each of the module's six header pins" class="mx-auto w-full lg:w-3/5" />
      <div class="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        <p class="mb-2">
          The blue INA219 board, drawn from its front with its header soldered on: six pins in a row, Vcc, Gnd, Scl, Sda, Vin−, Vin+, its R100 shunt (0.1 Ω) between, and at its far edge two holes for a screw terminal, the same Vin− and Vin+ for thick wires.
        </p>
        <ul class="mb-2 list-disc space-y-1 pl-5">
          <li><b>To the bridge:</b> Vcc to its 3V (3.3 V), Gnd, Scl, Sda.</li>
          <li><b>The current:</b> the shunt in series with the load, on the supply's + side, on the header's pins: the supply's + to Vin+, Vin− to the load's +.</li>
          <li><b>The voltage:</b> nothing to add. The INA219 reads the bus voltage at Vin−, what the load gets.</li>
          <li><b>One ground:</b> the supply's −, the load's −, the module's Gnd and the bridge's GND all joined: without it the bus voltage means nothing. Each board has one GND pin, so they meet on a breadboard's − rail (one strip), each wire in a hole of its own.</li>
        </ul>
        <p>
          Up to about 3.2 A with its R100 (±320 mV across 0.1 Ω) and 26 V. A first test: a 5 V USB supply and a 100 Ω resistor (½ W) as the load, about 50 mA. Other boards: the <RouterLink to="/ina226" class="text-emerald-700 underline dark:text-emerald-400">INA226 page</RouterLink> and the <RouterLink to="/ina231" class="text-emerald-700 underline dark:text-emerald-400">INA231 page</RouterLink>. New to the bridge? <RouterLink to="/get-started" class="text-emerald-700 underline dark:text-emerald-400">Get started</RouterLink>.
        </p>
      </div>
    </template>
  </PowerMonitorPage>
</template>
