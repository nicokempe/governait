<script setup lang="ts">
import { articleSubjects, chapterPlan, investigations } from '#shared/investigations'
import { subjects } from '#shared/subjects'

const route = useRoute()
const { t, locale, locales } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const path = computed(() => contentPath(route.path))
const { data: entries } = await useResearch()
const menu = useTemplateRef('menu')
const mobileNavigation = useTemplateRef('mobileNavigation')
const search = useTemplateRef('search')
const field = useTemplateRef('field')
const term = ref('')
const light = ref(false)
const collapsed = useState('collapsed', () => false)
const current = computed(() => siteLinks.find(link => link.path === path.value || path.value.startsWith(link.path + '/')))
const article = computed(() => entries.value.find(item => item.path === contentPath(route.path)))
const searchOpen = ref(false)
const searchIndex = computed(() => {
  const subjectTitle = (id: string) => t('topics.' + id + '.title')
  const pages = entries.value.map(item => {
    const chapter = chapterPlan.find(candidate => candidate.overview === item.path)
    const issue = investigations.find(issue => issue.path === item.path)
    const keywords = issue ? ['#' + issue.id, t('issues.issue' + issue.id)] : []
    return {
      path: item.path, title: item.title, group: t('sections.' + sectionFor(item.path) + '.title'),
      text: [item.summary, item.description, item.proposal, ...articleSubjects(item).map(subjectTitle), chapter && t('chapters.' + chapter.id), ...keywords].join(' '),
    }
  })
  const topics = subjects.map(topic => ({ path: '/atlas#' + topic.id, title: subjectTitle(topic.id), group: t('search.topic'), text: t('topics.' + topic.id + '.question') + ' ' + t('groups.' + topic.group) }))
  const decisions = investigations.filter(issue => !pages.some(page => page.path === issue.path)).map(item => ({
    path: '/blueprint#issue-' + item.id, title: t('issues.issue' + item.id), group: t('search.decision'), text: '#' + item.id + ' ' + subjectTitle(item.subject),
  }))
  const lab = { path: '/lab', title: t('search.lab'), group: t('lab.name'), text: t('search.keywords') }
  return [...pages, lab, ...topics, ...decisions]
})
const results = computed(() => {
  const words = term.value.trim().toLowerCase().split(/\s+/)
  return searchIndex.value.filter(item => {
    const text = [item.title, item.group, item.path, item.text].join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  })
})
function toggleTheme() {
  light.value = !light.value
  const theme = light.value ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme
  try { localStorage.setItem('governait-theme', theme) } catch { /* Browser storage is optional. */ }
}
function openMenu() {
  menu.value?.showModal()
  mobileNavigation.value?.revealCurrent()
}
function openSearch() {
  menu.value?.close()
  searchOpen.value = true
  term.value = ''
  search.value?.showModal()
  field.value?.focus()
}
function shortcut(event: KeyboardEvent) {
  const match = (event.key === '/' && !event.metaKey && !event.ctrlKey) || (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey))
  if (!match || event.altKey || search.value?.open) return
  if (event.target instanceof HTMLElement && (event.target.matches('input, textarea, select') || event.target.isContentEditable)) return
  event.preventDefault()
  openSearch()
}
function goToFirst() {
  const result = results.value[0]
  if (!result) return
  search.value?.close()
  return navigateTo(localePath(result.path))
}
watch(() => route.path, () => {
  menu.value?.close()
  search.value?.close()
})
onMounted(() => {
  light.value = document.documentElement.dataset.theme === 'light'
  window.addEventListener('keydown', shortcut)
})
onBeforeUnmount(() => window.removeEventListener('keydown', shortcut))
</script>

<template>
  <aside v-show="!collapsed" id="sidebar" class="desktop-sidebar">
    <SideNavigation @search="openSearch" />
  </aside>
  <header class="topbar">
    <button class="icon-button mobile-only" :aria-label="t('nav.open')" @click="openMenu"><SiteIcon name="menu" /></button>
    <button class="icon-button desktop-only" aria-controls="sidebar" :aria-expanded="!collapsed" :aria-label="t('nav.toggle')" @click="collapsed = !collapsed"><SiteIcon name="panel" /></button>
    <NuxtLinkLocale v-if="collapsed" to="/" class="brand desktop-only">GOVERN<span class="text-blue">AI</span>T</NuxtLinkLocale>
    <NuxtLinkLocale to="/" class="brand mobile-only">GOVERN<span class="text-blue">AI</span>T</NuxtLinkLocale>
    <nav class="breadcrumb desktop-only" :aria-label="t('nav.breadcrumb')">
      <template v-if="current && current.path !== '/'">
        <NuxtLinkLocale to="/">{{ t('common.home') }}</NuxtLinkLocale><SiteIcon name="chevron" />
        <NuxtLinkLocale :to="current.path">{{ t(current.key) }}</NuxtLinkLocale>
        <template v-if="article"><SiteIcon name="chevron" /><span>{{ article.title }}</span></template>
      </template>
      <span v-else>{{ t(current?.key ?? 'method.name') }}</span>
    </nav>
    <div class="spacer" />
    <button class="icon-button" :class="{ 'mobile-only': !collapsed }" :aria-label="t('search.short')" @click="openSearch"><SiteIcon name="search" /></button>
    <a class="suggest" :href="newResearch" :aria-label="t('nav.suggest')"><SiteIcon name="plus" /><span>{{ t('nav.suggest') }}</span></a>
    <nav class="language" :aria-label="t('nav.language')">
      <NuxtLink v-for="language in locales" :key="language.code" :to="switchLocalePath(language.code).split('#')[0]"
        :lang="language.code" :hreflang="language.code" :aria-label="language.name" :title="language.name"
        :class="{ selected: locale === language.code }">{{ language.code.toUpperCase() }}</NuxtLink>
    </nav>
    <button class="icon-button" :aria-label="t(light ? 'nav.dark' : 'nav.light')" @click="toggleTheme">
      <SiteIcon :name="light ? 'moon' : 'sun'" />
    </button>
    <a :href="repositoryUrl" class="icon-button github" :aria-label="t('nav.source')">
      <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><path d="M12 .7a11.5 11.5 0 0 0-3.63 22.41c.58.11.79-.25.79-.56v-2.14c-3.21.7-3.88-1.36-3.88-1.36-.53-1.32-1.29-1.68-1.29-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.71 1.25 3.37.95.1-.74.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.43-2.69 5.4-5.26 5.69.42.36.78 1.06.78 2.14v3.15c0 .31.21.67.79.56A11.5 11.5 0 0 0 12 .7Z"/></svg>
    </a>
  </header>
  <dialog ref="menu" class="mobile-menu" :aria-label="t('nav.menu')" @click.self="menu?.close()">
    <SideNavigation ref="mobileNavigation" @navigate="menu?.close()" @search="openSearch">
      <button class="icon-button" :aria-label="t('nav.close')" @click="menu?.close()"><SiteIcon name="close" /></button>
    </SideNavigation>
  </dialog>
  <dialog ref="search" class="search-modal" :aria-label="t('search.title')" @click.self="search?.close()">
    <div class="flex items-center px-5 py-4 gap-3 border-b border-rule">
      <SiteIcon name="search" /><input ref="field" v-model="term" :placeholder="t('search.hint')" :aria-label="t('search.label')" type="search" class="min-w-0 grow" @keydown.enter="goToFirst">
      <button class="icon-button" :aria-label="t('search.close')" @click="search?.close()"><SiteIcon name="close" /></button>
    </div>
    <div v-if="searchOpen" class="search-results">
      <p v-if="!results.length" class="p-5">{{ t('search.empty') }}</p>
      <NuxtLinkLocale v-for="result in results" :key="result.path" :to="result.path" @click="search?.close()">
        <span>{{ result.title }}</span><small>{{ result.group }}</small>
      </NuxtLinkLocale>
    </div>
  </dialog>
</template>
