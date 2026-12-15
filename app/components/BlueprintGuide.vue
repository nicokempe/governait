<script setup lang="ts">
import { investigations } from '#shared/investigations'

const { t } = useI18n()
const groups = await useBlueprintGroups()
const area = ref('')
const chapters = computed(() => groups.value.flatMap(group => group.chapters))
const visible = computed(() => chapters.value.filter(chapter => !area.value || chapter.group === area.value))
const total = computed(() => visible.value.reduce((sum, chapter) => sum + chapter.entries.length, 0))
const views = ['chapters', 'rules', 'index'] as const
const view = ref<typeof views[number]>('chapters')
const expanded = ref('')
const activeAnchor = useActiveAnchor()
const ruleId = (path: string) => 'rule-' + path.slice(1).replaceAll('/', '-')

watch(activeAnchor, async (id) => {
  const match = chapters.value.find(chapter => chapter.id === id || chapter.entries.some(entry => ruleId(entry.path) === id))
  if (!match) return
  if (area.value && area.value !== match.group) area.value = ''
  expanded.value = match.id
  await nextTick()
  document.getElementById(id)?.scrollIntoView({ block: 'start' })
})
</script>

<template>
  <article id="entries" class="blueprint">
    <p class="eyebrow">{{ t('guide.label') }}</p>
    <h1 class="page-title">{{ t('sections.blueprint.title') }}</h1>
    <p class="lead">{{ t('guide.intro') }}</p>
    <div id="proposals" class="blueprint-toolbar">
      <AreaFilter v-model="area" />
      <span>{{ t('guide.summary', { chapters: visible.length, proposals: total }) }}</span>
      <div class="filters" role="group" :aria-label="t('guide.mode')">
        <button v-for="mode in views" :key="mode" class="filter" :aria-pressed="view === mode" @click="view = mode">
          {{ t('guide.' + mode) }}
        </button>
      </div>
    </div>
    <div class="chapter-grid" :class="{ detailed: view === 'rules' || area }">
      <section v-for="group in groups" v-show="!area || group.id === area" :key="group.id" class="chapter-group">
        <h2><SiteIcon :name="group.icon" />{{ t('groups.' + group.id) }}</h2>
        <section v-for="chapter in group.chapters" :id="chapter.id" :key="chapter.id" class="chapter"
          :class="{ 'chapter-current': activeAnchor === chapter.id }">
          <h3>
            <NuxtLinkLocale v-if="chapter.overview" :id="ruleId(chapter.overview.path)" :to="chapter.overview.path" class="chapter-main">
              <span>{{ chapter.number }}</span>
              <strong>{{ t('chapters.' + chapter.id) }}</strong>
              <SiteIcon name="forward" />
              <small v-show="view !== 'index'">{{ chapter.overview.title }}</small>
            </NuxtLinkLocale>
            <span v-else>{{ t('chapters.' + chapter.id) }}</span>
          </h3>
          <p v-if="view === 'rules' && chapter.overview">{{ chapter.overview.proposal || chapter.overview.summary }}</p>
          <button v-if="chapter.rules.length && chapter.overview && view === 'chapters'" class="chapter-toggle"
            :aria-expanded="expanded === chapter.id" :aria-label="t('nav.toggleRules', { title: t('chapters.' + chapter.id) })"
            @click="expanded = expanded === chapter.id ? '' : chapter.id">
            {{ t('guide.details', chapter.rules.length) }} <SiteIcon name="chevron" />
          </button>
          <div v-show="view !== 'chapters' || expanded === chapter.id || !chapter.overview">
            <NuxtLinkLocale v-for="entry in chapter.rules" :id="ruleId(entry.path)" :key="entry.path" :to="entry.path" class="chapter-link">
              <strong>{{ entry.title }}</strong><SiteIcon name="chevron" />
              <span v-if="view === 'rules'">{{ entry.proposal || entry.summary }}</span>
            </NuxtLinkLocale>
          </div>
        </section>
      </section>
    </div>
    <section id="open-decisions">
      <h2>{{ t('guide.tracker') }}</h2>
      <p>{{ t('guide.trackerText') }}</p>
      <div class="issue-list">
        <a v-for="item in investigations" :id="'issue-' + item.id" :key="item.id" :class="{ 'anchor-selected': activeAnchor === 'issue-' + item.id }" :href="repositoryUrl + '/issues/' + item.id">
          <span>#{{ item.id }}</span>{{ t('issues.issue' + item.id) }}<ArrowOut />
        </a>
      </div>
    </section>
    <LabLink />
  </article>
</template>
