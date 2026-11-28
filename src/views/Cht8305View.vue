<script setup>
// The CHT8305C on the shared humidity page; the red CH83XX board's wiring (from shop photos)
import { Cht8305 } from 'atiic';
import HumidityPage from '../components/HumidityPage.vue';
</script>

<template>
  <HumidityPage
    :driver="Cht8305" :response-s="8" drawing="/setup-cht8305.svg"
    drawing-alt="An MCP2221A breakout wired to a small red CHT8305C module seen from its back: SDA to SDA, SCL to SCL, GND to GND, 3V to VCC"
    drawing-caption="The small red board (marked CH83XX), from its back: four wires, SDA, SCL, GND, and the bridge's 3V to VCC. It ties the chip's AD0, so it answers at 0x40, and doesn't bring out ALERT; on a bare chip AD0 picks the address (GND or open 0x40, VCC 0x44, SDA 0x48, SCL 0x4C)."
  >
    <template #intro>
      Sensylink's humidity and temperature sensor: the air's moisture and warmth, with an alert pin for when either climbs too high. Live over a USB-to-I²C bridge.
    </template>
    <template #measures="{ readMs }">
      <p class="mb-2">
        A humidity sensor and a temperature sensor (how they work: <RouterLink to="/physics/humidity" class="text-emerald-700 underline dark:text-emerald-400">Humidity and dew point</RouterLink>), each in 14 bits. Within ±3 %RH at 50 %RH and ±0.5 °C between 0 and 50 °C at most.
      </p>
      <p class="mb-2">
        Registers, as the <RouterLink to="/hdc1080" class="text-emerald-700 underline dark:text-emerald-400">HDC1080</RouterLink>'s, nearly: pointing at its temperature register starts both conversions; it refuses to answer until they're done (ours took about 10 ms; its maker says wait over 20). Then four bytes: <span class="font-mono">T = 165 × S / (2¹⁶ − 1) − 40</span>, <span class="font-mono">RH = 100 × S / (2¹⁶ − 1)</span>. No checksum.
      </p>
      <p class="mb-2">
        <b>Its alert:</b> two high limits, 80 %RH and 60 °C from power-up; reach either and its ALERT pin goes low. Four can share a bus, by the AD0 pin.
      </p>
      <p>
        <b>Every {{ readMs / 1000 }} s:</b> its datasheet's limit against self-heating, one measurement a second.
      </p>
    </template>
  </HumidityPage>
</template>
