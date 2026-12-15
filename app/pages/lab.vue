<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const title = computed(() => t('lab.title'))
const description = computed(() => t('lab.description'))
useSeoMeta({ title, description, ogTitle: title, ogDescription: description })
useSchemaOrg([
  defineWebPage({ name: title.value, description: description.value }),
  defineBreadcrumb({ itemListElement: [
    { name: t('common.home'), item: localePath('/') },
    { name: t('lab.name'), item: localePath('/lab') },
  ] }),
])
</script>

<template>
  <section class="wrap page max-w-[960px]">
    <p class="eyebrow">{{ t('lab.name') }} / {{ t('lab.topic') }}</p>
    <h1 class="page-title">{{ title }}</h1>
    <p class="lead mb-8">{{ description }}</p>
    <ProjectScenario />
    <div class="notice">
      <h2 class="font-bold mb-2">{{ t('lab.evidenceTitle') }}</h2>
      <p>{{ t('lab.evidence') }}</p>
      <a :href="repositoryUrl + '/issues/5'" class="underlink inline-block mt-3">{{ t('lab.follow') }} <ArrowOut /></a>
    </div>
  </section>
</template>
