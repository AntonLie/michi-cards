<script setup lang="ts">
import { ref, watch } from 'vue'
import AppIcon from '@/components/icons/AppIcon.vue'
import { useCurrencyInput } from '@/composables/useCurrencyInput'
import { rarities, productTypes, cardPrintings, cardUnits, sealedProducts, pickArtColors, slugify, cardKey } from '@/mock/tcg-data'

const open = defineModel<boolean>({ required: true })

function close() {
  open.value = false
}

const kind = ref<'card' | 'sealed'>('card')
const name = ref('')
const setName = ref('')
const rarityId = ref(rarities[2]?.id ?? 'rare')
const holo = ref(false)
const stock = ref('1')
const { value: costPriceNum, display: costPriceDisplay } = useCurrencyInput(0)
const { value: priceNum, display: priceDisplay } = useCurrencyInput(0)
const sealedType = ref(productTypes[0]?.name ?? 'Booster Box')
const qty = ref('1')
const threshold = ref('2')

function resetForm() {
  kind.value = 'card'
  name.value = ''
  setName.value = ''
  holo.value = false
  stock.value = '1'
  costPriceNum.value = 0
  priceNum.value = 0
  sealedType.value = productTypes[0]?.name ?? 'Booster Box'
  qty.value = '1'
  threshold.value = '2'
}

const saving = ref(false)
const savedJustNow = ref(false)

function submit() {
  if (!name.value.trim() || !priceNum.value) return
  saving.value = true
  setTimeout(() => {
    const id = `${slugify(name.value)}-${Date.now().toString(36)}`

    if (kind.value === 'card') {
      const [artA, artB] = pickArtColors(name.value)
      const rarityName = rarities.find((r) => r.id === rarityId.value)?.name ?? 'Common'
      const printing = {
        id,
        name: name.value.trim(),
        set: setName.value.trim() || 'Unsorted',
        rarity: rarityName,
        artA,
        artB,
        holo: holo.value,
        costPrice: costPriceNum.value,
        price: priceNum.value,
      }
      cardPrintings.push(printing)
      // "Initial stock" creates real CardUnit records rather than a standalone
      // counter, so Catalog and Inventory stay backed by the same data.
      const initialStock = Number(stock.value) || 0
      for (let i = 0; i < initialStock; i++) {
        cardUnits.push({
          id: `${id}-u${i + 1}`,
          card: cardKey(printing),
          set: rarityName,
          condition: 'nm',
          cost: costPriceNum.value,
          status: 'instock',
          date: 'Just now',
          hasPhoto: false,
        })
      }
    } else {
      sealedProducts.push({
        id,
        name: name.value.trim(),
        type: sealedType.value,
        qty: Number(qty.value) || 0,
        threshold: Number(threshold.value) || 0,
        costPrice: costPriceNum.value,
        price: priceNum.value,
        lastRestocked: 'Just now',
      })
    }

    saving.value = false
    savedJustNow.value = true
    setTimeout(() => {
      savedJustNow.value = false
      resetForm()
      close()
    }, 700)
  }, 400)
}

watch(open, (isOpen) => {
  if (!isOpen) return
  saving.value = false
  savedJustNow.value = false
})
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-scrim">
      <div v-if="open" class="drawer-scrim" @click="close"></div>
    </Transition>
    <Transition name="drawer-panel">
      <aside v-if="open" class="drawer-panel" role="dialog" aria-label="Add to catalog">
        <div class="drawer-head">
          <div>
            <h2>Add to catalog</h2>
            <p>New card printing or sealed product — FSD-0002.</p>
          </div>
          <button class="btn btn-ghost btn-sm" type="button" @click="close">
            <AppIcon name="x" :size="15" />
          </button>
        </div>

        <div class="seg" style="margin: 0 20px 16px">
          <button type="button" :class="{ 'is-active': kind === 'card' }" @click="kind = 'card'">
            Single card
          </button>
          <button type="button" :class="{ 'is-active': kind === 'sealed' }" @click="kind = 'sealed'">
            Sealed product
          </button>
        </div>

        <div class="drawer-body">
          <div class="field">
            <label>Name</label>
            <input
              v-model="name"
              class="text-input"
              :placeholder="kind === 'card' ? 'e.g. Charizard ex' : 'e.g. 151 Elite Trainer Box'"
            />
          </div>

          <template v-if="kind === 'card'">
            <div class="field">
              <label>Set / printing</label>
              <input v-model="setName" class="text-input" placeholder="e.g. Obsidian Flames #125" />
            </div>
            <div class="field">
              <label>Rarity</label>
              <select v-model="rarityId" class="select" style="width: 100%">
                <option v-for="r in rarities" :key="r.id" :value="r.id">{{ r.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Initial stock</label>
              <input v-model="stock" class="text-input mono" inputmode="numeric" />
            </div>
            <div class="two-col">
              <div class="field">
                <label>Cost price (Rp)</label>
                <input v-model="costPriceDisplay" class="text-input mono" inputmode="numeric" placeholder="720.000" />
              </div>
              <div class="field">
                <label>Selling price (Rp)</label>
                <input v-model="priceDisplay" class="text-input mono" inputmode="numeric" placeholder="850.000" />
              </div>
            </div>
            <label class="check-field">
              <input v-model="holo" type="checkbox" />
              Holo / foil printing
            </label>
          </template>

          <template v-else>
            <div class="field">
              <label>Product type</label>
              <select v-model="sealedType" class="select" style="width: 100%">
                <option v-for="t in productTypes" :key="t.id" :value="t.name">{{ t.name }}</option>
              </select>
            </div>
            <div class="two-col">
              <div class="field">
                <label>Cost price (Rp)</label>
                <input v-model="costPriceDisplay" class="text-input mono" inputmode="numeric" placeholder="680.000" />
              </div>
              <div class="field">
                <label>Selling price (Rp)</label>
                <input v-model="priceDisplay" class="text-input mono" inputmode="numeric" placeholder="899.000" />
              </div>
            </div>
            <div class="field">
              <label>Qty on hand</label>
              <input v-model="qty" class="text-input mono" inputmode="numeric" />
            </div>
            <div class="field">
              <label>Low-stock threshold</label>
              <input v-model="threshold" class="text-input mono" inputmode="numeric" />
            </div>
          </template>
        </div>

        <div class="drawer-foot">
          <button
            class="btn btn-primary"
            style="width: 100%; justify-content: center"
            type="button"
            :disabled="saving || !name.trim() || !priceNum"
            @click="submit"
          >
            <AppIcon name="check" :size="15" />
            {{ savedJustNow ? 'Added to catalog' : saving ? 'Saving…' : 'Save to catalog' }}
          </button>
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
  padding: 0 20px;
}
.drawer-foot {
  padding: 16px 20px 20px;
  border-top: 1px solid var(--border);
}
.check-field {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  margin-bottom: 4px;
  cursor: pointer;
  color: var(--slate);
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
