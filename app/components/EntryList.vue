<script setup lang="ts">
import type { EntriesCollectionItem } from '@nuxt/content'

type ListedEntry = Pick<EntriesCollectionItem, 'title' | 'path' | 'subject' | 'summary' | 'sources'>
const { entries } = defineProps<{ entries: ListedEntry[] }>()
const { t } = useI18n()
const pageSize = 8
const limit = ref(pageSize)
watch(() => entries, () => { limit.value = pageSize })
</script>

<template>
  <div class="entry-list">
    <EntryCard v-for="(entry, index) in entries" v-show="index < limit" :key="entry.path" :entry="entry" />
  </div>
  <div v-if="entries.length > pageSize" class="flex flex-wrap gap-3 justify-between items-center mt-4">
    <p class="text-sm text-muted" role="status">{{ t('home.progress', { shown: Math.min(limit, entries.length), total: entries.length }) }}</p>
    <button v-if="limit < entries.length" class="cta secondary" @click="limit += pageSize">
      {{ t('home.more') }} <SiteIcon name="plus" />
    </button>
  </div>
</template>
