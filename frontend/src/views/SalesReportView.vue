<script setup lang="ts">
import { ref, computed } from 'vue'
import AppIcon from '@/components/icons/AppIcon.vue'
import StatTile from '@/components/ui/StatTile.vue'
import TablePagination from '@/components/ui/TablePagination.vue'
import { useDataTable } from '@/composables/useDataTable'
import { salesTransactions, formatSaleDate, formatIDR, type SaleTransaction } from '@/mock/tcg-data'

const range = ref<'today' | '7d' | '30d' | 'all'>('7d')
const HOUR = 60 * 60 * 1000

const filtered = computed(() => {
  if (range.value === 'all') return salesTransactions
  const hours = range.value === 'today' ? 24 : range.value === '7d' ? 24 * 7 : 24 * 30
  const cutoff = Date.now() - hours * HOUR
  return salesTransactions.filter((t) => t.timestamp >= cutoff)
})
// Export always uses the full filtered range, newest first — independent of
// whatever sort/page the interactive table below happens to be showing.
const sorted = computed(() => [...filtered.value].sort((a, b) => b.timestamp - a.timestamp))

const txCount = computed(() => filtered.value.length)
const totalRevenue = computed(() => filtered.value.reduce((s, t) => s + t.total, 0))
const totalProfit = computed(() => filtered.value.reduce((s, t) => s + t.profit, 0))
const netRevenue = computed(() => filtered.value.reduce((s, t) => s + (t.subtotal - t.discount), 0))
const avgMarginPct = computed(() => (netRevenue.value > 0 ? (totalProfit.value / netRevenue.value) * 100 : 0))

function lineSummary(t: SaleTransaction) {
  return t.lines.map((l) => `${l.qty}× ${l.name}`).join(', ')
}
function txMarginPct(t: SaleTransaction) {
  const net = t.subtotal - t.discount
  return net > 0 ? (t.profit / net) * 100 : 0
}

function csvCell(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`
}
function exportCsv() {
  const header = ['Date', 'Items', 'Subtotal', 'Discount', 'Shipping', 'Total', 'Cost', 'Profit', 'Margin %']
  const rows = sorted.value.map((t) => [
    formatSaleDate(t.timestamp),
    lineSummary(t),
    t.subtotal,
    t.discount,
    t.shipping,
    t.total,
    t.cost,
    t.profit,
    txMarginPct(t).toFixed(1),
  ])
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `sales-report-${range.value}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

type TxSortKey = 'date' | 'subtotal' | 'discount' | 'shipping' | 'total' | 'profit' | 'margin'
const table = useDataTable<SaleTransaction, TxSortKey>(
  () => filtered.value,
  (t, key) => {
    switch (key) {
      case 'date':
        return t.timestamp
      case 'subtotal':
        return t.subtotal
      case 'discount':
        return t.discount
      case 'shipping':
        return t.shipping
      case 'total':
        return t.total
      case 'profit':
        return t.profit
      case 'margin':
        return txMarginPct(t)
    }
  },
  { initialSortKey: 'date', initialSortDir: 'desc', pageSize: 10 },
)
</script>

<template>
  <div class="view-head">
    <div>
      <h1 class="view-title">Sales report</h1>
      <p class="view-desc">Transaction-level revenue, cost, and profit — FSD-0005 (planned).</p>
    </div>
    <div class="head-actions">
      <div class="seg">
        <button :class="{ 'is-active': range === 'today' }" @click="range = 'today'">Today</button>
        <button :class="{ 'is-active': range === '7d' }" @click="range = '7d'">7d</button>
        <button :class="{ 'is-active': range === '30d' }" @click="range = '30d'">30d</button>
        <button :class="{ 'is-active': range === 'all' }" @click="range = 'all'">All</button>
      </div>
      <button class="btn btn-sm" type="button" :disabled="!sorted.length" @click="exportCsv">
        <AppIcon name="upload" :size="14" />Export CSV
      </button>
    </div>
  </div>

  <div class="stat-row">
    <StatTile label="Revenue" :value="formatIDR(totalRevenue)" icon="cart" />
    <StatTile label="Profit" :value="formatIDR(totalProfit)" icon="chart" />
    <StatTile label="Transactions" :value="String(txCount)" icon="file-text" />
    <StatTile label="Avg. margin" :value="avgMarginPct.toFixed(1) + '%'" icon="grid" />
  </div>

  <div class="panel">
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th
              class="sortable"
              :class="{ 'is-sorted': table.sort.value.key === 'date' }"
              @click="table.toggleSort('date')"
            >
              Date
              <span class="sort-arrow">{{
                table.sort.value.key === 'date' ? (table.sort.value.dir === 'asc' ? '▲' : '▼') : '↕'
              }}</span>
            </th>
            <th>Items</th>
            <th
              class="num sortable"
              :class="{ 'is-sorted': table.sort.value.key === 'subtotal' }"
              @click="table.toggleSort('subtotal')"
            >
              Subtotal
              <span class="sort-arrow">{{
                table.sort.value.key === 'subtotal' ? (table.sort.value.dir === 'asc' ? '▲' : '▼') : '↕'
              }}</span>
            </th>
            <th
              class="num sortable"
              :class="{ 'is-sorted': table.sort.value.key === 'discount' }"
              @click="table.toggleSort('discount')"
            >
              Discount
              <span class="sort-arrow">{{
                table.sort.value.key === 'discount' ? (table.sort.value.dir === 'asc' ? '▲' : '▼') : '↕'
              }}</span>
            </th>
            <th
              class="num sortable"
              :class="{ 'is-sorted': table.sort.value.key === 'shipping' }"
              @click="table.toggleSort('shipping')"
            >
              Shipping
              <span class="sort-arrow">{{
                table.sort.value.key === 'shipping' ? (table.sort.value.dir === 'asc' ? '▲' : '▼') : '↕'
              }}</span>
            </th>
            <th
              class="num sortable"
              :class="{ 'is-sorted': table.sort.value.key === 'total' }"
              @click="table.toggleSort('total')"
            >
              Total
              <span class="sort-arrow">{{
                table.sort.value.key === 'total' ? (table.sort.value.dir === 'asc' ? '▲' : '▼') : '↕'
              }}</span>
            </th>
            <th
              class="num sortable"
              :class="{ 'is-sorted': table.sort.value.key === 'profit' }"
              @click="table.toggleSort('profit')"
            >
              Profit
              <span class="sort-arrow">{{
                table.sort.value.key === 'profit' ? (table.sort.value.dir === 'asc' ? '▲' : '▼') : '↕'
              }}</span>
            </th>
            <th
              class="num sortable"
              :class="{ 'is-sorted': table.sort.value.key === 'margin' }"
              @click="table.toggleSort('margin')"
            >
              Margin
              <span class="sort-arrow">{{
                table.sort.value.key === 'margin' ? (table.sort.value.dir === 'asc' ? '▲' : '▼') : '↕'
              }}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in table.pageRows.value" :key="t.id">
            <td class="mono" style="color: var(--slate); white-space: nowrap">{{ formatSaleDate(t.timestamp) }}</td>
            <td class="items-cell">{{ lineSummary(t) }}</td>
            <td class="num mono">{{ formatIDR(t.subtotal) }}</td>
            <td class="num mono">{{ t.discount ? '−' + formatIDR(t.discount) : '—' }}</td>
            <td class="num mono">{{ t.shipping ? formatIDR(t.shipping) : '—' }}</td>
            <td class="num mono">{{ formatIDR(t.total) }}</td>
            <td class="num mono" :class="t.profit < 0 ? 'profit-neg' : 'profit-pos'">{{ formatIDR(t.profit) }}</td>
            <td class="num mono">{{ txMarginPct(t).toFixed(1) }}%</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="!table.total.value" class="empty-note">No sales recorded in this period.</p>
    <TablePagination
      v-else
      :page="table.page.value"
      :total-pages="table.totalPages.value"
      :total="table.total.value"
      :range-start="table.rangeStart.value"
      :range-end="table.rangeEnd.value"
      :page-size="table.pageSize.value"
      @update:page="table.goToPage"
      @update:page-size="table.setPageSize"
    />
  </div>
</template>

<style scoped>
.head-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.items-cell {
  max-width: 320px;
  color: var(--slate);
  font-size: 12.5px;
}
.profit-pos {
  color: var(--status-good);
}
.profit-neg {
  color: var(--status-critical);
}
.empty-note {
  color: var(--slate);
  font-size: 12.5px;
  padding: 16px 18px;
}
</style>
