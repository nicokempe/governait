<script setup lang="ts">
const site = useSiteConfig()
const collapsed = useState('collapsed', () => false)
useHead({
  script: [{
    innerHTML: "try{if(localStorage.getItem('governait-theme')==='light')document.documentElement.dataset.theme='light'}catch{}",
    tagPosition: 'head',
  }],
})
useSeoMeta({
  ogSiteName: site.name,
  ogImage: () => new URL('/social.png', site.url).href,
  twitterCard: 'summary_large_image',
  themeColor: '#0d121a',
})
</script>

<template>
  <NuxtLoadingIndicator color="var(--accent)" />
  <a class="skip" href="#main">Skip to content</a>
  <div class="layout" :class="{ collapsed }">
    <SiteHeader />
    <main id="main"><NuxtPage /></main>
    <footer class="wrap flex flex-wrap items-start justify-between gap-6 border-t border-rule py-8">
      <p class="max-w-xl text-sm text-muted">{{ accuracyNotice }}</p>
      <div class="flex flex-wrap gap-5 text-sm font-bold">
        <NuxtLink to="/method">Our method</NuxtLink>
        <a href="/research.json">Open data <ArrowOut /></a>
      </div>
    </footer>
  </div>
</template>
