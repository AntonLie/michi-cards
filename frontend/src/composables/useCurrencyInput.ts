import { ref, computed } from 'vue'

// Backs a text input with a plain numeric ref while the bound `display` string
// auto-inserts Indonesian thousand separators ("850000" -> "850.000") on every
// keystroke, so price/cost fields never need a separate parse-on-submit step.
export function useCurrencyInput(initial = 0) {
  const value = ref(initial)
  const display = computed({
    get: () => (value.value ? value.value.toLocaleString('id-ID') : ''),
    set: (v: string) => {
      value.value = Number(v.replace(/[^0-9]/g, '')) || 0
    },
  })
  return { value, display }
}
