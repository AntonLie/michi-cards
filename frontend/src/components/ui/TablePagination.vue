<script setup lang="ts">
withDefaults(
  defineProps<{
    page: number
    totalPages: number
    total: number
    rangeStart: number
    rangeEnd: number
    pageSize: number
    pageSizeOptions?: number[]
  }>(),
  { pageSizeOptions: () => [10, 25, 50] },
)
const emit = defineEmits<{ 'update:page': [number]; 'update:pageSize': [number] }>()
</script>

<template>
  <div class="dt-pagination">
    <div class="dt-pagination-info">
      <template v-if="total">Showing {{ rangeStart }}–{{ rangeEnd }} of {{ total }}</template>
      <template v-else>No rows</template>
    </div>
    <div class="dt-pagination-controls">
      <label class="dt-pagesize">
        Rows per page
        <select
          class="select"
          :value="pageSize"
          @change="emit('update:pageSize', Number(($event.target as HTMLSelectElement).value))"
        >
          <option v-for="n in pageSizeOptions" :key="n" :value="n">{{ n }}</option>
        </select>
      </label>
      <div class="dt-pagebtns">
        <button
          class="btn btn-sm btn-ghost"
          type="button"
          :disabled="page <= 1"
          @click="emit('update:page', page - 1)"
        >
          Prev
        </button>
        <span class="mono dt-pagenum">{{ page }} / {{ totalPages }}</span>
        <button
          class="btn btn-sm btn-ghost"
          type="button"
          :disabled="page >= totalPages"
          @click="emit('update:page', page + 1)"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dt-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 18px;
  border-top: 1px solid var(--border);
  font-size: 12px;
  color: var(--slate);
}
.dt-pagination-controls {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.dt-pagesize {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}
.dt-pagesize .select {
  padding: 5px 8px;
  font-size: 12px;
}
.dt-pagebtns {
  display: flex;
  align-items: center;
  gap: 10px;
}
.dt-pagenum {
  font-size: 12px;
  min-width: 44px;
  text-align: center;
}
</style>
