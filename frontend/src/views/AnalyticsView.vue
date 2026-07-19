<script setup lang="ts">
import LineAreaChart from '@/components/ui/LineAreaChart.vue'
import BarRow from '@/components/ui/BarRow.vue'
import { series30d, bestSellers, marginByType, formatIDR } from '@/mock/tcg-data'

const maxBest = Math.max(...bestSellers.map((b) => b.value))
const maxMargin = 100
</script>

<template>
  <div class="view-head">
    <div>
      <h1 class="view-title">Profit &amp; business analytics</h1>
      <p class="view-desc">FSD-0006 (planned) — representative dashboard for BR-5 / PR-5.</p>
    </div>
    <div class="seg"><button>7d</button><button class="is-active">30d</button><button>Quarter</button></div>
  </div>

  <div class="panel" style="margin-bottom: 16px">
    <div class="panel-head">
      <h3>Revenue vs. profit — 30 days</h3>
      <div class="legend">
        <span><span class="legend-swatch" style="background: var(--brass)"></span>Revenue</span>
        <span><span class="legend-swatch" style="background: var(--slate-soft)"></span>Profit</span>
      </div>
    </div>
    <div class="panel-body">
      <LineAreaChart :revenue="series30d.revenue" :profit="series30d.profit" :formatter="formatIDR" />
    </div>
  </div>

  <div class="grid-2">
    <div class="panel">
      <div class="panel-head"><h3>Top products by revenue</h3></div>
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
      <div class="panel-head"><h3>Margin by product type</h3></div>
      <div class="panel-body">
        <BarRow
          v-for="m in marginByType"
          :key="m.label"
          :label="m.label"
          :value="m.value"
          :max="maxMargin"
          :display="m.value + '%'"
        />
      </div>
    </div>
  </div>
</template>
