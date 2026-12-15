<script setup lang="ts">
import { articleSubjects, chapterPlan, investigations } from '#shared/investigations'
import { subjects } from '#shared/subjects'

const route = useRoute()
const { data: entries } = await useResearch()
const menu = useTemplateRef('menu')
const mobileNavigation = useTemplateRef('mobileNavigation')
const search = useTemplateRef('search')
const field = useTemplateRef('field')
const term = ref('')
const light = ref(false)
const collapsed = useState('collapsed', () => false)
const current = computed(() => siteLinks.find(link => link.path === route.path || route.path.startsWith(link.path + '/')))
const article = computed(() => entries.value.find(item => item.path === contentPath(route.path)))
const results = computed(() => {
  const words = term.value.trim().toLowerCase().split(/\s+/)
  const pages = entries.value.map(item => {
    const chapter = chapterPlan.find(candidate => candidate.overview === item.path)
    const issue = investigations.find(issue => issue.path === item.path)
    const keywords = issue ? ['#' + issue.id, issue.question] : []
    return {
      path: item.path, title: item.title, group: sectionFor(item.path)?.title,
      text: [item.summary, item.description, item.proposal, ...articleSubjects(item).map(subjectTitle), chapter?.title, ...keywords].join(' '),
    }
  })
  const topics = subjects.map(topic => ({ path: '/atlas#' + topic.id, title: topic.title, group: 'Policy area', text: topic.question }))
  const decisions = investigations.filter(issue => !pages.some(page => page.path === issue.path)).map(item => ({
    path: '/blueprint#issue-' + item.id, title: item.question, group: 'Open decision', text: '#' + item.id + ' ' + subjectTitle(item.subject),
  }))
  const lab = { path: '/lab', title: 'Project cost simulator', group: 'Policy lab', text: 'cost estimate risk construction contract procurement overruns deadlines' }
  return [...pages, lab, ...topics, ...decisions].filter(item => {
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
  return navigateTo(result.path)
}
watch(() => route.fullPath, () => {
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
    <button class="icon-button mobile-only" aria-label="Open navigation" @click="openMenu"><SiteIcon name="menu" /></button>
    <button class="icon-button desktop-only" aria-controls="sidebar" :aria-expanded="!collapsed" aria-label="Toggle sidebar" @click="collapsed = !collapsed"><SiteIcon name="panel" /></button>
    <NuxtLink v-if="collapsed" to="/" class="brand desktop-only">GOVERN<span class="text-blue">AI</span>T</NuxtLink>
    <NuxtLink to="/" class="brand mobile-only">GOVERN<span class="text-blue">AI</span>T</NuxtLink>
    <nav class="breadcrumb desktop-only" aria-label="Breadcrumb">
      <template v-if="current && current.path !== '/'">
        <NuxtLink to="/">Overview</NuxtLink><SiteIcon name="chevron" />
        <NuxtLink :to="current.path">{{ current.name }}</NuxtLink>
        <template v-if="article"><SiteIcon name="chevron" /><span>{{ article.title }}</span></template>
      </template>
      <span v-else>{{ current?.name ?? 'Editorial method' }}</span>
    </nav>
    <div class="spacer" />
    <button class="icon-button" :class="{ 'mobile-only': !collapsed }" aria-label="Search" @click="openSearch"><SiteIcon name="search" /></button>
    <a class="suggest" :href="newResearch" aria-label="Suggest a topic"><SiteIcon name="plus" /><span>Suggest a topic</span></a>
    <button class="icon-button" :aria-label="light ? 'Use dark mode' : 'Use light mode'" @click="toggleTheme">
      <SiteIcon :name="light ? 'moon' : 'sun'" />
    </button>
    <a :href="repositoryUrl" class="icon-button github" aria-label="GitHub repository">
      <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><path d="M12 .7a11.5 11.5 0 0 0-3.63 22.41c.58.11.79-.25.79-.56v-2.14c-3.21.7-3.88-1.36-3.88-1.36-.53-1.32-1.29-1.68-1.29-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.71 1.25 3.37.95.1-.74.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.43-2.69 5.4-5.26 5.69.42.36.78 1.06.78 2.14v3.15c0 .31.21.67.79.56A11.5 11.5 0 0 0 12 .7Z"/></svg>
    </a>
  </header>
  <dialog ref="menu" class="mobile-menu" aria-label="Navigation" @click.self="menu?.close()">
    <SideNavigation ref="mobileNavigation" @navigate="menu?.close()" @search="openSearch">
      <button class="icon-button" aria-label="Close navigation" @click="menu?.close()"><SiteIcon name="close" /></button>
    </SideNavigation>
  </dialog>
  <dialog ref="search" class="search-modal" aria-label="Search research" @click.self="search?.close()">
    <div class="flex items-center px-5 py-4 gap-3 border-b border-rule">
      <SiteIcon name="search" /><input ref="field" v-model="term" placeholder="Search research and policy areas…" aria-label="Search articles" type="search" class="min-w-0 grow" @keydown.enter="goToFirst">
      <button class="icon-button" aria-label="Close search" @click="search?.close()"><SiteIcon name="close" /></button>
    </div>
    <div class="search-results">
      <p v-if="!results.length" class="p-5">No results. Try “money”, “schools” or “government”.</p>
      <NuxtLink v-for="result in results" :key="result.path" :to="result.path" @click="search?.close()">
        <span>{{ result.title }}</span><small>{{ result.group }}</small>
      </NuxtLink>
    </div>
  </dialog>
</template>
