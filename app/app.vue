<script setup lang="ts">
const site = useSiteConfig()
useSeoMeta({
  ogSiteName: site.name,
  ogImage: () => new URL('/social.png', site.url).href,
  twitterCard: 'summary_large_image',
  themeColor: '#faf9f5',
})
</script>

<template>
  <NuxtLoadingIndicator color="#204fc9" />
  <a class="skip" href="#main">Skip to content</a>
  <SiteHeader />
  <main id="main"><NuxtPage /></main>
  <footer class="wrap flex flex-wrap items-start justify-between gap-6 border-t border-rule py-10">
    <div class="max-w-xl">
      <NuxtLink class="brand" to="/">GOVERN<span>AI</span>T</NuxtLink>
      <p class="mt-3 text-sm text-muted">{{ accuracyNotice }}</p>
    </div>
    <div class="flex flex-wrap gap-5 text-sm font-bold">
      <NuxtLink to="/method">Editorial method</NuxtLink>
      <a href="/research.json">Open data <ArrowOut /></a>
      <a :href="repositoryUrl">GitHub <ArrowOut /></a>
    </div>
  </footer>
</template>
