<script setup lang="ts">
const { t } = useI18n()
const { items } = defineProps<{ items: { id: string, text: string }[] }>()
const current = ref('')
const menu = useTemplateRef('menu')
let pending = 0

function update() {
  pending = 0
  const sections = items.filter(item => {
    const element = document.getElementById(item.id)
    return element && element.getBoundingClientRect().top <= 135
  })
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
  current.value = (atBottom ? items.at(-1) : sections.at(-1) ?? items[0])?.id ?? ''
}
function scheduleUpdate() {
  if (!pending) pending = requestAnimationFrame(update)
}
onMounted(() => {
  update()
  window.addEventListener('scroll', scheduleUpdate, { passive: true })
  window.addEventListener('resize', scheduleUpdate)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(pending)
  window.removeEventListener('scroll', scheduleUpdate)
  window.removeEventListener('resize', scheduleUpdate)
})
function close() {
  if (menu.value) menu.value.open = false
}
</script>

<template>
  <aside class="page-outline">
    <details ref="menu">
      <summary><SiteIcon name="list" /> {{ t('common.onPage') }} <SiteIcon name="chevron" /></summary>
      <nav :aria-label="t('common.jump')">
        <a v-for="item in items" :key="item.id" :href="'#' + item.id" @click="close">{{ item.text }}</a>
      </nav>
    </details>
    <nav class="page-outline-desktop" :aria-label="t('common.onPage')">
      <p class="eyebrow">{{ t('common.onPage') }}</p>
      <a v-for="item in items" :key="item.id" :href="'#' + item.id" :aria-current="current === item.id ? 'location' : undefined">{{ item.text }}</a>
    </nav>
  </aside>
</template>
