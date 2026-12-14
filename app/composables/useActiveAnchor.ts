/** Fragments are absent on the server and pushState does not update CSS :target. */
export function useActiveAnchor() {
  const route = useRoute()
  const mounted = ref(false)
  onMounted(() => { mounted.value = true })
  return computed(() => mounted.value ? route.hash.slice(1) : '')
}
