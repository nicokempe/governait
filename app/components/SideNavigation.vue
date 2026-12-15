<script setup lang="ts">
defineEmits<{ navigate: [], search: [] }>()
const route = useRoute()
const { t } = useI18n()
defineExpose({ revealCurrent })
const groups = await useBlueprintGroups()
const anchor = useActiveAnchor()
const path = computed(() => contentPath(route.path))
const current = computed(() => groups.value.flatMap(group => group.chapters).find(chapter =>
  chapter.entries.some(entry => entry.path === path.value)
  || (path.value === '/blueprint' && anchor.value === chapter.id)))
const expandedGroup = ref('')
const expandedChapter = ref('')
const scroll = useTemplateRef('scroll')
const isBlueprint = computed(() => path.value === '/blueprint' || Boolean(current.value))

const ruleLimit = 4
function visibleRules<Entry extends { path: string }>(rules: Entry[]) {
  const active = rules.findIndex(entry => entry.path === path.value)
  if (active < ruleLimit) return rules.slice(0, ruleLimit)
  return [...rules.slice(0, ruleLimit - 1), ...rules.slice(active, active + 1)]
}
function toggleGroup(id: string) {
  expandedGroup.value = expandedGroup.value === id ? '' : id
  expandedChapter.value = ''
}
function revealCurrent() {
  const active = scroll.value?.querySelector('.nav-sub [aria-current="page"]')
    ?? scroll.value?.querySelector('.nav-chapter .current')
    ?? scroll.value?.querySelector('.nav-item.active')
  active?.scrollIntoView({ block: 'nearest' })
}
watch([path, anchor], () => {
  expandedGroup.value = current.value?.group ?? ''
  expandedChapter.value = current.value?.rules.some(rule => rule.path === path.value) ? current.value.id : ''
}, { immediate: true })
watch([path, anchor], revealCurrent, { flush: 'post' })
onMounted(revealCurrent)
</script>

<template>
  <div class="navigation">
    <div class="sidebar-head">
      <NuxtLinkLocale class="brand" to="/" :aria-label="t('nav.brand')" @click="$emit('navigate')">
        <SiteIcon name="bank" /><span>GOVERN<span class="text-blue">AI</span>T</span>
      </NuxtLinkLocale>
      <slot />
    </div>
    <div class="nav-search">
      <button class="search-trigger" :aria-label="t('search.label')" @click="$emit('search')">
        <SiteIcon name="search" />{{ t('search.short') }}…<kbd>/</kbd>
      </button>
    </div>
    <div ref="scroll" class="nav-scroll">
      <nav :aria-label="t('nav.main')">
        <div v-for="link in siteLinks.slice(0, 2)" :key="link.path" class="nav-item"
          :class="{ active: link.path === '/' ? path === '/' : isBlueprint }">
          <NuxtLinkLocale :to="link.path" @click="$emit('navigate')">
            <SiteIcon :name="link.icon" />{{ t(link.key) }}
          </NuxtLinkLocale>
        </div>
      </nav>
      <nav class="nav-section" :aria-label="t('nav.group')">
        <p>{{ t('nav.group') }}</p>
        <div v-for="group in groups" :key="group.id">
          <button class="nav-group" :aria-expanded="expandedGroup === group.id" @click="toggleGroup(group.id)">
            <SiteIcon :name="group.icon" />{{ t('groups.' + group.id) }}<SiteIcon name="chevron" />
          </button>
          <div v-if="expandedGroup === group.id" class="nav-chapters">
            <div v-for="chapter in group.chapters" :key="chapter.id" class="nav-chapter">
              <div class="nav-item" :class="{ current: current?.id === chapter.id }">
                <NuxtLinkLocale :to="chapter.overviewPath || '/blueprint#' + chapter.id" @click="$emit('navigate')">
                  {{ t('chapters.' + chapter.id) }}
                </NuxtLinkLocale>
                <button v-if="chapter.rules.length" :aria-label="t('nav.toggleRules', { title: t('chapters.' + chapter.id) })"
                  :aria-expanded="expandedChapter === chapter.id" @click="expandedChapter = expandedChapter === chapter.id ? '' : chapter.id">
                  <SiteIcon name="chevron" />
                </button>
              </div>
              <div v-if="expandedChapter === chapter.id" class="nav-sub">
                <NuxtLinkLocale v-for="entry in visibleRules(chapter.rules)" :key="entry.path" :to="entry.path" @click="$emit('navigate')">
                  {{ entry.title }}
                </NuxtLinkLocale>
                <NuxtLinkLocale v-if="chapter.rules.length > ruleLimit" :to="'/blueprint#' + chapter.id" @click="$emit('navigate')">
                  {{ t('nav.skipRules') }} ({{ chapter.rules.length }})
                </NuxtLinkLocale>
              </div>
            </div>
          </div>
        </div>
      </nav>
      <nav class="nav-section" :aria-label="t('nav.explore')">
        <p>{{ t('nav.explore') }}</p>
        <div v-for="link in siteLinks.slice(2)" :key="link.path" class="nav-item"
          :class="{ active: !isBlueprint && (path === link.path || path.startsWith(link.path + '/')) }">
          <NuxtLinkLocale :to="link.path" @click="$emit('navigate')">
            <SiteIcon :name="link.icon" />{{ t(link.key) }}
          </NuxtLinkLocale>
        </div>
      </nav>
    </div>
    <nav class="nav-end" :aria-label="t('nav.resources')">
      <NuxtLinkLocale to="/method" class="nav-group" @click="$emit('navigate')"><SiteIcon name="method" />{{ t('method.name') }}</NuxtLinkLocale>
      <a :href="researchQueue" class="nav-group"><SiteIcon name="issues" />{{ t('nav.queue') }} <ArrowOut class="ml-auto" /></a>
    </nav>
  </div>
</template>
