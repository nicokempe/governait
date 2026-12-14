<script setup lang="ts">
const route = useRoute()
const path = route.path.replace(/\/$/, '')
const section = sectionFor(path)
const { data: entry } = await useAsyncData('article:' + path, () => queryCollection('entries').path(path).first())
if (!entry.value || !section) throw createError({ statusCode: 404, statusMessage: 'Article not found' })
const { data: entries } = await useResearch()
const related = computed(() => entries.value.filter(item => entry.value?.related.includes(item.path)))
const { title, description, date, sources } = entry.value
useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogType: 'article', articleModifiedTime: date })
useSchemaOrg([
  defineArticle({ headline: title, description, dateModified: date, citation: sources.map(source => source.url) }),
  defineBreadcrumb({ itemListElement: [
    { name: 'Home', item: '/' },
    { name: section.title, item: '/' + route.params.section },
    { name: title, item: path },
  ] }),
])
</script>

<template>
  <div v-if="entry" class="wrap">
    <article class="reader">
      <div class="eyebrow flex flex-wrap gap-2">
        <NuxtLink :to="'/' + route.params.section">{{ section.title }}</NuxtLink>
        <span aria-hidden="true">/</span>{{ subjectTitle(entry.subject) }}
      </div>
      <h1 class="page-title">{{ entry.title }}</h1>
      <p class="lead">{{ entry.summary }}</p>
      <div class="flex flex-wrap gap-x-5 gap-y-2 border-y border-rule py-4 mt-7 mb-9 text-sm text-muted">
        <time :datetime="entry.date">{{ displayDate(entry.date) }}</time>
        <a href="#sources" class="underlink">{{ entry.sources.length }} {{ entry.sources.length === 1 ? 'source' : 'sources' }}</a>
        <NuxtLink to="/method" class="underlink">AI-assisted research</NuxtLink>
      </div>
      <ResearchChart v-if="entry.chart" :chart="entry.chart" />
      <ContentRenderer :value="entry" class="prose" />
      <aside class="notice">
        <p>{{ accuracyNotice }}</p>
        <a class="underlink inline-block mt-2" :href="repositoryUrl + '/issues/new?title=' + encodeURIComponent('Correction for ' + entry.title)">Suggest a correction <ArrowOut /></a>
      </aside>
      <h2 id="sources" class="title">Sources</h2>
      <ol class="my-5">
        <li v-for="(source, index) in entry.sources" :id="'source-' + (index + 1)" :key="source.url + index" class="source grid grid-cols-[2rem_1fr] border-t border-rule py-5 text-sm">
          <span class="text-blue font-semibold">{{ index + 1 }}.</span>
          <div class="min-w-0">
            <a :href="source.url" class="text-blue font-bold break-words">{{ source.title }} <ArrowOut /></a>
            <p class="mt-1">{{ source.publisher }}</p>
            <p class="text-muted mt-1">{{ source.locator }}</p>
          </div>
        </li>
      </ol>
    </article>
    <section v-if="related.length" class="border-t border-ink py-10 mb-10">
      <h2 class="title mb-6">Continue reading</h2>
      <div class="grid md:grid-cols-2 gap-5">
        <EntryCard v-for="item in related" :key="item.path" :entry="item" />
      </div>
    </section>
  </div>
</template>
