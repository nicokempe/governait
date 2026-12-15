<script setup lang="ts">
import { buildBlueprint, investigations } from '#shared/investigations'

const { t } = useI18n()
const { path } = defineProps<{ path: string }>()
const { data: entries } = await useResearch()
const chapters = computed(() => buildBlueprint(entries.value))
const chapter = computed(() => chapters.value.find(item => item.entries.some(entry => entry.path === path)))
const readingOrder = computed(() => chapters.value.flatMap(item => item.entries))
const position = computed(() => readingOrder.value.findIndex(entry => entry.path === path))
const previous = computed(() => readingOrder.value[position.value - 1])
const next = computed(() => readingOrder.value[position.value + 1])
const issue = computed(() => investigations.find(item => item.path === path))
</script>

<template>
  <nav v-if="chapter" class="sequence" :aria-label="t('guide.order')">
    <div class="flex flex-wrap justify-between gap-2">
      <NuxtLinkLocale :to="'/blueprint#' + chapter.id">{{ t('sections.blueprint.title') }} · {{ t('chapters.' + chapter.id) }}</NuxtLinkLocale>
      <span>{{ t('guide.position', { position: position + 1, total: readingOrder.length }) }}</span>
    </div>
    <div class="sequence-pages">
      <NuxtLinkLocale v-if="previous" :to="previous.path" rel="prev"><span>{{ t('guide.previous') }}</span>{{ previous.title }}</NuxtLinkLocale>
      <NuxtLinkLocale v-if="next" :to="next.path" rel="next"><span>{{ t('guide.next') }}</span>{{ next.title }}</NuxtLinkLocale>
      <NuxtLinkLocale v-else to="/blueprint#open-decisions"><span>{{ t('guide.continue') }}</span>{{ t('guide.tracker') }}</NuxtLinkLocale>
    </div>
    <a v-if="issue" class="underlink" :href="repositoryUrl + '/issues/' + issue.id">{{ t('guide.review', { number: issue.id }) }} <ArrowOut /></a>
  </nav>
</template>
