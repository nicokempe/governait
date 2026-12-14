<script setup lang="ts">
import { sections } from '#shared/subjects'

const links = { '/': 'Home', ...Object.fromEntries(Object.entries(sections).map(([key, item]) => ['/' + key, item.title])), '/method': 'Method' }
const route = useRoute()
const { data: entries } = await useResearch()
const menuOpen = ref(false)
const dialog = useTemplateRef('dialog')
const searchBox = useTemplateRef('searchBox')
const term = ref('')
const results = computed(() => {
  const words = term.value.toLowerCase().trim().split(/\s+/)
  return entries.value.filter(entry => {
    const text = [entry.title, entry.summary, entry.description, subjectTitle(entry.subject), entry.path].join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  })
})
function showSearch() {
  menuOpen.value = false
  term.value = ''
  dialog.value?.showModal()
  searchBox.value?.focus()
}
function handleShortcut(event: KeyboardEvent) {
  if (event.key === 'Escape') menuOpen.value = false
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || dialog.value?.open) return
  if (event.target instanceof HTMLElement && (event.target.matches('input, textarea') || event.target.isContentEditable)) return
  event.preventDefault()
  showSearch()
}
watch(() => route.fullPath, () => {
  menuOpen.value = false
  dialog.value?.close()
})
onMounted(() => window.addEventListener('keydown', handleShortcut))
onBeforeUnmount(() => window.removeEventListener('keydown', handleShortcut))
</script>

<template>
  <header class="border-b border-rule relative z-10 bg-paper">
    <div class="wrap flex items-center justify-between gap-4 h-19 md:h-21">
      <NuxtLink class="brand" to="/" aria-label="Governait home">GOVERN<span>AI</span>T</NuxtLink>
      <nav id="navigation" :class="{ open: menuOpen }" aria-label="Primary">
        <NuxtLink v-for="(label, path) in links" :key="path" :to="path"
          :class="{ current: route.path === path || (path !== '/' && route.path.startsWith(path + '/')) }"
          @click="menuOpen = false">{{ label }}</NuxtLink>
      </nav>
      <div class="flex items-center gap-5">
        <button class="flex items-center gap-2 text-sm font-semibold" aria-label="Search articles" @click="showSearch">
          <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/></svg>
          <span class="hidden lg:block">Search</span><kbd class="hidden lg:block border border-rule px-2 rounded text-xs py-0.5">/</kbd>
        </button>
        <a :href="repositoryUrl" aria-label="GitHub repository" class="hidden md:block border-l border-rule pl-5">
          <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><path d="M12 .7a11.5 11.5 0 0 0-3.63 22.41c.58.11.79-.25.79-.56v-2.14c-3.21.7-3.88-1.36-3.88-1.36-.53-1.32-1.29-1.68-1.29-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.71 1.25 3.37.95.1-.74.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.43-2.69 5.4-5.26 5.69.42.36.78 1.06.78 2.14v3.15c0 .31.21.67.79.56A11.5 11.5 0 0 0 12 .7Z"/></svg>
        </a>
        <button class="md:hidden text-sm font-bold" aria-controls="navigation" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">{{ menuOpen ? 'Close' : 'Menu' }}</button>
      </div>
    </div>
    <dialog ref="dialog" class="m-auto bg-paper text-ink border-rule border rounded-xl w-[min(92%,660px)] p-5 md:p-8" aria-label="Search research" @click.self="dialog?.close()">
      <div class="flex gap-4 border-b border-rule pb-4">
        <input ref="searchBox" v-model="term" placeholder="Search the research…" aria-label="Search articles" type="search" class="min-w-0 grow text-xl">
        <button class="font-bold text-sm" @click="dialog?.close()">Close</button>
      </div>
      <p v-if="!results.length" class="py-8">No matches. Try “money”, “schools” or “government”.</p>
      <NuxtLink v-for="entry in results" :key="entry.path" :to="entry.path" class="block border-b border-rule py-4 font-bold" @click="dialog?.close()">
        <span class="eyebrow block mb-1">{{ sectionFor(entry.path)?.title }}</span>{{ entry.title }}
      </NuxtLink>
    </dialog>
  </header>
</template>
