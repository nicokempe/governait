<script setup lang="ts">
import { sections } from '#shared/subjects'

const { t } = useI18n()
const { data: entries } = await useResearch()
useHomeSchema()
const title = t('home.title')
const description = t('home.description')
useSeoMeta({ title, description, ogTitle: 'GOVERNAIT · ' + title, ogDescription: description })
const selected = ref('')
const visible = computed(() => entries.value.filter(entry => !selected.value || entry.path.startsWith('/' + selected.value + '/')))
</script>

<template>
  <div class="wrap home">
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow flex items-center gap-3"><span class="bg-blue h-px w-7" />{{ t('home.kicker') }}</p>
        <h1>{{ t('home.country') }}<br><em>{{ t('home.slogan') }}</em></h1>
        <p class="hero-intro">{{ t('home.intro') }}</p>
        <div class="flex flex-wrap gap-3 mt-7">
          <NuxtLinkLocale to="/blueprint" class="cta">{{ t('home.blueprint') }} <SiteIcon name="forward" /></NuxtLinkLocale>
          <NuxtLinkLocale to="/atlas" class="cta secondary">{{ t('home.atlas') }}</NuxtLinkLocale>
        </div>
      </div>
      <div class="engraving">
        <img src="/reichstag.svg" width="1080" height="650" :alt="t('home.alt')" fetchpriority="high">
      </div>
    </section>
    <section id="entries" aria-labelledby="library-title">
      <div class="flex flex-wrap gap-y-4 gap-x-6 items-center justify-between mb-5">
        <h2 class="title" id="library-title">{{ t('home.library') }}</h2>
        <div class="filters" role="group" :aria-label="t('home.filter')">
          <button v-for="key in ['', ...Object.keys(sections)]" :key="key"
            class="filter" :aria-pressed="selected === key" @click="selected = key">{{ key ? t('sections.' + key + '.title') : t('home.all') }}</button>
        </div>
      </div>
      <EntryList :entries="visible" />
    </section>
    <LabLink />
  </div>
</template>
