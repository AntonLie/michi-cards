import { ref, computed, watch } from 'vue'

export interface SortState<K extends string> {
  key: K | null
  dir: 'asc' | 'desc'
}

// Generic sort + paginate over a reactive array of rows. Rendering (columns,
// cell content) stays with the caller — this only owns sort/page state.
// `getRows` is a getter (not a Ref) so it works directly with the app's
// `reactive([...])` mock-data arrays as well as computed/ref sources.
export function useDataTable<T, K extends string>(
  getRows: () => T[],
  getValue: (row: T, key: K) => string | number,
  options: { initialSortKey?: K; initialSortDir?: 'asc' | 'desc'; pageSize?: number } = {},
) {
  const sort = ref<SortState<K>>({ key: options.initialSortKey ?? null, dir: options.initialSortDir ?? 'asc' })
  const page = ref(1)
  const pageSize = ref(options.pageSize ?? 10)

  function toggleSort(key: K) {
    if (sort.value.key === key) {
      sort.value = { key, dir: sort.value.dir === 'asc' ? 'desc' : 'asc' }
    } else {
      sort.value = { key, dir: 'asc' }
    }
    page.value = 1
  }

  const sorted = computed(() => {
    const rows = getRows()
    const key = sort.value.key as K | null
    if (!key) return rows
    const dir = sort.value.dir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => {
      const av = getValue(a, key)
      const bv = getValue(b, key)
      if (av < bv) return -1 * dir
      if (av > bv) return 1 * dir
      return 0
    })
  })

  const total = computed(() => getRows().length)
  const totalPages = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)))

  watch([total, pageSize], () => {
    if (page.value > totalPages.value) page.value = totalPages.value
  })

  const pageRows = computed(() => {
    const start = (page.value - 1) * pageSize.value
    return sorted.value.slice(start, start + pageSize.value)
  })
  const rangeStart = computed(() => (total.value === 0 ? 0 : (page.value - 1) * pageSize.value + 1))
  const rangeEnd = computed(() => Math.min(page.value * pageSize.value, total.value))

  function goToPage(p: number) {
    page.value = Math.min(Math.max(1, p), totalPages.value)
  }
  function setPageSize(n: number) {
    pageSize.value = n
    page.value = 1
  }

  return {
    sort,
    toggleSort,
    page,
    pageSize,
    totalPages,
    total,
    pageRows,
    rangeStart,
    rangeEnd,
    goToPage,
    setPageSize,
  }
}
