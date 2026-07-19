<script setup lang="ts">
import { computed } from 'vue'
import type { Condition } from '@/mock/tcg-data'

const props = defineProps<{ condition: Condition }>()

const labels: Record<Condition, string> = {
  nm: 'NM',
  lp: 'LP',
  mp: 'MP',
  hp: 'HP',
  dmg: 'DMG',
}

const label = computed(() => labels[props.condition])
</script>

<template>
  <span class="chip mono" :class="`chip-${condition}`"><span class="dot"></span>{{ label }}</span>
</template>

<style scoped>
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px 3px 7px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.chip .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}
.chip-nm {
  background: var(--cond-nm-bg);
  color: var(--cond-nm-ink);
}
.chip-nm .dot {
  background: var(--cond-nm-dot);
}
.chip-lp {
  background: var(--cond-lp-bg);
  color: var(--cond-lp-ink);
}
.chip-lp .dot {
  background: var(--cond-lp-dot);
}
.chip-mp {
  background: var(--cond-mp-bg);
  color: var(--cond-mp-ink);
}
.chip-mp .dot {
  background: var(--cond-mp-dot);
}
.chip-hp {
  background: var(--cond-hp-bg);
  color: var(--cond-hp-ink);
}
.chip-hp .dot {
  background: var(--cond-hp-dot);
}
.chip-dmg {
  background: var(--cond-dmg-bg);
  color: var(--cond-dmg-ink);
}
.chip-dmg .dot {
  background: var(--cond-dmg-dot);
}
</style>
