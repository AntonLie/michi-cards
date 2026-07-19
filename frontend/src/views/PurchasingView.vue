<script setup lang="ts">
import { formatIDR } from '@/mock/tcg-data'

const lines = [
  { item: '151 Elite Trainer Box', qty: 6, unitCost: 610000 },
  { item: 'Scarlet & Violet Booster Box', qty: 3, unitCost: 1180000 },
  { item: 'Paldea Evolved Booster Pack', qty: 40, unitCost: 48000 },
]
const totalItems = lines.reduce((s, l) => s + l.qty, 0)
const totalCost = lines.reduce((s, l) => s + l.qty * l.unitCost, 0)
</script>

<template>
  <div class="view-head">
    <div>
      <h1 class="view-title">Purchasing</h1>
      <p class="view-desc">
        Distributor restocks and customer buybacks. Full flow spec is FSD-0004 (planned) — shown here as a
        representative screen.
      </p>
    </div>
  </div>

  <div class="seg" style="margin-bottom: 16px">
    <button class="is-active">Distributor purchase</button>
    <button>Customer buyback</button>
  </div>

  <div class="grid-2">
    <div class="panel">
      <div class="panel-head"><h3>Line items</h3></div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th class="num">Qty</th>
              <th class="num">Unit cost</th>
              <th class="num">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="l in lines" :key="l.item">
              <td>{{ l.item }}</td>
              <td class="num mono">{{ l.qty }}</td>
              <td class="num mono">{{ formatIDR(l.unitCost) }}</td>
              <td class="num mono">{{ formatIDR(l.qty * l.unitCost) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="panel-body" style="border-top: 1px solid var(--border)">
        <button class="btn btn-sm">+ Add line item</button>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Summary</h3></div>
      <div class="panel-body">
        <div class="total-row"><span>Items</span><span class="mono">{{ totalItems }}</span></div>
        <div class="total-row"><span>Vendor</span><span>PT Kartu Nusantara</span></div>
        <div class="total-row grand"><span>Total cost</span><span class="mono">{{ formatIDR(totalCost) }}</span></div>
        <button class="btn btn-primary" style="width: 100%; justify-content: center; margin-top: 12px">
          Complete purchase
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.total-row {
  display: flex;
  justify-content: space-between;
  padding: 9px 0;
  font-size: 13px;
}
.total-row.grand {
  font-weight: 700;
  font-size: 15px;
  border-top: 1px solid var(--border-strong);
  margin-top: 4px;
  padding-top: 12px;
}
</style>
