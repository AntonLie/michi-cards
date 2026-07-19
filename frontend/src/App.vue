<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <header class="app-header">
    <h1>michicards</h1>
  </header>

  <RouterView />
</template>

<style scoped>
.app-header {
  padding: 1.5rem 2rem 0;
}

.app-header h1 {
  font-size: 1.25rem;
  font-weight: 600;
}
</style>
