<script setup lang="ts">
defineProps<{
  name: string
  size?: number
}>()
</script>

<template>
  <svg class="icon" :style="size ? { width: size + 'px', height: size + 'px' } : undefined">
    <use :href="`#i-${name}`" />
  </svg>
</template>
