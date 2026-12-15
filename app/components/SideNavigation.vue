<script setup lang="ts">
import { articleSubjects, buildBlueprint } from '#shared/investigations'

defineEmits<{ navigate: [], search: [] }>()
const route = useRoute()
const { data: entries } = await useResearch()
const currentHash = useActiveAnchor()
const path = computed(() => contentPath(route.path))
const readingSubjects = computed(() => {
  const entry = entries.value.find(item => item.path === path.value)
  return entry ? articleSubjects(entry) : []
})
const chapters = computed(() => buildBlueprint(entries.value).map(chapter => ({
  ...chapter,
  rules: chapter.entries.filter(entry => entry.path !== chapter.overviewPath),
  current: chapter.entries.some(entry => entry.path === path.value)
    || (path.value === '/blueprint' && currentHash.value === chapter.id),
})))
const navigation = computed(() => siteLinks.map(link => ({
  ...link,
  active: path.value === link.path || path.value.startsWith(link.path + '/'),
  articles: link.path === '/atlas' || link.path === '/questions'
    ? entries.value.filter(entry => entry.path.startsWith(link.path + '/')) : [],
})))

const linkLimit = 4
function visibleLinks<Article extends { path: string }>(articles: Article[]) {
  const visible = articles.slice(0, linkLimit)
  const current = articles.findIndex(article => article.path === path.value)
  if (current >= linkLimit) return [...visible.slice(0, -1), ...articles.slice(current, current + 1)]
  return visible
}

const areas = ref(false)
const expanded = ref('')
const scroll = useTemplateRef('scroll')
async function toggle(key: string) {
  expanded.value = expanded.value === key ? '' : key
  await nextTick()
  scroll.value?.querySelector('.nav-sub')?.scrollIntoView({ block: 'nearest' })
}
function syncNavigation() {
  const group = path.value === '/atlas' && subjectGroups.find(item => item.topics.some(topic => topic.id === currentHash.value))
  areas.value = Boolean(group)
  const chapter = chapters.value.find(item => item.rules.some(rule => rule.path === path.value))
  expanded.value = group ? group.name : chapter?.id ?? ''
}
function revealCurrent() {
  const active = scroll.value?.querySelector('.nav-sub [aria-current="page"], .nav-sub [aria-current="location"]')
    ?? scroll.value?.querySelector('.nav-chapter .current')
  active?.scrollIntoView({ block: 'nearest' })
}
defineExpose({ revealCurrent })
watch([path, currentHash], syncNavigation, { immediate: true })
watch([path, currentHash], revealCurrent, { flush: 'post' })
onMounted(revealCurrent)
</script>

<template>
  <div class="navigation">
    <div class="sidebar-head">
      <NuxtLink class="brand" to="/" aria-label="Governait home" @click="$emit('navigate')">
        <SiteIcon name="bank" /><span>GOVERN<span class="text-blue">AI</span>T</span>
      </NuxtLink>
      <slot />
    </div>
    <div class="nav-search">
      <button class="search-trigger" aria-label="Search articles and topics" @click="$emit('search')">
        <SiteIcon name="search" />Search…<kbd>/</kbd>
      </button>
    </div>
    <div ref="scroll" class="nav-scroll">
      <nav aria-label="Main">
        <div v-for="link in navigation" :key="link.path">
          <div class="nav-item" :class="{ active: link.active }">
            <NuxtLink :to="link.path" @click="$emit('navigate')">
              <SiteIcon :name="link.icon" />{{ link.name }}
            </NuxtLink>
            <button v-if="link.articles.length" :aria-label="'Toggle ' + link.name + ' pages'" :aria-expanded="expanded === link.path" @click="toggle(link.path)">
              <SiteIcon name="chevron" />
            </button>
          </div>
          <div v-if="expanded === link.path" class="nav-sub">
            <NuxtLink v-for="entry in visibleLinks(link.articles)" :key="entry.path" :to="entry.path" @click="$emit('navigate')">{{ entry.title }}</NuxtLink>
            <NuxtLink v-if="link.articles.length > linkLimit" :to="link.path" @click="$emit('navigate')">All {{ link.name }} pages</NuxtLink>
          </div>
        </div>
      </nav>
      <div class="nav-switch" role="group" aria-label="Browse by">
        <button :aria-pressed="!areas" @click="areas = false">Chapters</button>
        <button :aria-pressed="areas" @click="areas = true">Policy areas</button>
      </div>
      <nav v-if="!areas" aria-label="Blueprint chapters">
        <div v-for="(chapter, index) in chapters" :key="chapter.id" class="nav-chapter">
          <div class="nav-item" :class="{ current: chapter.current }">
            <NuxtLink :to="chapter.overviewPath || '/blueprint#' + chapter.id"
              :aria-current-value="chapter.overviewPath ? 'page' : currentHash === chapter.id ? 'location' : 'false'" @click="$emit('navigate')">
              <span aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>{{ chapter.title }}
            </NuxtLink>
            <button v-if="chapter.rules.length" :aria-label="'Toggle ' + chapter.title + ' rules'" :aria-expanded="expanded === chapter.id" @click="toggle(chapter.id)">
              <SiteIcon name="chevron" />
            </button>
          </div>
          <div v-if="expanded === chapter.id" class="nav-sub">
            <NuxtLink v-for="entry in visibleLinks(chapter.rules)" :key="entry.path" :to="entry.path" @click="$emit('navigate')">{{ entry.title }}</NuxtLink>
            <NuxtLink v-if="chapter.rules.length > linkLimit" :to="'/blueprint#' + chapter.id" @click="$emit('navigate')">All {{ chapter.rules.length }} rules</NuxtLink>
          </div>
        </div>
      </nav>
      <nav v-else aria-label="Policy areas">
        <div v-for="group in subjectGroups" :key="group.name">
          <button class="nav-group" :aria-expanded="expanded === group.name" @click="toggle(group.name)">
            <SiteIcon :name="group.icon" />{{ group.name }}<SiteIcon name="chevron" />
          </button>
          <div v-if="expanded === group.name" class="nav-sub">
            <NuxtLink v-for="topic in group.topics" :key="topic.id" :to="'/atlas#' + topic.id"
              :aria-current-value="currentHash === topic.id ? 'location' : 'false'"
              :class="{ 'selected-topic': readingSubjects.includes(topic.id) }" @click="$emit('navigate')">{{ topic.title }}</NuxtLink>
          </div>
        </div>
      </nav>
    </div>
    <nav class="nav-end" aria-label="Project resources">
      <NuxtLink to="/method" class="nav-group" @click="$emit('navigate')"><SiteIcon name="method" />Editorial method</NuxtLink>
      <a :href="researchQueue" class="nav-group"><SiteIcon name="issues" />Research queue <ArrowOut class="ml-auto" /></a>
    </nav>
  </div>
</template>
