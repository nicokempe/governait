<script setup lang="ts">
import type { EntriesCollectionItem } from '@nuxt/content'
defineProps<{ entry: Pick<EntriesCollectionItem, 'title' | 'path' | 'subject' | 'summary' | 'sources'> }>()
</script>

<template>
  <NuxtLink :to="entry.path" class="card group flex flex-col gap-4 border border-rule rounded-lg p-6 md:p-7 bg-white/40">
    <span class="flex items-center justify-between gap-2">
      <span class="eyebrow">{{ sectionFor(entry.path)?.title }}</span>
      <span aria-hidden="true" class="text-xl group-hover:translate-x-1 transition-transform"><ArrowOut /></span>
    </span>
    <h3 class="font-serif font-medium text-[1.65rem] tracking-tight leading-[1.15]">{{ entry.title }}</h3>
    <p class="text-muted leading-relaxed text-[.96rem] mb-3">{{ entry.summary }}</p>
    <span class="mt-auto border-t border-rule pt-4 text-xs font-semibold flex items-center justify-between gap-2 text-muted">
      {{ subjectTitle(entry.subject) }}
      <span class="shrink-0">{{ entry.sources.length }} {{ entry.sources.length === 1 ? 'source' : 'sources' }}</span>
    </span>
  </NuxtLink>
</template>
