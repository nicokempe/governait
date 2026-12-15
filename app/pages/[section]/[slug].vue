<script setup lang="ts">
const { locale, t } = useI18n()
const route = useRoute()
const fullPath = route.path.replace(/\/$/, '')
const path = contentPath(fullPath)
const section = sectionFor(path)
const { data: entry } = await useAsyncData('article:' + fullPath, () => queryCollection('entries').path(fullPath).first())
if (!entry.value || !section) throw createError({ statusCode: 404, statusMessage: 'Article not found' })
const activeAnchor = useActiveAnchor()
const { data: entries } = await useResearch()
const related = computed(() => entries.value.filter(item => entry.value?.related.includes(item.path)))
const { title, description, date, chart, body } = entry.value
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogType: 'article', articleModifiedTime: date })
useEntrySchema(entry.value)
const outline = [
  { id: 'article-overview', text: t('common.home') },
  ...(chart ? [{ id: 'article-chart', text: t('common.charts') }] : []),
  ...(body.toc?.links ?? []).map(link => ({ id: link.id, text: link.text })),
  { id: 'sources', text: t('common.sources') },
]
</script>

<template>
  <div v-if="entry" class="wrap page">
    <div class="document">
      <DocumentOutline :items="outline" />
      <article id="article-overview" class="document-main">
        <div class="eyebrow flex flex-wrap gap-2">
          <NuxtLinkLocale :to="'/' + route.params.section">{{ t('sections.' + section + '.title') }}</NuxtLinkLocale>
          <span aria-hidden="true">/</span><NuxtLinkLocale :to="'/atlas#' + entry.subject">{{ t('topics.' + entry.subject + '.title') }}</NuxtLinkLocale>
        </div>
        <h1 class="page-title">{{ entry.title }}</h1>
        <p class="lead">{{ entry.summary }}</p>
        <div class="flex flex-wrap gap-x-5 gap-y-2 border-y border-rule py-4 mt-7 mb-9 text-sm text-muted">
          <time :datetime="entry.date">{{ displayDate(entry.date, locale) }}</time>
          <a href="#sources" class="underlink">{{ t('common.count', entry.sources.length) }}</a>
          <NuxtLinkLocale to="/method" class="underlink">{{ t('common.assisted') }}</NuxtLinkLocale>
        </div>
        <ResearchChart v-if="entry.chart" id="article-chart" :chart="entry.chart" />
        <ContentRenderer :value="entry" class="prose" />
        <BlueprintSequence v-if="entry.proposal || path.startsWith('/blueprint/')" :path="path" />
        <aside class="notice">
          <p>{{ t('common.notice') }}</p>
          <a class="underlink inline-block mt-2" :href="correctionForm + '&amp;page=' + encodeURIComponent(entry.path)">{{ t('common.correction') }} <ArrowOut /></a>
        </aside>
        <h2 id="sources" class="title">{{ t('common.sources') }}</h2>
        <ol class="my-5">
          <li v-for="(source, index) in entry.sources" :class="{ 'anchor-selected': activeAnchor === 'source-' + (index + 1) }" :id="'source-' + (index + 1)" :key="source.url + index" class="source grid grid-cols-[2rem_1fr] border-t border-rule py-5 text-sm">
            <span class="text-blue font-semibold">{{ index + 1 }}.</span>
            <div class="min-w-0">
              <a :href="source.url" class="text-blue font-bold break-words">{{ source.title }} <ArrowOut /></a>
              <p class="mt-1">{{ source.publisher }}</p>
              <p class="text-muted mt-1">{{ source.locator }}</p>
            </div>
          </li>
        </ol>
      </article>
    </div>
    <section v-if="related.length" class="border-t border-rule pt-10">
      <h2 class="title mb-6">{{ t('common.continue') }}</h2>
      <div class="entry-list">
        <EntryCard v-for="item in related" :key="item.path" :entry="item" />
      </div>
    </section>
  </div>
</template>
