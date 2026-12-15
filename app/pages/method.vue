<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const title = computed(() => t('method.title'))
const description = computed(() => t('method.description'))
useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
useMethodSchema()
</script>

<template>
  <article class="wrap">
    <div class="reader">
      <p class="eyebrow">{{ t('method.about') }}</p>
      <h1 class="page-title">{{ title }}</h1>
      <p class="lead">{{ t('method.intro') }}</p>
      <aside class="notice">{{ t('common.notice') }}</aside>
      <div class="prose">
        <h2>{{ t('method.premiseTitle') }}</h2>
        <p>{{ t('method.premise') }}</p>
        <p>{{ t('method.projectName') }}</p>
        <h2>{{ t('method.guide') }}</h2>
        <i18n-t keypath="method.sections" tag="p" scope="global">
          <template #atlas><NuxtLink :to="localePath('/atlas')">{{ t('sections.atlas.title') }}</NuxtLink></template>
          <template #questions><NuxtLink :to="localePath('/questions')">{{ t('sections.questions.title') }}</NuxtLink></template>
          <template #blueprint><NuxtLink :to="localePath('/blueprint')">{{ t('sections.blueprint.title') }}</NuxtLink></template>
        </i18n-t>
        <h2>{{ t('method.reviewTitle') }}</h2>
        <p>{{ t('method.sources') }}</p>
        <p>{{ t('method.review') }}</p>
        <h2>{{ t('method.correctionTitle') }}</h2>
        <i18n-t keypath="method.correction" tag="p" scope="global">
          <template #report><a :href="correctionForm">{{ t('method.report') }}</a></template>
          <template #review><a :href="repositoryUrl + '/pulls'">{{ t('method.revisions') }}</a></template>
          <template #index><a :href="dataIndex(locale)">{{ t('method.index') }}</a></template>
        </i18n-t>
      </div>
    </div>
  </article>
</template>
