<script setup>
// A sensor not answering (a gap, lib/useSources.js or lib/useImu.js): an
// amber frame round the whole browser view, so it's seen however far down a
// long page one is; it takes no clicks and covers nothing, and goes when the
// sensor answers again. The page's own note says what's going on.
defineProps({ chip: { type: String, default: '' } });
</script>

<template>
  <div class="pointer-events-none fixed inset-0 z-40 border-4 border-amber-400 dark:border-amber-500" aria-hidden="true">
    <span class="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-t-md bg-amber-400 px-3 py-0.5 text-sm font-medium text-amber-950 dark:bg-amber-500">
      {{ chip ? `${chip} not answering` : 'sensor not answering' }}
    </span>
  </div>
</template>
