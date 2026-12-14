<script setup lang="ts">
import { buildBlueprint, investigations } from '#shared/investigations'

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
  <nav v-if="chapter" class="sequence" aria-label="Blueprint reading order">
    <div class="flex flex-wrap justify-between gap-2">
      <NuxtLink :to="'/blueprint#' + chapter.id">Blueprint · {{ chapter.title }}</NuxtLink>
      <span>{{ position + 1 }} of {{ readingOrder.length }}</span>
    </div>
    <div class="sequence-pages">
      <NuxtLink v-if="previous" :to="previous.path" rel="prev"><span>Previous</span>{{ previous.title }}</NuxtLink>
      <NuxtLink v-if="next" :to="next.path" rel="next"><span>Next</span>{{ next.title }}</NuxtLink>
      <NuxtLink v-else to="/blueprint#open-decisions"><span>Continue</span>Research tracker</NuxtLink>
    </div>
    <a v-if="issue" class="underlink" :href="repositoryUrl + '/issues/' + issue.id">Review the evidence for #{{ issue.id }} <ArrowOut /></a>
  </nav>
</template>
