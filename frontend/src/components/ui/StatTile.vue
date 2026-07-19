<script setup lang="ts">
import AppIcon from '@/components/icons/AppIcon.vue'

withDefaults(
  defineProps<{
    label: string
    value: string
    icon: string
    delta?: string
    deltaDirection?: 'up' | 'down' | 'none'
    critical?: boolean
  }>(),
  { deltaDirection: 'none', critical: false },
)
</script>

<template>
  <div class="stat-tile" :class="{ 'tile-critical': critical }">
    <div class="stat-label"><AppIcon :name="icon" :size="14" />{{ label }}</div>
    <div class="stat-value mono">{{ value }}</div>
    <div
      v-if="delta"
      class="stat-delta"
      :class="{ 'delta-up': deltaDirection === 'up', 'delta-down': deltaDirection === 'down' }"
    >
      <template v-if="deltaDirection === 'up'">▲ </template>
      <template v-else-if="deltaDirection === 'down'">▼ </template>
      {{ delta }}
    </div>
  </div>
</template>

<style scoped>
.stat-tile {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px 18px;
  box-shadow: var(--shadow);
  border-top: 2px solid var(--brass);
  min-width: 0;
}
.stat-tile.tile-critical {
  border-top-color: var(--status-critical);
}
.stat-label {
  font-size: 11.5px;
  color: var(--slate);
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
}
.stat-value {
  font-size: 24px;
  font-weight: 600;
  margin-top: 8px;
  letter-spacing: -0.01em;
  overflow-wrap: break-word;
}
.stat-delta {
  margin-top: 6px;
  font-size: 12px;
  font-weight: 600;
}
.delta-up {
  color: var(--status-good);
}
.delta-down {
  color: var(--status-critical);
}
</style>
