<script setup lang="ts">
import type { NuxtError } from '#app'
const { locale, t } = useI18n()
const localePath = useLocalePath()
defineProps<{ error: NuxtError }>()
useHead({ title: t('common.error'), htmlAttrs: { lang: locale.value }, meta: [{ name: 'robots', content: 'noindex' }] })
</script>
<template>
  <main class="wrap py-24">
    <p class="eyebrow">GOVERNAIT / {{ error.statusCode }}</p>
    <h1 class="page-title">{{ error.statusCode === 404 ? t('common.missing') : t('common.error') }}</h1>
    <a class="cta" :href="localePath('/')">{{ t('common.return') }} →</a>
  </main>
</template>
