<script setup lang="ts">
import { buildBlueprint, investigations } from '#shared/investigations'

const activeAnchor = useActiveAnchor()
const { data: entries } = await useResearch()
const chapters = computed(() => buildBlueprint(entries.value))
const articles = computed(() => chapters.value.flatMap(chapter => chapter.entries))
const outline = computed(() => [
  ...chapters.value.map(chapter => ({ id: chapter.id, text: chapter.title })),
  { id: 'open-decisions', text: 'Research tracker' },
])
const views = ['Chapters', 'Rules', 'Index'] as const
const view = ref<typeof views[number]>('Chapters')
const jump = useTemplateRef('jump')
function closeOnExit(event: FocusEvent) {
  if (!(event.relatedTarget instanceof Node && jump.value?.contains(event.relatedTarget))) closeJump()
}
function closeJump() {
  if (jump.value) jump.value.open = false
}
</script>

<template>
  <article id="entries" class="blueprint">
    <p class="eyebrow">Germany / Working draft</p>
    <h1 class="page-title">Blueprint</h1>
    <p class="lead">How we would govern Germany. Start with a chapter for the overall design, then explore the rules that put it into practice.</p>
    <div id="proposals" class="blueprint-toolbar">
      <details ref="jump" class="chapter-jump" @focusout="closeOnExit" @keydown.esc="closeJump">
        <summary><SiteIcon name="list" /> {{ chapters.length }} chapters · {{ articles.length }} proposals <SiteIcon name="chevron" /></summary>
        <nav aria-label="Jump to chapter">
          <a v-for="item in outline" :key="item.id" :href="'#' + item.id" @click="closeJump">{{ item.text }}</a>
        </nav>
      </details>
      <div class="filters" role="group" aria-label="Show proposals as">
        <button v-for="mode in views" :key="mode" class="filter" :aria-pressed="view === mode" @click="view = mode">{{ mode }}</button>
      </div>
    </div>
    <div class="chapter-grid" :class="{ detailed: view === 'Rules' }">
      <section v-for="(chapter, index) in chapters" :id="chapter.id" :key="chapter.id" class="chapter"
        :class="{ 'chapter-current': activeAnchor === chapter.id }">
        <h2><a :href="'#' + chapter.id"><span>{{ String(index + 1).padStart(2, '0') }}</span>{{ chapter.title }}</a></h2>
        <NuxtLink v-for="entry in chapter.entries" :id="'rule-' + entry.path.slice(1).replaceAll('/', '-')" :key="entry.path"
          :to="entry.path" class="chapter-link" :class="{ primary: entry.path === chapter.overviewPath, compact: view === 'Index' }">
          <strong>{{ entry.title }}</strong><SiteIcon :name="entry.path === chapter.overviewPath ? 'forward' : 'chevron'" />
          <span v-show="view === 'Rules' || (view === 'Chapters' && entry.path === chapter.overviewPath)">{{ entry.proposal || entry.summary }}</span>
        </NuxtLink>
      </section>
    </div>
    <section id="open-decisions" class="chapter">
      <h2>Research tracker</h2>
      <p>These questions remain open to challenge. Follow the evidence and outstanding checks on GitHub.</p>
      <div class="issue-list">
        <a v-for="item in investigations" :id="'issue-' + item.id" :key="item.id" :class="{ 'anchor-selected': activeAnchor === 'issue-' + item.id }" :href="repositoryUrl + '/issues/' + item.id">
          <span>#{{ item.id }}</span>{{ item.question }}<ArrowOut />
        </a>
      </div>
    </section>
    <LabLink />
  </article>
</template>
