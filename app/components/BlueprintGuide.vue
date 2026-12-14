<script setup lang="ts">
import { investigations } from '#shared/investigations'
const activeAnchor = useActiveAnchor()
const { data: entries } = await useResearch()
const chapters = computed(() => entries.value.filter(item => item.path.startsWith('/blueprint/')))
const proposals = computed(() => entries.value.filter(item => item.proposal))
const outline = [
  { id: 'foundations', text: 'Foundations' },
  { id: 'proposals', text: 'Proposed rules' },
  { id: 'open-decisions', text: 'Open decisions' },
]
</script>

<template>
  <div class="document">
    <DocumentOutline :items="outline" />
    <article id="entries" class="document-main">
      <p class="eyebrow">Design for Germany / Working draft</p>
      <h1 class="page-title">Blueprint</h1>
      <p class="lead">Our proposed rules for a rebuilt German state. Start with the principles, then inspect each decision and its evidence.</p>
      <section id="foundations" class="chapter">
        <h2><span>01</span> Foundations</h2>
        <NuxtLink v-for="entry in chapters" :key="entry.path" :to="entry.path" class="chapter-link">
          <strong>{{ entry.title }}</strong><SiteIcon name="forward" />
          <span>{{ entry.summary }}</span>
        </NuxtLink>
      </section>
      <section id="proposals" class="chapter">
        <h2><span>02</span> Proposed rules</h2>
        <p>Each draft rule links to its full argument. The proposals share a budget, so a saving can only be spent once.</p>
        <div class="rules">
          <div v-for="entry in proposals" :key="entry.path" :id="'rule-' + entry.path.split('/').slice(1).join('-')">
            <h3>{{ subjectTitle(entry.subject) }}</h3>
            <p>{{ entry.proposal }}</p>
            <NuxtLink :to="entry.path" class="text-blue font-semibold text-sm">{{ entry.title }} <SiteIcon name="forward" /></NuxtLink>
          </div>
        </div>
      </section>
      <section id="open-decisions" class="chapter">
        <h2><span>03</span> Open decisions</h2>
        <p>The complete constitution, agency structure, tax rates and consolidated budget remain open. Explore the research behind the next decisions.</p>
        <div class="issue-list">
          <a v-for="item in investigations" :class="{ 'anchor-selected': activeAnchor === 'issue-' + item.id }" :id="'issue-' + item.id" :key="item.id" :href="repositoryUrl + '/issues/' + item.id">
            <span>#{{ item.id }}</span>{{ item.question }}<ArrowOut />
          </a>
        </div>
      </section>
      <LabLink />
    </article>
  </div>
</template>
