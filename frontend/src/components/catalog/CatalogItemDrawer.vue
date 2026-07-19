<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import AppIcon from '@/components/icons/AppIcon.vue'
import ConditionChip from '@/components/ui/ConditionChip.vue'
import StatusPill from '@/components/ui/StatusPill.vue'
import { useCurrencyInput } from '@/composables/useCurrencyInput'
import {
  cardPrintings,
  sealedProducts,
  cardUnits,
  rarities,
  productTypes,
  cardKey,
  formatIDR,
  type CardUnit,
  type Condition,
} from '@/mock/tcg-data'

export interface CatalogTarget {
  kind: 'card' | 'sealed'
  id: string
}

const props = defineProps<{ target: CatalogTarget | null }>()
const emit = defineEmits<{ close: [] }>()

function close() {
  emit('close')
}

const printing = computed(() =>
  props.target?.kind === 'card' ? cardPrintings.find((c) => c.id === props.target?.id) : undefined,
)
const sealed = computed(() =>
  props.target?.kind === 'sealed' ? sealedProducts.find((p) => p.id === props.target?.id) : undefined,
)
const units = computed(() => (printing.value ? cardUnits.filter((u) => u.card === cardKey(printing.value!)) : []))
const inStock = computed(() => units.value.filter((u) => u.status === 'instock').length)

const conditions: { value: Condition; label: string }[] = [
  { value: 'nm', label: 'Near Mint' },
  { value: 'lp', label: 'Lightly Played' },
  { value: 'mp', label: 'Moderately Played' },
  { value: 'hp', label: 'Heavily Played' },
  { value: 'dmg', label: 'Damaged' },
]

const editing = ref(false)
const editingUnitId = ref<string | null>(null)
watch(
  () => props.target,
  () => {
    editing.value = false
    editingUnitId.value = null
  },
)

function stockPct(qty: number, threshold: number) {
  return Math.min(100, Math.round((qty / (threshold * 2)) * 100))
}

// Printing-level edit drafts
const draftRarityId = ref('')
const { value: draftCostPriceNum, display: draftCostPriceDisplay } = useCurrencyInput(0)
const { value: draftPriceNum, display: draftPriceDisplay } = useCurrencyInput(0)
const draftHolo = ref(false)
const draftMarginRp = computed(() => draftPriceNum.value - draftCostPriceNum.value)
const draftMarginPct = computed(() =>
  draftPriceNum.value > 0 ? (draftMarginRp.value / draftPriceNum.value) * 100 : 0,
)

// Sealed product edit drafts
const draftType = ref('')
const draftQty = ref('1')
const draftThreshold = ref('1')
const { value: draftSealedCostPriceNum, display: draftSealedCostPriceDisplay } = useCurrencyInput(0)
const { value: draftSealedPriceNum, display: draftSealedPriceDisplay } = useCurrencyInput(0)
const draftSealedMarginRp = computed(() => draftSealedPriceNum.value - draftSealedCostPriceNum.value)
const draftSealedMarginPct = computed(() =>
  draftSealedPriceNum.value > 0 ? (draftSealedMarginRp.value / draftSealedPriceNum.value) * 100 : 0,
)

function startEdit() {
  if (printing.value) {
    draftRarityId.value = rarities.find((r) => r.name === printing.value?.rarity)?.id ?? (rarities[0]?.id ?? '')
    draftCostPriceNum.value = printing.value.costPrice
    draftPriceNum.value = printing.value.price
    draftHolo.value = printing.value.holo
  } else if (sealed.value) {
    draftType.value = sealed.value.type
    draftQty.value = String(sealed.value.qty)
    draftThreshold.value = String(sealed.value.threshold)
    draftSealedCostPriceNum.value = sealed.value.costPrice
    draftSealedPriceNum.value = sealed.value.price
  }
  editing.value = true
}
function saveChanges() {
  if (printing.value) {
    const rarityName = rarities.find((r) => r.id === draftRarityId.value)?.name ?? printing.value.rarity
    printing.value.rarity = rarityName
    printing.value.costPrice = draftCostPriceNum.value
    printing.value.price = draftPriceNum.value
    printing.value.holo = draftHolo.value
  } else if (sealed.value) {
    sealed.value.type = draftType.value
    sealed.value.qty = Number(draftQty.value) || 0
    sealed.value.threshold = Number(draftThreshold.value) || 0
    sealed.value.costPrice = draftSealedCostPriceNum.value
    sealed.value.price = draftSealedPriceNum.value
  }
  editing.value = false
}

// Per-unit inline edit
const unitDraftCondition = ref<Condition>('nm')
const { value: unitDraftCostNum, display: unitDraftCostDisplay } = useCurrencyInput(0)
const unitDraftStatus = ref<'instock' | 'sold'>('instock')

function startEditUnit(u: CardUnit) {
  editingUnitId.value = u.id
  unitDraftCondition.value = u.condition
  unitDraftCostNum.value = u.cost
  unitDraftStatus.value = u.status
}
function saveUnit(u: CardUnit) {
  u.condition = unitDraftCondition.value
  u.cost = unitDraftCostNum.value
  u.status = unitDraftStatus.value
  editingUnitId.value = null
}
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-scrim">
      <div v-if="target" class="drawer-scrim" @click="close"></div>
    </Transition>
    <Transition name="drawer-panel">
      <aside v-if="target" class="drawer-panel" role="dialog" aria-label="Catalog item detail">
        <div class="drawer-head">
          <div>
            <h2>{{ printing ? 'Card printing' : 'Sealed product' }}</h2>
            <p>{{ editing ? 'Editing details' : 'View details' }}</p>
          </div>
          <button class="btn btn-ghost btn-sm" type="button" @click="close">
            <AppIcon name="x" :size="15" />
          </button>
        </div>

        <div class="drawer-body">
          <template v-if="printing">
            <div class="dv-name">{{ printing.name }}</div>
            <div class="dv-sub">{{ printing.set }}</div>

            <template v-if="!editing">
              <div class="dv-rows">
                <div class="dv-row"><span>Rarity</span><span>{{ printing.rarity }}</span></div>
                <div class="dv-row"><span>Cost price</span><span class="mono">{{ formatIDR(printing.costPrice) }}</span></div>
                <div class="dv-row"><span>Selling price</span><span class="mono">{{ formatIDR(printing.price) }}</span></div>
                <div class="dv-row"><span>Holo / foil</span><span>{{ printing.holo ? 'Yes' : 'No' }}</span></div>
                <div class="dv-row"><span>In stock</span><span class="mono">{{ inStock }} unit(s)</span></div>
              </div>
              <button class="btn btn-sm edit-printing-btn" type="button" @click="startEdit">
                <AppIcon name="sliders" :size="13" />Edit printing
              </button>
            </template>

            <template v-else>
              <div class="field">
                <label>Rarity</label>
                <select v-model="draftRarityId" class="select" style="width: 100%">
                  <option v-for="r in rarities" :key="r.id" :value="r.id">{{ r.name }}</option>
                </select>
              </div>
              <div class="two-col">
                <div class="field">
                  <label>Cost price (Rp)</label>
                  <input v-model="draftCostPriceDisplay" class="text-input mono" inputmode="numeric" />
                </div>
                <div class="field">
                  <label>Selling price (Rp)</label>
                  <input v-model="draftPriceDisplay" class="text-input mono" inputmode="numeric" />
                </div>
              </div>
              <div class="margin-box" :class="{ 'is-negative': draftMarginRp < 0 }">
                <div class="margin-row">
                  <span>Projected margin</span>
                  <span class="mono margin-amount">{{ formatIDR(draftMarginRp) }}</span>
                </div>
                <div class="margin-row">
                  <span>Margin %</span>
                  <span class="mono margin-amount">{{ draftMarginPct.toFixed(1) }}%</span>
                </div>
              </div>
              <label class="check-field">
                <input v-model="draftHolo" type="checkbox" />
                Holo / foil printing
              </label>
              <div class="drawer-actions edit-printing-actions">
                <button class="btn" type="button" style="flex: 1; justify-content: center" @click="editing = false">
                  Cancel
                </button>
                <button
                  class="btn btn-primary"
                  type="button"
                  style="flex: 1; justify-content: center"
                  @click="saveChanges"
                >
                  <AppIcon name="check" :size="14" />Save
                </button>
              </div>
            </template>

            <template v-if="!editing">
              <div class="units-head">
                <h3>Units in stock ({{ units.length }})</h3>
                <RouterLink to="/intake" class="btn btn-sm btn-ghost">
                  <AppIcon name="camera" :size="13" />Add unit
                </RouterLink>
              </div>

              <p v-if="!units.length" class="empty-note">No physical units recorded yet.</p>

              <div v-for="u in units" :key="u.id" class="unit-row">
                <template v-if="editingUnitId !== u.id">
                  <ConditionChip :condition="u.condition" />
                  <span class="mono unit-cost">{{ formatIDR(u.cost) }}</span>
                  <StatusPill
                    :status="u.status === 'instock' ? 'instock' : 'sold'"
                    :label="u.status === 'instock' ? 'In stock' : 'Sold'"
                  />
                  <span class="mono unit-date">{{ u.date }}</span>
                  <button class="icon-edit-btn" type="button" title="Edit unit" @click="startEditUnit(u)">
                    <AppIcon name="sliders" :size="12" />
                  </button>
                </template>
                <template v-else>
                  <select v-model="unitDraftCondition" class="select unit-edit-select">
                    <option v-for="c in conditions" :key="c.value" :value="c.value">{{ c.label }}</option>
                  </select>
                  <input v-model="unitDraftCostDisplay" class="text-input mono unit-edit-cost" inputmode="numeric" />
                  <select v-model="unitDraftStatus" class="select unit-edit-select">
                    <option value="instock">In stock</option>
                    <option value="sold">Sold</option>
                  </select>
                  <button class="icon-edit-btn" type="button" title="Save" @click="saveUnit(u)">
                    <AppIcon name="check" :size="12" />
                  </button>
                  <button class="icon-edit-btn" type="button" title="Cancel" @click="editingUnitId = null">
                    <AppIcon name="x" :size="12" />
                  </button>
                </template>
              </div>
            </template>
          </template>

          <template v-else-if="sealed">
            <div class="dv-name">{{ sealed.name }}</div>
            <div class="dv-sub">{{ sealed.type }}</div>

            <template v-if="!editing">
              <div class="dv-rows">
                <div class="dv-row"><span>Qty on hand</span><span class="mono">{{ sealed.qty }}</span></div>
                <div class="dv-row"><span>Low-stock threshold</span><span class="mono">{{ sealed.threshold }}</span></div>
                <div class="dv-row"><span>Cost price</span><span class="mono">{{ formatIDR(sealed.costPrice) }}</span></div>
                <div class="dv-row"><span>Selling price</span><span class="mono">{{ formatIDR(sealed.price) }}</span></div>
                <div class="dv-row"><span>Last restocked</span><span class="mono">{{ sealed.lastRestocked }}</span></div>
              </div>
              <div class="lowstock-bar" :class="{ 'is-critical': sealed.qty <= sealed.threshold }">
                <div :style="{ width: stockPct(sealed.qty, sealed.threshold) + '%' }"></div>
              </div>
            </template>

            <template v-else>
              <div class="field">
                <label>Product type</label>
                <select v-model="draftType" class="select" style="width: 100%">
                  <option v-for="t in productTypes" :key="t.id" :value="t.name">{{ t.name }}</option>
                </select>
              </div>
              <div class="two-col">
                <div class="field">
                  <label>Qty on hand</label>
                  <input v-model="draftQty" class="text-input mono" inputmode="numeric" />
                </div>
                <div class="field">
                  <label>Threshold</label>
                  <input v-model="draftThreshold" class="text-input mono" inputmode="numeric" />
                </div>
              </div>
              <div class="two-col">
                <div class="field">
                  <label>Cost price (Rp)</label>
                  <input v-model="draftSealedCostPriceDisplay" class="text-input mono" inputmode="numeric" />
                </div>
                <div class="field">
                  <label>Selling price (Rp)</label>
                  <input v-model="draftSealedPriceDisplay" class="text-input mono" inputmode="numeric" />
                </div>
              </div>
              <div class="margin-box" :class="{ 'is-negative': draftSealedMarginRp < 0 }">
                <div class="margin-row">
                  <span>Projected margin</span>
                  <span class="mono margin-amount">{{ formatIDR(draftSealedMarginRp) }}</span>
                </div>
                <div class="margin-row">
                  <span>Margin %</span>
                  <span class="mono margin-amount">{{ draftSealedMarginPct.toFixed(1) }}%</span>
                </div>
              </div>
            </template>
          </template>
        </div>

        <div v-if="sealed" class="drawer-foot">
          <template v-if="!editing">
            <button class="btn btn-primary" style="width: 100%; justify-content: center" type="button" @click="startEdit">
              <AppIcon name="check" :size="15" />Edit
            </button>
          </template>
          <template v-else>
            <div class="drawer-actions">
              <button class="btn" type="button" style="flex: 1; justify-content: center" @click="editing = false">
                Cancel
              </button>
              <button
                class="btn btn-primary"
                type="button"
                style="flex: 1; justify-content: center"
                @click="saveChanges"
              >
                <AppIcon name="check" :size="15" />Save
              </button>
            </div>
          </template>
        </div>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-scrim {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 60;
}
.drawer-panel {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(420px, 100vw);
  background: var(--surface);
  border-left: 1px solid var(--border);
  box-shadow: var(--shadow);
  z-index: 61;
  display: flex;
  flex-direction: column;
}
.drawer-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 20px 0;
}
.drawer-head h2 {
  font-size: 17px;
  margin: 0;
}
.drawer-head p {
  font-size: 12.5px;
  color: var(--slate);
  margin-top: 4px;
}
.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 4px 20px 20px;
}
.drawer-foot {
  padding: 16px 20px 20px;
  border-top: 1px solid var(--border);
}
.drawer-actions {
  display: flex;
  gap: 10px;
}
.check-field {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  margin-bottom: 16px;
  cursor: pointer;
  color: var(--slate);
}

.dv-name {
  font-size: 15.5px;
  font-weight: 600;
  margin-top: 10px;
}
.dv-sub {
  font-size: 12.5px;
  color: var(--slate);
  margin-top: 2px;
}
.dv-rows {
  margin-top: 16px;
  margin-bottom: 14px;
}
.dv-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--border);
  font-size: 12.5px;
}
.dv-row:last-child {
  border-bottom: none;
}
.dv-row > span:first-child {
  color: var(--slate);
}

.edit-printing-btn {
  width: 100%;
  justify-content: center;
  margin-bottom: 22px;
}
.edit-printing-actions {
  margin-bottom: 22px;
}

.margin-box {
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 11px 14px;
  margin-bottom: 14px;
  background: var(--surface-2);
}
.margin-row {
  display: flex;
  justify-content: space-between;
  font-size: 12.5px;
  padding: 3px 0;
}
.margin-amount {
  font-weight: 700;
  color: var(--status-good);
}
.margin-box.is-negative .margin-amount {
  color: var(--status-critical);
}

.units-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.units-head h3 {
  font-size: 13px;
  margin: 0;
}
.empty-note {
  color: var(--slate);
  font-size: 12.5px;
  padding: 4px 0 6px;
}
.unit-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border);
  flex-wrap: wrap;
}
.unit-row:last-child {
  border-bottom: none;
}
.unit-cost {
  font-size: 12px;
  margin-left: auto;
}
.unit-date {
  font-size: 11px;
  color: var(--slate);
}
.icon-edit-btn {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 6px;
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--slate);
  cursor: pointer;
  flex-shrink: 0;
}
.icon-edit-btn:hover {
  background: var(--surface-2);
  color: var(--ink);
}
.unit-edit-select {
  font-size: 11.5px;
  padding: 5px 7px;
}
.unit-edit-cost {
  width: 88px;
  font-size: 11.5px;
  padding: 5px 7px;
}

.lowstock-bar {
  width: 100%;
  height: 7px;
  border-radius: 999px;
  background: var(--surface-2);
  overflow: hidden;
  margin-bottom: 4px;
}
.lowstock-bar > div {
  height: 100%;
  background: var(--status-warn);
}
.lowstock-bar.is-critical > div {
  background: var(--status-critical);
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.drawer-scrim-enter-active,
.drawer-scrim-leave-active {
  transition: opacity 0.18s ease;
}
.drawer-scrim-enter-from,
.drawer-scrim-leave-to {
  opacity: 0;
}
.drawer-panel-enter-active,
.drawer-panel-leave-active {
  transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.drawer-panel-enter-from,
.drawer-panel-leave-to {
  transform: translateX(100%);
}

@media (max-width: 480px) {
  .drawer-panel {
    width: 100vw;
  }
}
</style>
