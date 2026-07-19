<script setup lang="ts">
import StatTile from '@/components/ui/StatTile.vue'
import BarRow from '@/components/ui/BarRow.vue'
import LineAreaChart from '@/components/ui/LineAreaChart.vue'
import {
  days7,
  revenue7d,
  profit7d,
  recentActivity,
  bestSellers,
  sealedProducts,
  formatIDR,
} from '@/mock/tcg-data'
import { computed, ref } from 'vue'

const range = ref<'today' | '7d' | '30d'>('today')
const maxBest = Math.max(...bestSellers.map((b) => b.value))

interface LowStockRow {
  id: string
  name: string
  qty: number
  threshold: number
}
const lowStock = computed<LowStockRow[]>(() => [
  ...sealedProducts.filter((p) => p.qty <= p.threshold),
  { id: 'agg-charizard', name: 'Charizard ex (all conditions)', qty: 2, threshold: 3 },
])
</script>

<template>
  <div class="view-head">
    <div>
      <h1 class="view-title">Good afternoon, Nadia</h1>
      <p class="view-desc">Here's how the store is doing today, 19 Jul 2026.</p>
    </div>
    <div class="seg">
      <button :class="{ 'is-active': range === 'today' }" @click="range = 'today'">Today</button>
      <button :class="{ 'is-active': range === '7d' }" @click="range = '7d'">7d</button>
      <button :class="{ 'is-active': range === '30d' }" @click="range = '30d'">30d</button>
    </div>
  </div>

  <div class="stat-row">
    <StatTile label="Total stock value" value="Rp 284,6jt" icon="box" delta="3.1% vs last week" delta-direction="up" />
    <StatTile label="Sales today" value="Rp 4,82jt" icon="cart" delta="18 transactions" delta-direction="up" />
    <StatTile label="Profit today" value="Rp 1,64jt" icon="chart" delta="34.0% margin" delta-direction="up" />
    <StatTile
      label="Low stock alerts"
      value="4 items"
      icon="alert"
      delta="Needs restock"
      delta-direction="down"
      critical
    />
  </div>

  <div class="dash-chart-row">
    <div class="panel">
      <div class="panel-head">
        <h3>Revenue &amp; profit — last 7 days</h3>
        <div class="legend">
          <span><span class="legend-swatch" style="background: #7c9ce0"></span>Revenue</span>
          <span><span class="legend-swatch" style="background: #6fcf97"></span>Profit</span>
        </div>
      </div>
      <div class="panel-body">
        <LineAreaChart
          :revenue="revenue7d"
          :profit="profit7d"
          :labels="days7"
          :formatter="formatIDR"
          background="#ffffff"
          line-color="#7c9ce0"
          profit-color="#6fcf97"
          fill-from="rgba(124, 156, 224, 0.28)"
          fill-to="rgba(124, 156, 224, 0.02)"
          grid-color="#eef1f5"
          label-color="#94a3b8"
        />
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>Recent activity</h3></div>
      <div class="panel-body">
        <div class="activity-list">
          <div v-for="a in recentActivity" :key="a.id" class="activity-item">
            <div class="activity-dot" :style="{ background: `var(${a.colorVar})` }"></div>
            <div class="activity-text" v-html="a.text"></div>
            <div class="activity-time mono">{{ a.when }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="grid-2" style="margin-top: 16px">
    <div class="panel">
      <div class="panel-head"><h3>Best sellers this month</h3></div>
      <div class="panel-body">
        <BarRow
          v-for="b in bestSellers"
          :key="b.label"
          :label="b.label"
          :value="b.value"
          :max="maxBest"
          :display="formatIDR(b.value)"
        />
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Low stock</h3></div>
      <div class="panel-body">
        <div v-for="p in lowStock" :key="p.id" class="lowstock-row">
          <div>
            <div class="lowstock-name">{{ p.name }}</div>
            <div class="lowstock-meta">{{ p.qty }} on hand · threshold {{ p.threshold }}</div>
          </div>
          <div class="lowstock-bar is-critical">
            <div :style="{ width: Math.min(100, Math.round((p.qty / (p.threshold * 2)) * 100)) + '%' }"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dash-chart-row {
  display: grid;
  grid-template-columns: 2.4fr 1fr;
  gap: 16px;
  align-items: start;
}
@media (max-width: 980px) {
  .dash-chart-row {
    grid-template-columns: 1fr;
  }
}

.activity-list {
  display: flex;
  flex-direction: column;
}
.activity-item {
  display: flex;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
  font-size: 12.5px;
  align-items: flex-start;
}
.activity-item:last-child {
  border-bottom: none;
}
.activity-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  margin-top: 5px;
  flex-shrink: 0;
}
.activity-text {
  min-width: 0;
}
.activity-text :deep(b) {
  font-weight: 600;
}
.activity-time {
  color: var(--slate-soft);
  font-size: 11px;
  margin-left: auto;
  white-space: nowrap;
  flex-shrink: 0;
}

.lowstock-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 0;
  border-bottom: 1px solid var(--border);
}
.lowstock-row:last-child {
  border-bottom: none;
}
.lowstock-name {
  font-size: 12.5px;
  font-weight: 600;
}
.lowstock-meta {
  font-size: 11px;
  color: var(--slate);
}
.lowstock-bar {
  flex-shrink: 0;
  width: 90px;
  height: 7px;
  border-radius: 999px;
  background: var(--surface-2);
  overflow: hidden;
  margin-left: auto;
}
.lowstock-bar > div {
  height: 100%;
  background: var(--status-warn);
}
.lowstock-bar.is-critical > div {
  background: var(--status-critical);
}
</style>
