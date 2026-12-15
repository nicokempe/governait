import { buildBlueprint } from '#shared/investigations'

/** One order for the index, both navigation drawers, and the chapter numbers. */
export async function useBlueprintGroups() {
  const { data: entries } = await useResearch()
  return computed(() => {
    const chapters = buildBlueprint(entries.value).map((chapter, index) => ({
      ...chapter,
      number: String(index + 1).padStart(2, '0'),
      overview: chapter.entries.find(entry => entry.path === chapter.overviewPath),
      rules: chapter.entries.filter(entry => entry.path !== chapter.overviewPath),
    }))
    return subjectGroups.map(group => ({
      ...group, chapters: chapters.filter(chapter => chapter.group === group.id),
    })).filter(group => group.chapters.length)
  })
}
