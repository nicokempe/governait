<script setup lang="ts">
import { buildBlueprint } from '#shared/investigations'

defineEmits<{ navigate: [], search: [] }>()
const route = useRoute()
const { data: entries } = await useResearch()
const expanded = ref<string[]>([])
const currentHash = useActiveAnchor()
function toggle(key: string) {
  expanded.value = expanded.value.includes(key) ? expanded.value.filter(item => item !== key) : [...expanded.value, key]
}
const reading = computed(() => entries.value.find(item => item.path === contentPath(route.path)))
const chapters = computed(() => buildBlueprint(entries.value))
const navigation = computed(() => siteLinks.map(link => ({
  ...link,
  active: route.path === link.path || route.path.startsWith(link.path + '/'),
  articles: link.path === '/blueprint'
    ? chapters.value.flatMap(chapter => chapter.entries)
    : entries.value.filter(entry => entry.path.startsWith(link.path + '/')),
})))
function syncSection() {
  const current = navigation.value.find(link => link.active && link.articles.length)
  if (current && !expanded.value.includes(current.path)) expanded.value.push(current.path)
  const group = subjectGroups.find(group => group.topics.some(subject => subject.id === currentHash.value))
  if (group && !expanded.value.includes(group.name)) expanded.value.push(group.name)
}
onMounted(syncSection)
watch([() => route.path, currentHash], syncSection)
</script>

<template>
  <div class="navigation">
    <div class="sidebar-head">
      <NuxtLink class="brand" to="/" aria-label="Governait home" @click="$emit('navigate')">
        <SiteIcon name="bank" /><span>GOVERN<span class="text-blue">AI</span>T</span>
      </NuxtLink>
      <slot />
    </div>
    <div class="px-4 pb-5">
      <button class="search-trigger" aria-label="Search articles and topics" @click="$emit('search')">
        <SiteIcon name="search" />Search…<kbd>/</kbd>
      </button>
    </div>
    <div class="nav-scroll">
      <nav aria-label="Main">
        <div v-for="link in navigation" :key="link.path">
          <div class="nav-item" :class="{ active: link.active }">
            <NuxtLink :to="link.path" @click="$emit('navigate')">
              <SiteIcon :name="link.icon" />{{ link.name }}
              <span v-if="link.icon === 'lab'" class="lab-tag">SIM</span>
            </NuxtLink>
            <button v-if="link.articles.length" :aria-label="'Toggle ' + link.name + ' pages'" :aria-expanded="expanded.includes(link.path)" @click="toggle(link.path)">
              <SiteIcon name="chevron" />
            </button>
          </div>
          <div v-if="link.articles.length" v-show="expanded.includes(link.path)" class="nav-sub">
            <template v-if="link.path === '/blueprint'">
              <div v-for="chapter in chapters" :key="chapter.id" class="nav-chapter">
                <NuxtLink :to="'/blueprint#' + chapter.id" :aria-current-value="currentHash === chapter.id ? 'location' : 'false'" @click="$emit('navigate')">{{ chapter.title }}</NuxtLink>
                <NuxtLink v-for="entry in chapter.entries" :key="entry.path" :to="entry.path" @click="$emit('navigate')">{{ entry.title }}</NuxtLink>
              </div>
            </template>
            <template v-else>
              <NuxtLink v-for="entry in link.articles" :key="entry.path" :to="entry.path" @click="$emit('navigate')">{{ entry.title }}</NuxtLink>
            </template>
          </div>
        </div>
      </nav>
      <div class="nav-label">Policy areas</div>
      <nav aria-label="Policy areas">
        <div v-for="group in subjectGroups" :key="group.name">
          <button class="nav-group" :aria-expanded="expanded.includes(group.name)" @click="toggle(group.name)">
            <SiteIcon :name="group.icon" />{{ group.name }}<SiteIcon name="chevron" />
          </button>
          <div v-show="expanded.includes(group.name)" class="nav-sub">
            <NuxtLink v-for="topic in group.topics" :key="topic.id" :to="'/atlas#' + topic.id"
              :aria-current-value="currentHash === topic.id ? 'location' : 'false'"
              :class="{ 'selected-topic': reading?.subject === topic.id }" @click="$emit('navigate')">{{ topic.title }}</NuxtLink>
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
