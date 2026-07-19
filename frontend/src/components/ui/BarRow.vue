<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    value: number
    max: number
    display: string
  }>(),
  {},
)
</script>

<template>
  <div class="bar-row">
    <div class="bar-label">{{ label }}</div>
    <div class="bar-track">
      <div class="bar-fill" :style="{ width: Math.min(100, (value / max) * 100) + '%' }"></div>
    </div>
    <div class="bar-value mono">{{ display }}</div>
  </div>
</template>

<style scoped>
.bar-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 0;
}
.bar-label {
  width: 168px;
  max-width: 42%;
  font-size: 12px;
  flex-shrink: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bar-track {
  flex: 1;
  min-width: 0;
  height: 10px;
  background: var(--surface-2);
  border-radius: 999px;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  background: var(--brass);
  border-radius: 999px;
}
.bar-value {
  width: 96px;
  flex-shrink: 0;
  text-align: right;
  font-size: 12px;
  font-weight: 600;
}
</style>
