<script setup lang="ts">
import { compareBids, projectBids } from '~/utils/projectScenario'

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
const series = {
  variable: { name: 'Bid A (€m)', color: 'var(--accent)' },
  fixed: { name: 'Bid B (€m)', color: 'var(--warm)' },
}
const decimal = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 })

function euros(millions: number): string {
  return `€${decimal.format(millions)}m`
}

function years(duration: number): string {
  return `${decimal.format(duration)} ${duration === 1 ? 'year' : 'years'}`
}

function reset(): void {
  risk.value = defaults.risk
  fixedCost.value = defaults.fixedCost
}
</script>

<template>
  <section class="scenario" aria-label="Compare two construction bids">
    <div class="workspace">
      <div class="controls">
        <div class="toolbar">
          <h2>Assumptions</h2>
          <button type="button" @click="reset">
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path d="M3 3v5h5M3 8a7 7 0 1 1 .8 6" />
            </svg>
            Reset
          </button>
        </div>
        <div class="slider">
          <label for="overrun">Overrun risk for A <strong>{{ risk }}%</strong></label>
          <input id="overrun" v-model.number="risk" type="range" min="0" max="100" step="1"
            :aria-valuetext="risk + '%'" aria-describedby="risk-note">
          <p id="risk-note">A costs {{ euros(onPlan.cost) }} and takes {{ years(onPlan.years) }}. An overrun raises that to {{ euros(overrun.cost) }} and {{ years(overrun.years) }}.</p>
        </div>
        <div class="slider benchmark">
          <label for="fixed-bid">Fixed cost of B <strong>{{ euros(fixedCost) }}</strong></label>
          <input id="fixed-bid" v-model.number="fixedCost" type="range" :min="onPlan.cost + 1" :max="overrun.cost - 1" step="1"
            :aria-valuetext="fixedCost + ' million euros'" aria-describedby="bid-note">
          <p id="bid-note">B takes {{ years(fixedYears) }}. We assume it always finishes on budget and on time.</p>
        </div>
      </div>
      <figure>
        <div class="totals">
          <div>
            <h2>Bid A</h2>
            <strong>{{ euros(comparison.expectedCost) }}</strong>
            <span>{{ years(comparison.expectedYears) }} on average</span>
          </div>
          <div class="benchmark">
            <h2>Bid B</h2>
            <strong>{{ euros(fixedCost) }}</strong>
            <span>{{ years(fixedYears) }} fixed</span>
          </div>
        </div>
        <div class="plot">
          <ClientOnly>
            <LineChart :data="curves" :categories="series" x-axis="probability" :height="220"
              :x-formatter="(value: number) => value + '%'" :y-formatter="euros" :x-num-ticks="5"
              :y-domain="[0, overrun.cost]" :y-explicit-ticks="[0, 10, 20, 30, 40, 50]" :duration="0" hide-legend
              :reference-lines="[{ x: risk, color: 'var(--muted)', strokeDasharray: '4 4' }]"
              :theme="{
                axis: { tickColor: 'var(--muted)', lineColor: 'var(--line)' },
                grid: { color: 'var(--line)' },
                tooltip: { bg: 'var(--raised)', fg: 'var(--ink)', border: 'var(--line)' },
              }"
              aria-label="Expected cost in millions of euros by overrun probability for bid A" />
          </ClientOnly>
        </div>
        <figcaption>Expected cost by overrun risk for A. The dashed line marks {{ risk }}%.</figcaption>
      </figure>
    </div>
    <div class="result" aria-live="polite" aria-atomic="true">
      <p v-if="difference === 0">Both bids have the same expected cost.</p>
      <p v-else>Bid {{ difference > 0 ? 'B' : 'A' }} costs {{ euros(Math.abs(difference)) }} less on average.</p>
      <span>Costs break even at {{ decimal.format(comparison.breakEvenPercent) }}% risk. Below that, A costs less on average. Above it, B does.</span>
    </div>
    <details>
      <summary>How the calculation works</summary>
      <p>Bid A’s expected cost is the probability-weighted average of two outcomes.</p>
      <p class="equation">{{ 100 - risk }}% × {{ euros(onPlan.cost) }} + {{ risk }}% × {{ euros(overrun.cost) }} = {{ euros(comparison.expectedCost) }}</p>
      <p>We use the same weights for delivery time. The cost threshold is the extra price of B over A’s original quote divided by the extra cost of A’s overrun.</p>
      <p>These figures are fictional. Real bids may both overrun. A procurement review would also need evidence on quality, delay costs and how much risk the public budget can absorb.</p>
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
.totals { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
.totals h2 { color: var(--series); font-weight: 750; display: flex; gap: .5rem; align-items: center; font-size: .85rem; }
.totals h2::before { content: ''; width: 1rem; height: 3px; border-radius: 2px; background: currentColor; }
.totals strong { font-size: clamp(1.45rem, 4.7cqi, 2.1rem); line-height: 1.35; letter-spacing: -.045em; display: block; }
.plot { height: 220px; margin: 1rem .75rem 0 0; }
.plot :deep(svg) { overflow: visible; }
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
