<script setup lang="ts">
import { sections } from '#shared/subjects'

const site = useSiteConfig()
const { data: entries } = await useResearch()
useHomeSchema()
useSeoMeta({ title: 'Germany, reimagined.', description: site.description, ogTitle: 'GOVERNAIT · Germany, reimagined.', ogDescription: site.description })
const selected = ref('')
const visible = computed(() => entries.value.filter(entry => !selected.value || entry.path.startsWith('/' + selected.value + '/')))
</script>

<template>
  <div class="wrap home">
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow flex items-center gap-3"><span class="bg-blue h-px w-7" />Common sense, put to the test</p>
        <h1>Germany,<br><em>reimagined.</em></h1>
        <p class="hero-intro">If we could rebuild the German state from scratch, what would we keep, change or leave behind?</p>
        <div class="flex flex-wrap gap-3 mt-7">
          <NuxtLink to="/blueprint" class="cta">Read the blueprint <SiteIcon name="forward" /></NuxtLink>
          <NuxtLink to="/atlas" class="cta secondary">Explore the atlas</NuxtLink>
        </div>
      </div>
      <div class="engraving">
        <img src="/reichstag.svg" width="1080" height="650" alt="The Reichstag building in Berlin" fetchpriority="high">
      </div>
    </section>
    <section id="entries" aria-labelledby="library-title">
      <div class="flex flex-wrap gap-y-4 gap-x-6 items-center justify-between mb-5">
        <h2 class="title" id="library-title">Research library</h2>
        <div class="filters" role="group" aria-label="Filter research">
          <button v-for="(section, key) in { '': { title: 'All' }, ...sections }" :key="key"
            class="filter" :aria-pressed="selected === key" @click="selected = key">{{ section.title }}</button>
        </div>
      </div>
      <div class="entry-list">
        <EntryCard v-for="entry in visible" :key="entry.path" :entry="entry" />
      </div>
    </section>
    <LabLink />
  </div>
</template>
