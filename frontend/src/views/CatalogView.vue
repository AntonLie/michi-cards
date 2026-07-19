<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '@/components/icons/AppIcon.vue'
import AddCatalogDrawer from '@/components/catalog/AddCatalogDrawer.vue'
import CatalogItemDrawer, { type CatalogTarget } from '@/components/catalog/CatalogItemDrawer.vue'
import { cardPrintings, sealedProducts, rarities, inStockCount, formatIDR } from '@/mock/tcg-data'

const type = ref<'cards' | 'sealed'>('cards')
const showAddDrawer = ref(false)
const activeTarget = ref<CatalogTarget | null>(null)
</script>

<template>
  <div class="view-head">
    <div>
      <h1 class="view-title">Catalog &amp; Inventory</h1>
      <p class="view-desc">
        Master data and stock levels in one place — FSD-0002 / FSD-0003. Click a card or product to view or edit it.
      </p>
    </div>
    <button type="button" class="btn btn-primary" @click="showAddDrawer = true">
      <AppIcon name="grid" :size="15" />Add to catalog
    </button>
  </div>

  <div class="filter-row">
    <div class="seg">
      <button :class="{ 'is-active': type === 'cards' }" @click="type = 'cards'">Single cards</button>
      <button :class="{ 'is-active': type === 'sealed' }" @click="type = 'sealed'">Sealed products</button>
    </div>
    <select class="select">
      <option>All games</option>
      <option selected>Pokémon TCG</option>
      <option>Magic: The Gathering</option>
      <option>Yu-Gi-Oh!</option>
    </select>
    <select class="select">
      <option selected>All sets</option>
      <option>151</option>
      <option>Obsidian Flames</option>
      <option>Paldea Evolved</option>
      <option>Scarlet &amp; Violet</option>
    </select>
    <select class="select">
      <option selected>Any rarity</option>
      <option v-for="r in rarities" :key="r.id" :value="r.id">{{ r.name }}</option>
    </select>
  </div>

  <div class="card-grid">
    <template v-if="type === 'cards'">
      <button
        v-for="c in cardPrintings"
        :key="c.id"
        type="button"
        class="tcg-card"
        @click="activeTarget = { kind: 'card', id: c.id }"
      >
        <div
          class="tcg-card-art"
          :style="{ background: `linear-gradient(155deg, ${c.artA}, ${c.artB})` }"
        >
          <span class="tcg-card-mono">{{ c.set }}</span>
        </div>
        <div class="tcg-card-body">
          <div class="tcg-card-name">{{ c.name }}</div>
          <div class="tcg-card-set">{{ c.set }} · {{ c.rarity }}</div>
          <div class="tcg-card-foot">
            <span class="tcg-card-stock mono">{{ inStockCount(c) }} in stock</span>
            <span class="tcg-card-price">{{ formatIDR(c.price) }}</span>
          </div>
        </div>
      </button>
    </template>
    <template v-else>
      <button
        v-for="p in sealedProducts"
        :key="p.id"
        type="button"
        class="tcg-card"
        @click="activeTarget = { kind: 'sealed', id: p.id }"
      >
        <div class="tcg-card-art" style="background: linear-gradient(155deg, #3a3f52, #1c1f2c)">
          <AppIcon name="box" :size="34" style="color: rgba(255, 255, 255, 0.85)" />
        </div>
        <div class="tcg-card-body">
          <div class="tcg-card-name">{{ p.name }}</div>
          <div class="tcg-card-set">{{ p.type }}</div>
          <div class="tcg-card-foot">
            <span class="tcg-card-stock mono">{{ p.qty }} on hand</span>
            <span class="tcg-card-price">{{ formatIDR(p.price) }}</span>
          </div>
        </div>
      </button>
    </template>
  </div>

  <AddCatalogDrawer v-model="showAddDrawer" />
  <CatalogItemDrawer :target="activeTarget" @close="activeTarget = null" />
</template>
