<script setup lang="ts">
import { subjects, sections } from '#shared/subjects'

const route = useRoute()
const section = sectionFor(route.path)
if (!section) throw createError({ statusCode: 404, statusMessage: 'Section not found' })
const { data: entries } = await useResearch()
const current = computed(() => entries.value.filter(entry => entry.path.startsWith(route.path.replace(/\/$/, '') + '/')))
const groups = [...new Set(subjects.map(subject => subject.group))]
useSeoMeta({ title: section.title, description: section.intro, ogTitle: section.title, ogDescription: section.intro })
</script>

<template>
  <div class="wrap py-14 md:py-20">
    <p class="eyebrow">GOVERNAIT / Research</p>
    <h1 class="page-title">{{ section.title }}</h1>
    <p class="lead">{{ section.intro }}</p>
    <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-10">
      <EntryCard v-for="entry in current" :key="entry.path" :entry="entry" />
    </div>
    <section v-if="section === sections.atlas" class="mt-16 border-t border-ink pt-8">
      <h2 class="title">The research agenda</h2>
      <p class="mt-3 text-muted">Thirteen subjects. Each open question is a starting point for future research.</p>
      <div v-for="group in groups" :key="group" class="grid md:grid-cols-[1fr_2fr] gap-5 border-t border-rule pt-7 mt-8">
        <h3 class="eyebrow">{{ group }}</h3>
        <div class="grid gap-5">
          <div v-for="subject in subjects.filter(item => item.group === group)" :key="subject.id">
            <h4 class="font-bold">{{ subject.title }}</h4>
            <p class="text-muted">{{ subject.question }}</p>
            <NuxtLink v-for="entry in entries.filter(item => item.subject === subject.id)" :key="entry.path" :to="entry.path" class="block text-blue text-sm mt-1">{{ entry.title }} →</NuxtLink>
          </div>
        </div>
      </div>
    </section>
    <section v-if="section === sections.blueprint" class="mt-14 border-t border-ink pt-8">
      <h2 class="title">What we would change</h2>
      <div v-for="entry in entries.filter(item => item.proposal)" :key="entry.path" class="py-5 border-b border-rule">
        <p class="max-w-3xl mb-2 text-xl">{{ entry.proposal }}</p>
        <NuxtLink :to="entry.path" class="font-bold text-blue text-sm">Read the reasoning →</NuxtLink>
      </div>
      <p class="lead mt-7">Still open</p>
      <p class="max-w-2xl mt-3">The full constitutional text, institutional structure, tax rates and consolidated budget are still being developed. Proposals here are subject to revision.</p>
    </section>
  </div>
</template>
