<script setup lang="ts">
import { compareBids, projectBids } from '~/utils/projectScenario'

const { t, locale } = useI18n()
const defaults = { risk: 30, fixedCost: 14 }
const risk = ref(defaults.risk)
const fixedCost = ref(defaults.fixedCost)
const { onPlan, overrun, fixedYears } = projectBids
const comparison = computed(() => compareBids(risk.value, fixedCost.value))
const difference = computed(() => comparison.value.expectedCost - fixedCost.value)
const curves = computed(() => Array.from({ length: 101 }, (_, probability) => ({
  probability,
  variable: compareBids(probability, fixedCost.value).expectedCost,
  fixed: fixedCost.value,
})))
const series = computed(() => ({
  variable: { name: t('lab.series', { name: 'A' }), color: 'var(--accent)' },
  fixed: { name: t('lab.series', { name: 'B' }), color: 'var(--warm)' },
}))
const decimal = computed(() => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 2 }))
const percentage = computed(() => new Intl.NumberFormat(locale.value, { style: 'percent', maximumFractionDigits: 2 }))

function percent(value: number): string {
  return percentage.value.format(value / 100)
}

function euros(millions: number): string {
  return t('lab.cost', { amount: decimal.value.format(millions) })
}

function years(duration: number): string {
  return t(duration === 1 ? 'lab.year' : 'lab.years', { duration: decimal.value.format(duration) })
}

function reset(): void {
  risk.value = defaults.risk
  fixedCost.value = defaults.fixedCost
}
</script>

<template>
  <section class="scenario" :aria-label="t('lab.compare')">
    <div class="workspace">
      <div class="controls">
        <div class="toolbar">
          <h2>{{ t('lab.assumptions') }}</h2>
          <button type="button" @click="reset">
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M3 3v5h5M3 8a7 7 0 1 1 .8 6" />
            </svg>
            {{ t('lab.reset') }}
          </button>
        </div>
        <div class="slider">
          <label for="overrun">{{ t('lab.risk') }} <strong>{{ percent(risk) }}</strong></label>
          <input id="overrun" v-model.number="risk" type="range" min="0" max="100" step="1"
            :aria-valuetext="percent(risk)" aria-describedby="risk-note">
          <p id="risk-note">{{ t('lab.riskNote', {
            cost: euros(onPlan.cost), duration: years(onPlan.years),
            overrunCost: euros(overrun.cost), overrunDuration: years(overrun.years),
          }) }}</p>
        </div>
        <div class="slider benchmark">
          <label for="fixed-bid">{{ t('lab.fixed') }} <strong>{{ euros(fixedCost) }}</strong></label>
          <input id="fixed-bid" v-model.number="fixedCost" type="range" :min="onPlan.cost + 1" :max="overrun.cost - 1" step="1"
            :aria-valuetext="t('lab.costSpoken', { amount: decimal.format(fixedCost) })" aria-describedby="bid-note">
          <p id="bid-note">{{ t('lab.fixedNote', { duration: years(fixedYears) }) }}</p>
        </div>
      </div>
      <figure>
        <div class="totals">
          <div>
            <h2>{{ t('lab.bid', { name: 'A' }) }}</h2>
            <strong>{{ euros(comparison.expectedCost) }}</strong>
            <span>{{ t('lab.averageTime', { duration: years(comparison.expectedYears) }) }}</span>
          </div>
          <div class="benchmark">
            <h2>{{ t('lab.bid', { name: 'B' }) }}</h2>
            <strong>{{ euros(fixedCost) }}</strong>
            <span>{{ t('lab.fixedTime', { duration: years(fixedYears) }) }}</span>
          </div>
        </div>
        <div class="plot">
          <ClientOnly>
            <LineChart :data="curves" :categories="series" x-axis="probability" :height="220"
              :x-formatter="percent" :y-formatter="euros" :x-num-ticks="5"
              :y-domain="[0, overrun.cost]" :y-explicit-ticks="[0, 10, 20, 30, 40, 50]" :duration="0" hide-legend
              :reference-lines="[{ x: risk, color: 'var(--muted)', strokeDasharray: '4 4' }]"
              :theme="{
                axis: { tickColor: 'var(--muted)', lineColor: 'var(--line)' },
                grid: { color: 'var(--line)' },
                tooltip: { bg: 'var(--raised)', fg: 'var(--ink)', border: 'var(--line)' },
              }"
              :aria-label="t('lab.plot')" :accessible-data-table="false">
              <template #tooltip="{ values }">
                <div v-if="values" class="bid-tooltip">
                  <strong>{{ t('lab.risk') }} {{ percent(values.probability) }}</strong>
                  <p>{{ t('lab.bid', { name: 'A' }) }} {{ euros(values.variable) }}</p>
                  <p>{{ t('lab.bid', { name: 'B' }) }} {{ euros(values.fixed) }}</p>
                </div>
              </template>
            </LineChart>
          </ClientOnly>
          <div class="sr-only">
            <table>
              <caption>{{ t('lab.plot') }}</caption>
              <thead>
                <tr>
                  <th scope="col">{{ t('lab.risk') }}</th>
                  <th scope="col">{{ series.variable.name }}</th>
                  <th scope="col">{{ series.fixed.name }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in curves" :key="row.probability">
                  <th scope="row">{{ percent(row.probability) }}</th>
                  <td>{{ decimal.format(row.variable) }}</td>
                  <td>{{ decimal.format(row.fixed) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <figcaption>{{ t('lab.caption', { risk: percent(risk) }) }}</figcaption>
      </figure>
    </div>
    <div class="result" aria-live="polite" aria-atomic="true">
      <p v-if="difference === 0">{{ t('lab.equal') }}</p>
      <p v-else>{{ t('lab.cheaper', { name: difference > 0 ? 'B' : 'A', difference: euros(Math.abs(difference)) }) }}</p>
      <span>{{ t('lab.threshold', { risk: percent(comparison.breakEvenPercent) }) }}</span>
    </div>
    <details>
      <summary>{{ t('lab.calculation') }}</summary>
      <p>{{ t('lab.expectedCost') }}</p>
      <p class="equation">{{ percent(100 - risk) }} × {{ euros(onPlan.cost) }} + {{ percent(risk) }} × {{ euros(overrun.cost) }} = {{ euros(comparison.expectedCost) }}</p>
      <p>{{ t('lab.weights') }}</p>
      <p>{{ t('lab.limitations') }}</p>
    </details>
  </section>
</template>

<style scoped>
.scenario {
  --series: var(--accent);
  --gutter: clamp(1rem, 3cqi, 1.7rem);
  /* Keep the chart's absolute screen reader table within the plot's panel. */
  position: relative;
  container-type: inline-size;
  background: var(--surface);
  color: var(--ink);
  font-size: .9rem;
  font-variant-numeric: tabular-nums;
  border: 1px solid var(--line);
  border-radius: 1rem;
  overflow: clip;
}
.workspace { display: grid; grid-template-columns: minmax(255px, 2fr) minmax(0, 3fr); }
.controls, figure, .result { padding: var(--gutter); }
.controls { background: var(--raised); border-right: 1px solid var(--line); }
.toolbar, label, button { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
.toolbar h2 { font-size: 1.05rem; font-weight: 700; }
button, summary { cursor: pointer; color: var(--muted); font-weight: 650; font-size: .83rem; }
button { min-height: 2rem; }
button:hover, summary:hover { color: var(--ink); }
.slider { margin-top: 1.4rem; }
.benchmark { --series: var(--warm); }
label { font-weight: 650; }
label strong { color: var(--series); font-size: 1.1rem; }
input { accent-color: var(--series); width: 100%; display: block; cursor: pointer; height: 2.35rem; }
.slider p, figcaption, .result span, details p, .totals span { color: var(--muted); font-size: .825rem; line-height: 1.55; }
.totals { display: grid; grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr)); gap: 1rem; }
.totals h2 { color: var(--series); font-weight: 750; display: flex; gap: .5rem; align-items: center; font-size: .85rem; }
.totals h2::before { content: ''; width: 1rem; height: 3px; border-radius: 2px; background: currentColor; }
.totals strong { font-size: clamp(1.45rem, 4.7cqi, 2.1rem); line-height: 1.35; letter-spacing: -.045em; display: block; }
.plot { height: 220px; margin: 1rem .75rem 0 0; }
.plot :deep(svg) { overflow: visible; }
.bid-tooltip { background: var(--raised); border: 1px solid var(--line); padding: .6rem; border-radius: .5rem; color: var(--ink); font-size: .8rem; }
.result { border-block: 1px solid var(--line); background: color-mix(in srgb, var(--positive) 6%, var(--surface)); }
.result p { color: var(--positive); font-weight: 700; font-size: 1.05rem; margin-bottom: .3rem; }
details { padding: 0 var(--gutter); }
summary { padding: .95rem 0; }
details p { margin: 0 0 1rem; }
.equation { font-weight: 700; color: var(--ink); }
@container (width < 660px) {
  .workspace { grid-template-columns: minmax(0, 1fr); }
  .controls { border-right: 0; border-bottom: 1px solid var(--line); }
  .slider { margin-top: .8rem; }
}
</style>
