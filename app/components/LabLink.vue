<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <NuxtLink :to="localePath('/lab')" class="lab-link">
    <span class="entry-icon"><SiteIcon name="lab" /></span>
    <span><span class="eyebrow">{{ t('lab.name') }}</span><strong>{{ t('lab.question') }}</strong></span>
    <span class="flex items-center gap-3 text-sm font-bold text-blue ml-auto">{{ t('lab.action') }} <SiteIcon name="forward" /></span>
  </NuxtLink>
</template>
