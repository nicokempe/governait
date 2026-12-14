<script setup lang="ts">
import type { EntriesCollectionItem } from '@nuxt/content'

const { chart } = defineProps<{ chart: NonNullable<EntriesCollectionItem['chart']> }>()
const percentage = ref(false)
const highlighted = ref<number | null>(null)
const palette = ['#4989ed', '#6398e3', '#30b7c8', '#e49353', '#3f967f', '#83b9ae', '#9c5d40', '#9f87c4', '#69428d', '#a8acbb']
const total = computed(() => chart.rows.reduce((sum, item) => sum + item.value, 0))
const categories = computed(() => Object.fromEntries(chart.rows.map((row, index) => [
  row.label, { name: row.label, color: highlighted.value === null || highlighted.value === index ? palette[index] : 'var(--line)' },
])))
const amount = computed(() => highlighted.value === null ? total.value : chart.rows[highlighted.value]?.value ?? total.value)
function formatValue(value: number): string {
  if (percentage.value) return (value / total.value * 100).toFixed(2) + '%'
  if (chart.unit === '€') return '€' + value.toFixed(2)
  return value.toLocaleString('en-GB')
}
</script>

<template>
  <figure class="figure">
    <div class="flex flex-wrap gap-4 items-center justify-between mb-4">
      <h2 class="text-xl font-bold">{{ chart.title }}</h2>
      <div class="flex" role="group" aria-label="Display figures as">
        <button class="filter" :aria-pressed="!percentage" @click="percentage = false">{{ chart.unit === '€' ? 'Euros' : 'People' }}</button>
        <button class="filter" :aria-pressed="percentage" @click="percentage = true">Share</button>
      </div>
    </div>
    <div class="grid xl:grid-cols-[250px_1fr] items-center gap-x-5">
      <div class="relative h-64 min-w-0" aria-hidden="true">
        <ClientOnly>
          <DonutChart :data="chart.rows.map(row => percentage ? Number((100 * row.value / total).toFixed(2)) : row.value)" :categories="categories" :height="256" :arc-width="37" :pad-angle="1"
            :duration="0" hide-legend :accessible-data-table="false" />
        </ClientOnly>
        <span class="absolute inset-0 flex flex-col items-center justify-center text-xl font-bold pointer-events-none">
          <span class="text-xs text-muted mb-1">{{ highlighted === null ? 'Total' : 'Selected' }}</span>
          {{ formatValue(amount) }}
        </span>
      </div>
      <div>
        <button v-for="(row, index) in chart.rows" :key="row.label" class="chart-row" :aria-pressed="highlighted === index"
          @click="highlighted = highlighted === index ? null : index">
          <span class="size-3 rounded-sm" :style="{ backgroundColor: palette[index] }" />
          <span>{{ row.label }}</span><strong>{{ formatValue(row.value) }}</strong>
        </button>
      </div>
    </div>
    <figcaption class="text-sm text-muted mt-5 border-t border-rule pt-4">{{ chart.note }} Select a row to isolate it. Select again to reset.</figcaption>
  </figure>
</template>
