<script setup lang="ts">
const { locale, t } = useI18n()
useHead(useLocaleHead())
const site = useSiteConfig()
const localePath = useLocalePath()
const homeUrl = new URL(localePath('/'), site.url).href
useSchemaOrg([defineWebSite({ '@id': homeUrl + '#website', url: homeUrl, description: t('home.description') })])
const collapsed = useState('collapsed', () => false)
useHead({
  script: [{
    innerHTML: "try{if(localStorage.getItem('governait-theme')==='light')document.documentElement.dataset.theme='light'}catch{}",
    tagPosition: 'head',
  }],
})
useSeoMeta({
  ogSiteName: site.name,
  ogImage: () => new URL(locale.value === 'de' ? '/social-de.png' : '/social.png', site.url).href,
  twitterCard: 'summary_large_image',
  themeColor: '#0d121a',
})
</script>

<template>
  <NuxtLoadingIndicator color="var(--accent)" />
  <a class="skip" href="#main">{{ t('common.skip') }}</a>
  <div class="layout" :class="{ collapsed }">
    <SiteHeader :key="locale" />
    <main id="main"><NuxtPage :page-key="route => route.path" /></main>
    <footer class="wrap flex flex-wrap items-start justify-between gap-6 border-t border-rule py-8">
      <p class="max-w-xl text-sm text-muted">{{ t('common.notice') }}</p>
      <div class="flex flex-wrap gap-5 text-sm font-bold">
        <NuxtLinkLocale to="/method">{{ t('method.name') }}</NuxtLinkLocale>
        <a :href="dataIndex(locale)">{{ t('common.data') }} <ArrowOut /></a>
      </div>
    </footer>
  </div>
</template>
