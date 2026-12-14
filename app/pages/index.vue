<script setup lang="ts">
import { sections } from '#shared/subjects'

const site = useSiteConfig()
useSeoMeta({ title: 'Germany, reimagined.', description: site.description, ogTitle: 'GOVERNAIT · Germany, reimagined.', ogDescription: site.description })
const { data: entries } = await useResearch()
const selected = ref('')
const visible = computed(() => entries.value.filter(entry => !selected.value || entry.path.startsWith('/' + selected.value + '/')))
</script>

<template>
  <div class="wrap">
    <section class="hero grid items-center gap-7 md:grid-cols-[.96fr_1.04fr]">
      <div>
        <p class="eyebrow flex items-center gap-3"><span class="bg-blue h-0.5 w-8"/>Common sense, put to the test</p>
        <h1 class="my-6">Germany,<br><em>reimagined.</em></h1>
        <p class="max-w-[30rem] text-muted text-lg lg:text-xl leading-relaxed">If we could rebuild the German state from scratch, what would we keep, change or leave behind?</p>
        <div class="flex flex-wrap items-center gap-x-7 gap-y-4 mt-8 text-sm font-bold">
          <NuxtLink to="/blueprint" class="cta">Read the blueprint <span aria-hidden="true">→</span></NuxtLink>
          <NuxtLink to="/atlas" class="underlink">Explore the atlas</NuxtLink>
        </div>
      </div>
      <img src="/reichstag.svg" width="1080" height="650" alt="An engraving of the Reichstag building in Berlin" class="w-full" fetchpriority="high">
    </section>
    <section class="border-t border-ink pt-8 pb-16 md:pb-24" aria-labelledby="latest">
      <div class="flex flex-wrap items-center justify-between gap-4 mb-7">
        <h2 id="latest" class="title">Latest research</h2>
        <div class="flex gap-1 md:gap-2 flex-wrap" role="group" aria-label="Filter research">
          <button v-for="(section, key) in { '': { title: 'All' }, ...sections }" :key="key"
            class="filter" :aria-pressed="selected === key" @click="selected = key">{{ section.title }}</button>
        </div>
      </div>
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        <EntryCard v-for="entry in visible" :key="entry.path" :entry="entry" />
      </div>
    </section>
  </div>
</template>
