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
const compact = ref(false)
</script>

<template>
  <div class="document">
    <DocumentOutline :items="outline" />
    <article id="entries" class="document-main">
      <p class="eyebrow">Germany / Working draft</p>
      <h1 class="page-title">Blueprint</h1>
      <p class="lead">How we would rebuild Germany. Read the rules in order or jump to a decision to see who is responsible, what it costs and how to challenge it.</p>
      <div id="proposals" class="blueprint-toolbar">
        <span>{{ chapters.length }} chapters · {{ articles.length }} proposals</span>
        <div class="filters" role="group" aria-label="Show proposals as">
          <button class="filter" :aria-pressed="!compact" @click="compact = false">Rules</button>
          <button class="filter" :aria-pressed="compact" @click="compact = true">Index</button>
        </div>
      </div>
      <section v-for="(chapter, index) in chapters" :id="chapter.id" :key="chapter.id" class="chapter">
        <h2><a :href="'#' + chapter.id"><span>{{ String(index + 1).padStart(2, '0') }}</span>{{ chapter.title }}</a></h2>
        <NuxtLink v-for="entry in chapter.entries" :id="'rule-' + entry.path.slice(1).replaceAll('/', '-')" :key="entry.path"
          :to="entry.path" class="chapter-link" :class="{ compact }">
          <strong>{{ entry.title }}</strong><SiteIcon name="forward" />
          <span v-show="!compact">{{ entry.proposal || entry.summary }}</span>
        </NuxtLink>
      </section>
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
  </div>
</template>
