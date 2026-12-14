<script setup lang="ts">
const paths = {
  overview: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  atlas: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15M15 6v15',
  blueprint: 'M12 6C8 3 5 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-3-1-6-1-10 2v15',
  questions: 'M8 20H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-6l-4 2v-2M9.3 9a2.7 2.7 0 1 1 4.4 2.1C12.5 12 12 12 12 13M12 16h.01',
  lab: 'M9 3h6M10 3v6L4 18q-1.6 3 2 3h12q3.6 0 2-3l-6-9V3M7 14h10',
  method: 'M12 22A10 10 0 1 0 12 2a10 10 0 0 0 0 20M12 11v5m0-9h.01',
  search: 'M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 1 0 0 15M16 16l5 5',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M19 5 5 19',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z',
  issues: 'M12 22A10 10 0 1 0 12 2a10 10 0 0 0 0 20M14 12a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
  forward: 'M5 12h14M13 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  chevron: 'm9 6 6 6-6 6',
  link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7L12 5M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19',
  bank: 'M2 9h20L12 3 2 9M5 12v6M10 12v6M14 12v6M19 12v6M2 21h20',
  money: 'M20 6a9 9 0 1 0 0 12M3 10h12M3 14h12',
  people: 'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 4a4 4 0 0 1 0 8M18 15a5 5 0 0 1 4 5v1',
  world: 'M12 22A10 10 0 1 0 12 2a10 10 0 0 0 0 20M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01',
  panel: 'M3 4h18v16H3zM9 4v16',
  check: 'm4 12 5 5 11-11',
  document: 'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h4',
} as const
defineProps<{ name: keyof typeof paths }>()
</script>

<template>
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="icon">
    <path :d="paths[name]" />
  </svg>
</template>
