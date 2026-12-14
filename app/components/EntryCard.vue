<script setup lang="ts">
import type { EntriesCollectionItem } from '@nuxt/content'
import { sections } from '#shared/subjects'

const { entry } = defineProps<{ entry: Pick<EntriesCollectionItem, 'title' | 'path' | 'subject' | 'summary' | 'sources'> }>()
const section = computed(() => sectionFor(entry.path))
const icon = computed(() => {
  if (section.value === sections.blueprint) return 'blueprint'
  if (section.value === sections.questions) return 'questions'
  if (entry.subject === 'public-finance-taxation') return 'money'
  if (entry.subject === 'public-administration-integrity') return 'people'
  return 'bank'
})
</script>

<template>
  <NuxtLink :to="entry.path" class="card group" :data-section="section?.title">
    <span class="entry-icon"><SiteIcon :name="icon" /></span>
    <span class="entry-title">
      <strong>{{ entry.title }}</strong>
      <span>{{ subjectTitle(entry.subject) }}</span>
    </span>
    <span class="card-category">{{ section?.title }}</span>
    <span class="source-count">{{ entry.sources.length }} {{ entry.sources.length === 1 ? 'source' : 'sources' }}</span>
    <SiteIcon name="chevron" class="text-muted group-hover:text-blue" />
  </NuxtLink>
</template>
