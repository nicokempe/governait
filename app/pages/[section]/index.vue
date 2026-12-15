<script setup lang="ts">
import { sections } from '#shared/subjects'
import { articleSubjects, investigations } from '#shared/investigations'

const route = useRoute()
const section = sectionFor(route.path)
if (!section) throw createError({ statusCode: 404, statusMessage: 'Section not found' })
const activeAnchor = useActiveAnchor()
const { data: entries } = await useResearch()
useSectionSchema(String(route.params.section))
const current = computed(() => entries.value.filter(entry => sectionFor(entry.path) === section))
useSeoMeta({ title: section.title, description: section.intro, ogTitle: section.title, ogDescription: section.intro })
</script>

<template>
  <div class="wrap page">
    <BlueprintGuide v-if="section === sections.blueprint" />
    <template v-else>
      <p class="eyebrow">GOVERNAIT / Research</p>
      <h1 class="page-title">{{ section.title }}</h1>
      <p class="lead">{{ section.intro }}</p>
      <div id="entries" class="entry-list mt-9">
        <EntryCard v-for="entry in current" :key="entry.path" :entry="entry" />
      </div>
      <section v-if="section === sections.atlas" class="mt-14">
        <h2 class="title">Policy areas</h2>
        <p class="mt-2 text-muted">Each area begins with a question. Read the evidence so far or follow a proposal on GitHub.</p>
        <div v-for="group in subjectGroups" :key="group.name" class="subject-group">
          <h3><SiteIcon :name="group.icon" />{{ group.name }}</h3>
          <div>
            <section v-for="subject in group.topics" :class="{ 'anchor-selected': activeAnchor === subject.id }" :id="subject.id" :key="subject.id">
              <h4 class="font-bold"><a :href="'#' + subject.id">{{ subject.title }}</a></h4>
              <p class="text-muted">{{ subject.question }}</p>
              <NuxtLink v-for="entry in entries.filter(item => articleSubjects(item).includes(subject.id))" :key="entry.path" :to="entry.path" class="block text-blue text-sm mt-2">{{ entry.title }} <SiteIcon name="forward" /></NuxtLink>
              <a v-for="item in investigations.filter(issue => issue.subject === subject.id)" :key="item.id" :href="repositoryUrl + '/issues/' + item.id" class="block text-sm mt-2 text-muted">#{{ item.id }} · {{ item.question }} <ArrowOut /></a>
              <a :href="newResearch" class="inline-flex items-center gap-1 mt-2 text-blue text-sm"><SiteIcon name="plus" /> Suggest a question</a>
            </section>
          </div>
        </div>
      </section>
      <template v-else>
        <LabLink />
        <NuxtLink to="/blueprint#open-decisions" class="underlink">Explore the Blueprint research tracker</NuxtLink>
      </template>
    </template>
  </div>
</template>
