<script setup lang="ts">
import { sections } from '#shared/subjects'
import { articleSubjects, investigations } from '#shared/investigations'

const { t } = useI18n()
const route = useRoute()
const section = sectionFor(route.path)
if (!section) throw createError({ statusCode: 404, statusMessage: 'Section not found' })
const activeAnchor = useActiveAnchor()
const area = ref('')
watch(activeAnchor, (anchor) => {
  if (area.value && !subjectGroups.find(group => group.id === area.value)?.topics.some(topic => topic.id === anchor)) {
    area.value = ''
  }
})
const { data: entries } = await useResearch()
useSectionSchema(String(route.params.section))
const current = computed(() => entries.value.filter(entry => sectionFor(entry.path) === section))
const title = t('sections.' + section + '.title')
const description = t('sections.' + section + '.intro')
useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
</script>

<template>
  <div class="wrap page">
    <BlueprintGuide v-if="section === sections.blueprint" />
    <template v-else>
      <p class="eyebrow">GOVERNAIT / {{ t('research.label') }}</p>
      <h1 class="page-title">{{ title }}</h1>
      <p class="lead">{{ description }}</p>
      <div id="entries" class="mt-9">
        <EntryList :entries="current" />
      </div>
      <section v-if="section === sections.atlas" class="mt-14">
        <div class="flex flex-wrap gap-3 justify-between items-center">
          <h2 class="title">{{ t('research.areas') }}</h2>
          <AreaFilter v-model="area" />
        </div>
        <p class="mt-2 text-muted">{{ t('research.intro') }}</p>
        <div v-for="group in subjectGroups" v-show="!area || group.id === area" :key="group.id" class="subject-group">
          <h3><SiteIcon :name="group.icon" />{{ t('groups.' + group.id) }}</h3>
          <div>
            <section v-for="subject in group.topics" :class="{ 'anchor-selected': activeAnchor === subject.id }" :id="subject.id" :key="subject.id">
              <h4 class="font-bold"><a :href="'#' + subject.id">{{ t('topics.' + subject.id + '.title') }}</a></h4>
              <p class="text-muted">{{ t('topics.' + subject.id + '.question') }}</p>
              <NuxtLinkLocale v-for="entry in entries.filter(item => articleSubjects(item).includes(subject.id))" :key="entry.path" :to="entry.path" class="block text-blue text-sm mt-2">{{ entry.title }} <SiteIcon name="forward" /></NuxtLinkLocale>
              <a v-for="item in investigations.filter(issue => issue.subject === subject.id)" :key="item.id" :href="repositoryUrl + '/issues/' + item.id" class="block text-sm mt-2 text-muted">#{{ item.id }} · {{ t('issues.issue' + item.id) }} <ArrowOut /></a>
              <a :href="newResearch" class="inline-flex items-center gap-1 mt-2 text-blue text-sm"><SiteIcon name="plus" /> {{ t('research.suggest') }}</a>
            </section>
          </div>
        </div>
      </section>
      <template v-else>
        <LabLink />
        <NuxtLinkLocale to="/blueprint#open-decisions" class="underlink">{{ t('research.queue') }}</NuxtLinkLocale>
      </template>
    </template>
  </div>
</template>
