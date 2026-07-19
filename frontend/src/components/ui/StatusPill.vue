<script setup lang="ts">
defineProps<{
  status: 'instock' | 'low' | 'out' | 'sold'
  label: string
}>()
</script>

<template>
  <span class="status-text" :class="`status-${status}`"><span class="dot"></span>{{ label }}</span>
</template>

<style scoped>
.status-text {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
}
.status-text .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}
.status-instock .dot {
  background: var(--status-good);
}
.status-instock {
  color: var(--status-good);
}
.status-low .dot {
  background: var(--status-warn);
}
.status-low {
  color: var(--status-warn);
}
.status-out .dot {
  background: var(--status-critical);
}
.status-out {
  color: var(--status-critical);
}
.status-sold .dot {
  background: var(--slate-soft);
}
.status-sold {
  color: var(--slate-soft);
}
</style>
