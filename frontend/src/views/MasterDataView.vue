<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '@/components/icons/AppIcon.vue'
import TablePagination from '@/components/ui/TablePagination.vue'
import { useDataTable } from '@/composables/useDataTable'
import { rarities, productTypes, cardPrintings, sealedProducts, slugify, type Rarity } from '@/mock/tcg-data'

const tab = ref<'rarity' | 'product-type'>('rarity')

const tiers: Rarity['tier'][] = ['common', 'uncommon', 'rare', 'chase']
const newRarityName = ref('')
const newRarityTier = ref<Rarity['tier']>('rare')

function rarityUsage(name: string) {
  return cardPrintings.filter((c) => c.rarity === name).length
}
function addRarity() {
  const name = newRarityName.value.trim()
  if (!name) return
  if (rarities.some((r) => r.name.toLowerCase() === name.toLowerCase())) return
  rarities.push({ id: slugify(name), name, tier: newRarityTier.value })
  newRarityName.value = ''
  newRarityTier.value = 'rare'
}
function removeRarity(id: string) {
  const idx = rarities.findIndex((r) => r.id === id)
  if (idx !== -1) rarities.splice(idx, 1)
}

const editingRarityId = ref<string | null>(null)
const editRarityName = ref('')
const editRarityTier = ref<Rarity['tier']>('rare')
function startEditRarity(r: Rarity) {
  editingRarityId.value = r.id
  editRarityName.value = r.name
  editRarityTier.value = r.tier
}
function saveRarityEdit(r: Rarity) {
  const name = editRarityName.value.trim()
  if (!name) return
  if (rarities.some((x) => x.id !== r.id && x.name.toLowerCase() === name.toLowerCase())) return
  // Cascade the rename so existing catalog entries stay pointed at a real rarity
  // instead of silently going stale (the same class of drift this app keeps hitting).
  if (name !== r.name) {
    for (const c of cardPrintings) {
      if (c.rarity === r.name) c.rarity = name
    }
  }
  r.name = name
  r.tier = editRarityTier.value
  editingRarityId.value = null
}

type RaritySortKey = 'name' | 'tier' | 'usage'
const rarityTable = useDataTable<Rarity, RaritySortKey>(
  () => rarities,
  (r, key) => {
    if (key === 'name') return r.name.toLowerCase()
    if (key === 'tier') return r.tier
    return rarityUsage(r.name)
  },
  { pageSize: 10 },
)

const newTypeName = ref('')
function typeUsage(name: string) {
  return sealedProducts.filter((p) => p.type === name).length
}
function addProductType() {
  const name = newTypeName.value.trim()
  if (!name) return
  if (productTypes.some((t) => t.name.toLowerCase() === name.toLowerCase())) return
  productTypes.push({ id: slugify(name), name })
  newTypeName.value = ''
}
function removeProductType(id: string) {
  const idx = productTypes.findIndex((t) => t.id === id)
  if (idx !== -1) productTypes.splice(idx, 1)
}

const editingTypeId = ref<string | null>(null)
const editTypeName = ref('')
function startEditType(t: { id: string; name: string }) {
  editingTypeId.value = t.id
  editTypeName.value = t.name
}
function saveTypeEdit(t: { id: string; name: string }) {
  const name = editTypeName.value.trim()
  if (!name) return
  if (productTypes.some((x) => x.id !== t.id && x.name.toLowerCase() === name.toLowerCase())) return
  if (name !== t.name) {
    for (const p of sealedProducts) {
      if (p.type === t.name) p.type = name
    }
  }
  t.name = name
  editingTypeId.value = null
}

type TypeSortKey = 'name' | 'usage'
const typeTable = useDataTable<{ id: string; name: string }, TypeSortKey>(
  () => productTypes,
  (t, key) => (key === 'name' ? t.name.toLowerCase() : typeUsage(t.name)),
  { pageSize: 10 },
)
</script>

<template>
  <div class="view-head">
    <div>
      <h1 class="view-title">Master data</h1>
      <p class="view-desc">
        Shared reference lists used across Catalog and Intake dropdowns — FSD-0002.
      </p>
    </div>
  </div>

  <div class="seg" style="margin-bottom: 16px">
    <button :class="{ 'is-active': tab === 'rarity' }" @click="tab = 'rarity'">Rarity</button>
    <button :class="{ 'is-active': tab === 'product-type' }" @click="tab = 'product-type'">Product type</button>
  </div>

  <div v-if="tab === 'rarity'" class="panel">
    <div class="panel-head"><h3>Rarity scale</h3></div>
    <div class="panel-body">
      <form class="add-row" @submit.prevent="addRarity">
        <input v-model="newRarityName" class="text-input" placeholder="e.g. Ultra Rare" />
        <select v-model="newRarityTier" class="select">
          <option v-for="t in tiers" :key="t" :value="t">{{ t }}</option>
        </select>
        <button class="btn btn-primary btn-sm" type="submit"><AppIcon name="check" :size="14" />Add</button>
      </form>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th
              class="sortable"
              :class="{ 'is-sorted': rarityTable.sort.value.key === 'name' }"
              @click="rarityTable.toggleSort('name')"
            >
              Name
              <span class="sort-arrow">{{
                rarityTable.sort.value.key === 'name' ? (rarityTable.sort.value.dir === 'asc' ? '▲' : '▼') : '↕'
              }}</span>
            </th>
            <th
              class="sortable"
              :class="{ 'is-sorted': rarityTable.sort.value.key === 'tier' }"
              @click="rarityTable.toggleSort('tier')"
            >
              Tier
              <span class="sort-arrow">{{
                rarityTable.sort.value.key === 'tier' ? (rarityTable.sort.value.dir === 'asc' ? '▲' : '▼') : '↕'
              }}</span>
            </th>
            <th
              class="num sortable"
              :class="{ 'is-sorted': rarityTable.sort.value.key === 'usage' }"
              @click="rarityTable.toggleSort('usage')"
            >
              In use
              <span class="sort-arrow">{{
                rarityTable.sort.value.key === 'usage' ? (rarityTable.sort.value.dir === 'asc' ? '▲' : '▼') : '↕'
              }}</span>
            </th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rarityTable.pageRows.value" :key="r.id">
            <template v-if="editingRarityId !== r.id">
              <td>{{ r.name }}</td>
              <td><span class="tier-badge" :class="`tier-${r.tier}`">{{ r.tier }}</span></td>
              <td class="num mono">{{ rarityUsage(r.name) }}</td>
              <td class="num row-actions">
                <button class="btn btn-sm btn-ghost" type="button" title="Edit" @click="startEditRarity(r)">
                  <AppIcon name="sliders" :size="13" />
                </button>
                <button
                  class="btn btn-sm btn-ghost"
                  type="button"
                  :disabled="rarityUsage(r.name) > 0"
                  :title="rarityUsage(r.name) > 0 ? `In use by ${rarityUsage(r.name)} card(s)` : 'Remove'"
                  @click="removeRarity(r.id)"
                >
                  <AppIcon name="x" :size="13" />
                </button>
              </td>
            </template>
            <template v-else>
              <td><input v-model="editRarityName" class="text-input edit-input" /></td>
              <td>
                <select v-model="editRarityTier" class="select edit-select">
                  <option v-for="t in tiers" :key="t" :value="t">{{ t }}</option>
                </select>
              </td>
              <td class="num mono">{{ rarityUsage(r.name) }}</td>
              <td class="num row-actions">
                <button class="btn btn-sm btn-primary" type="button" title="Save" @click="saveRarityEdit(r)">
                  <AppIcon name="check" :size="13" />
                </button>
                <button class="btn btn-sm btn-ghost" type="button" title="Cancel" @click="editingRarityId = null">
                  <AppIcon name="x" :size="13" />
                </button>
              </td>
            </template>
          </tr>
        </tbody>
      </table>
    </div>
    <TablePagination
      :page="rarityTable.page.value"
      :total-pages="rarityTable.totalPages.value"
      :total="rarityTable.total.value"
      :range-start="rarityTable.rangeStart.value"
      :range-end="rarityTable.rangeEnd.value"
      :page-size="rarityTable.pageSize.value"
      @update:page="rarityTable.goToPage"
      @update:page-size="rarityTable.setPageSize"
    />
  </div>

  <div v-else class="panel">
    <div class="panel-head"><h3>Sealed product types</h3></div>
    <div class="panel-body">
      <form class="add-row" @submit.prevent="addProductType">
        <input v-model="newTypeName" class="text-input" placeholder="e.g. Collector Chest" />
        <button class="btn btn-primary btn-sm" type="submit"><AppIcon name="check" :size="14" />Add</button>
      </form>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th
              class="sortable"
              :class="{ 'is-sorted': typeTable.sort.value.key === 'name' }"
              @click="typeTable.toggleSort('name')"
            >
              Name
              <span class="sort-arrow">{{
                typeTable.sort.value.key === 'name' ? (typeTable.sort.value.dir === 'asc' ? '▲' : '▼') : '↕'
              }}</span>
            </th>
            <th
              class="num sortable"
              :class="{ 'is-sorted': typeTable.sort.value.key === 'usage' }"
              @click="typeTable.toggleSort('usage')"
            >
              In use
              <span class="sort-arrow">{{
                typeTable.sort.value.key === 'usage' ? (typeTable.sort.value.dir === 'asc' ? '▲' : '▼') : '↕'
              }}</span>
            </th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in typeTable.pageRows.value" :key="t.id">
            <template v-if="editingTypeId !== t.id">
              <td>{{ t.name }}</td>
              <td class="num mono">{{ typeUsage(t.name) }}</td>
              <td class="num row-actions">
                <button class="btn btn-sm btn-ghost" type="button" title="Edit" @click="startEditType(t)">
                  <AppIcon name="sliders" :size="13" />
                </button>
                <button
                  class="btn btn-sm btn-ghost"
                  type="button"
                  :disabled="typeUsage(t.name) > 0"
                  :title="typeUsage(t.name) > 0 ? `In use by ${typeUsage(t.name)} product(s)` : 'Remove'"
                  @click="removeProductType(t.id)"
                >
                  <AppIcon name="x" :size="13" />
                </button>
              </td>
            </template>
            <template v-else>
              <td><input v-model="editTypeName" class="text-input edit-input" /></td>
              <td class="num mono">{{ typeUsage(t.name) }}</td>
              <td class="num row-actions">
                <button class="btn btn-sm btn-primary" type="button" title="Save" @click="saveTypeEdit(t)">
                  <AppIcon name="check" :size="13" />
                </button>
                <button class="btn btn-sm btn-ghost" type="button" title="Cancel" @click="editingTypeId = null">
                  <AppIcon name="x" :size="13" />
                </button>
              </td>
            </template>
          </tr>
        </tbody>
      </table>
    </div>
    <TablePagination
      :page="typeTable.page.value"
      :total-pages="typeTable.totalPages.value"
      :total="typeTable.total.value"
      :range-start="typeTable.rangeStart.value"
      :range-end="typeTable.rangeEnd.value"
      :page-size="typeTable.pageSize.value"
      @update:page="typeTable.goToPage"
      @update:page-size="typeTable.setPageSize"
    />
  </div>
</template>

<style scoped>
.add-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.add-row .text-input {
  flex: 1;
  min-width: 180px;
  width: auto;
}

.tier-badge {
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  text-transform: capitalize;
  background: var(--surface-2);
  color: var(--slate);
}
.tier-rare {
  background: var(--brass-tint);
  color: var(--brass-ink);
}
.tier-chase {
  background: var(--brass);
  color: #fff;
}

.row-actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}
.edit-input {
  width: auto;
  min-width: 140px;
  padding: 6px 9px;
  font-size: 12.5px;
}
.edit-select {
  padding: 6px 9px;
  font-size: 12.5px;
}
</style>
