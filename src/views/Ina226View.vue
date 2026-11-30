<script setup>
// The INA226's board (eight pins in a row: IN+, IN-, VBS, ALE, SDA, SCL,
// GND, VCC; an R100 shunt) on the shared power monitor page; its wiring drawn
// (ch32v00x scripts/wiring/mcp2221-ina226.py)
import PowerMonitorPage from '../components/PowerMonitorPage.vue';
import SvgDrawing from '../components/SvgDrawing.vue';
</script>

<template>
  <PowerMonitorPage title="INA226">
    <template #board>
      <SvgDrawing src="/setup-ina226.svg" alt="An MCP2221A breakout wired to a blue INA226 module seen from its front: SDA to SDA, SCL to SCL, 3V to VCC; the breakout's GND, the module's GND and the supply and load minus all into a breadboard's minus rail; IN+ led to the supply plus; IN minus into the rail's plus row, the load's plus from it; VBS tied to IN minus by a short jumper wire soldered across the two pins; a plug on each of the module's header pins but VBS and ALE" class="mx-auto w-full lg:w-3/5" />
      <div class="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        <p class="mb-2">
          The blue INA226 board, drawn from its front with its header soldered on: eight pins in a row, IN+, IN−, VBS, ALE, SDA, SCL, GND, VCC, and two big pads for IN+ and IN− beside its R100 shunt (0.1 Ω), for thick wires.
        </p>
        <ul class="mb-2 list-disc space-y-1 pl-5">
          <li><b>To the bridge:</b> VCC to its 3V (3.3 V), GND, SCL, SDA. ALE (its alert pin) stays free.</li>
          <li><b>The current:</b> the shunt in series with the load, on the supply's + side: the supply's + to IN+, IN− into the breadboard's + row, and the load's + from that row: the row is the load's supply.</li>
          <li><b>The voltage:</b> VBS (its VBUS) tied to IN− by a short jumper wire soldered across the two pins, to read what the load gets (IN−'s pin keeps its plug).</li>
          <li><b>One ground:</b> the supply's −, the load's −, the module's GND and the bridge's GND all joined: without it the bus voltage means nothing. Each board has one GND pin, so they meet on a breadboard's − rail (one strip), each wire in a hole of its own.</li>
        </ul>
        <p>
          Up to about 0.82 A with its R100 (±81.92 mV across 0.1 Ω) and 36 V. A first test: a 5 V USB supply and a 100 Ω resistor (½ W) as the load, about 50 mA. Another board, a 7-pin header: the <RouterLink to="/ina231" class="text-emerald-700 underline dark:text-emerald-400">INA231 page</RouterLink>. New to the bridge? <RouterLink to="/get-started" class="text-emerald-700 underline dark:text-emerald-400">Get started</RouterLink>.
        </p>
      </div>
    </template>
  </PowerMonitorPage>
</template>
