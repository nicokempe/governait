<script setup lang="ts">
import type { NuxtError } from '#app'
defineProps<{ error: NuxtError }>()
useHead({ title: 'GOVERNAIT | Page unavailable', meta: [{ name: 'robots', content: 'noindex' }] })
</script>
<template>
  <main class="wrap py-24">
    <p class="eyebrow">GOVERNAIT / {{ error.statusCode }}</p>
    <h1 class="page-title">{{ error.statusCode === 404 ? 'Page not found' : 'Page unavailable' }}</h1>
    <a class="cta" href="/">Return home →</a>
  </main>
</template>
