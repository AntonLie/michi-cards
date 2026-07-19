<script setup lang="ts">
import { ref, computed } from 'vue'
import AppIcon from '@/components/icons/AppIcon.vue'
import { useCurrencyInput } from '@/composables/useCurrencyInput'
import {
  cardPrintings,
  sealedProducts,
  cardUnits,
  salesTransactions,
  inStockCount,
  cardKey,
  formatIDR,
} from '@/mock/tcg-data'

interface KioskItem {
  id: string
  name: string
  meta: string
  price: number
  costPrice: number
  kind: 'card' | 'sealed'
  artA?: string
  artB?: string
}

const kioskItems = computed<KioskItem[]>(() => [
  ...cardPrintings
    .filter((c) => inStockCount(c) > 0)
    .map((c) => ({
      id: c.id,
      name: c.name,
      meta: `${c.set} · ${inStockCount(c)} in stock`,
      price: c.price,
      costPrice: c.costPrice,
      kind: 'card' as const,
      artA: c.artA,
      artB: c.artB,
    })),
  ...sealedProducts
    .filter((p) => p.qty > 0)
    .map((p) => ({
      id: p.id,
      name: p.name,
      meta: `${p.type} · ${p.qty} on hand`,
      price: p.price,
      costPrice: p.costPrice,
      kind: 'sealed' as const,
    })),
])

const search = ref('')
const filteredItems = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return kioskItems.value
  return kioskItems.value.filter((it) => it.name.toLowerCase().includes(q) || it.meta.toLowerCase().includes(q))
})

const cart = ref<{ id: string; qty: number }[]>([
  { id: '151-etb', qty: 1 },
  { id: 'pev-booster-pack', qty: 2 },
])

function addToCart(id: string) {
  const line = cart.value.find((c) => c.id === id)
  if (line) line.qty++
  else cart.value.push({ id, qty: 1 })
}
function changeQty(id: string, delta: number) {
  const line = cart.value.find((c) => c.id === id)
  if (!line) return
  line.qty += delta
  if (line.qty <= 0) cart.value = cart.value.filter((c) => c.id !== id)
}
function qtyInCart(id: string) {
  return cart.value.find((c) => c.id === id)?.qty ?? 0
}
function removeFromCart(id: string) {
  cart.value = cart.value.filter((c) => c.id !== id)
}

interface CartLine {
  id: string
  qty: number
  name: string
  lineTotal: number
  lineCost: number
}
const cartLines = computed<CartLine[]>(() =>
  cart.value.flatMap((c) => {
    const item = kioskItems.value.find((i) => i.id === c.id)
    return item
      ? [{ id: c.id, qty: c.qty, name: item.name, lineTotal: item.price * c.qty, lineCost: item.costPrice * c.qty }]
      : []
  }),
)
const subtotal = computed(() => cartLines.value.reduce((s, l) => s + l.lineTotal, 0))
const totalCost = computed(() => cartLines.value.reduce((s, l) => s + l.lineCost, 0))

const { value: shippingCost, display: shippingCostDisplay } = useCurrencyInput(0)
const { value: discount, display: discountDisplay } = useCurrencyInput(0)

const netRevenue = computed(() => subtotal.value - discount.value)
const grandTotal = computed(() => subtotal.value - discount.value + shippingCost.value)
const marginRp = computed(() => netRevenue.value - totalCost.value)
const marginPct = computed(() => (netRevenue.value > 0 ? (marginRp.value / netRevenue.value) * 100 : 0))

const completedJustNow = ref(false)

function completeSale() {
  if (!cartLines.value.length) return

  salesTransactions.unshift({
    id: `s-${Date.now().toString(36)}`,
    timestamp: Date.now(),
    lines: cartLines.value.map((l) => ({
      name: l.name,
      qty: l.qty,
      price: l.lineTotal / l.qty,
      costPrice: l.lineCost / l.qty,
    })),
    subtotal: subtotal.value,
    discount: discount.value,
    shipping: shippingCost.value,
    total: grandTotal.value,
    cost: totalCost.value,
    profit: marginRp.value,
  })

  // Deplete real stock so Catalog/Inventory reflect the sale immediately.
  for (const line of cart.value) {
    const printing = cardPrintings.find((c) => c.id === line.id)
    if (printing) {
      let remaining = line.qty
      for (const u of cardUnits) {
        if (remaining <= 0) break
        if (u.card === cardKey(printing) && u.status === 'instock') {
          u.status = 'sold'
          remaining--
        }
      }
      continue
    }
    const product = sealedProducts.find((p) => p.id === line.id)
    if (product) product.qty = Math.max(0, product.qty - line.qty)
  }

  cart.value = []
  shippingCost.value = 0
  discount.value = 0
  completedJustNow.value = true
  setTimeout(() => (completedJustNow.value = false), 1800)
}
</script>

<template>
  <div class="view-head">
    <div>
      <h1 class="view-title">Sales</h1>
      <p class="view-desc">
        Kiosk-style counter checkout — search or tap a card to add it to the sale. Full flow spec is FSD-0005
        (planned).
      </p>
    </div>
  </div>

  <div class="kiosk-grid">
    <div class="kiosk-catalog">
      <label class="kiosk-search">
        <AppIcon name="search" :size="16" />
        <input v-model="search" class="kiosk-search-input" type="text" placeholder="Search card or product…" />
      </label>

      <div v-if="filteredItems.length" class="kiosk-tiles">
        <button
          v-for="it in filteredItems"
          :key="it.id"
          type="button"
          class="kiosk-tile"
          @click="addToCart(it.id)"
        >
          <div
            class="kiosk-tile-art"
            :style="
              it.kind === 'card'
                ? { background: `linear-gradient(155deg, ${it.artA}, ${it.artB})` }
                : { background: 'linear-gradient(155deg, #3a3f52, #1c1f2c)' }
            "
          >
            <AppIcon v-if="it.kind === 'sealed'" name="box" :size="28" style="color: rgba(255, 255, 255, 0.85)" />
            <span v-if="qtyInCart(it.id)" class="kiosk-tile-badge mono">{{ qtyInCart(it.id) }}</span>
          </div>
          <div class="kiosk-tile-body">
            <div class="kiosk-tile-name">{{ it.name }}</div>
            <div class="kiosk-tile-meta">{{ it.meta }}</div>
            <div class="kiosk-tile-price mono">{{ formatIDR(it.price) }}</div>
          </div>
        </button>
      </div>
      <p v-else class="empty-note">No items match “{{ search }}”.</p>
    </div>

    <div class="panel kiosk-cart">
      <div class="panel-head"><h3>Current sale</h3></div>
      <div class="panel-body">
        <p v-if="!cartLines.length" class="empty-note">Cart is empty — tap an item to add it.</p>
        <div v-for="l in cartLines" :key="l.id" class="cart-line">
          <div class="cart-line-name">{{ l.name }}</div>
          <div class="qty-stepper">
            <button type="button" @click="changeQty(l.id, -1)">−</button>
            <span class="mono">{{ l.qty }}</span>
            <button type="button" @click="changeQty(l.id, 1)">+</button>
          </div>
          <div class="cart-line-total mono">{{ formatIDR(l.lineTotal) }}</div>
          <button
            class="cart-line-remove"
            type="button"
            title="Remove item"
            aria-label="Remove item"
            @click="removeFromCart(l.id)"
          >
            <AppIcon name="x" :size="13" />
          </button>
        </div>

        <div v-if="cartLines.length" class="cart-adjustments">
          <div class="field">
            <label>Shipping cost (Rp)</label>
            <input v-model="shippingCostDisplay" class="text-input mono" inputmode="numeric" placeholder="0" />
          </div>
          <div class="field">
            <label>Discount (Rp)</label>
            <input v-model="discountDisplay" class="text-input mono" inputmode="numeric" placeholder="0" />
          </div>
        </div>

        <div v-if="cartLines.length && marginRp < 0" class="banner banner-critical">
          <AppIcon name="alert" :size="16" />
          <div>
            <b>Margin below cost.</b> After the discount this sale nets {{ formatIDR(marginRp) }} under cost
            ({{ marginPct.toFixed(1) }}%) — consider cross-subsidizing with a higher-margin item in this cart.
          </div>
        </div>

        <div class="total-row"><span>Subtotal</span><span class="mono">{{ formatIDR(subtotal) }}</span></div>
        <div v-if="discount" class="total-row"><span>Discount</span><span class="mono">−{{ formatIDR(discount) }}</span></div>
        <div v-if="shippingCost" class="total-row"><span>Shipping</span><span class="mono">{{ formatIDR(shippingCost) }}</span></div>
        <div class="total-row grand"><span>Total</span><span class="mono">{{ formatIDR(grandTotal) }}</span></div>
        <button
          class="btn btn-primary"
          type="button"
          style="width: 100%; justify-content: center; margin-top: 12px"
          :disabled="!cartLines.length"
          @click="completeSale"
        >
          <AppIcon name="check" :size="15" />
          {{ completedJustNow ? 'Sale recorded' : 'Complete sale' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kiosk-grid {
  display: grid;
  grid-template-columns: 1.7fr 1fr;
  gap: 16px;
  align-items: start;
}
.kiosk-catalog {
  min-width: 0;
}

.kiosk-search {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 11px 14px;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  margin-bottom: 14px;
  color: var(--slate);
}
.kiosk-search-input {
  border: none;
  outline: none;
  background: none;
  font-size: 14px;
  color: var(--ink);
  font-family: inherit;
  flex: 1;
  min-width: 0;
}

.kiosk-tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
}
.kiosk-tile {
  display: flex;
  flex-direction: column;
  text-align: left;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow);
  cursor: pointer;
  padding: 0;
  font-family: inherit;
  min-width: 0;
  transition:
    transform 0.12s ease,
    border-color 0.12s ease;
}
.kiosk-tile:hover {
  border-color: var(--brass);
  transform: translateY(-2px);
}
.kiosk-tile:active {
  transform: translateY(0);
}
.kiosk-tile-art {
  aspect-ratio: 5 / 4;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 3px solid var(--brass);
}
.kiosk-tile-badge {
  position: absolute;
  top: 6px;
  right: 6px;
  background: var(--ink);
  color: var(--surface);
  font-size: 11px;
  font-weight: 700;
  min-width: 20px;
  height: 20px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 6px;
}
/* Pastel panel + explicit text colors — set directly (not inherited) since
   <button> text color inheritance isn't reliable in every browser. */
.kiosk-tile-body {
  padding: 9px 10px 11px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  background: var(--brass-tint);
}
.kiosk-tile-name {
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.25;
  color: var(--ink);
}
.kiosk-tile-meta {
  font-size: 10.5px;
  color: var(--slate);
}
.kiosk-tile-price {
  font-size: 12.5px;
  font-weight: 700;
  margin-top: 2px;
  color: var(--ink);
}

.kiosk-cart {
  position: sticky;
  top: 16px;
  min-width: 0;
}

.empty-note {
  color: var(--slate);
  font-size: 12.5px;
  padding: 10px 0;
}
.cart-line {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 0;
  border-bottom: 1px solid var(--border);
}
.cart-line-name {
  font-size: 12.5px;
  font-weight: 600;
  flex: 1;
  min-width: 0;
}
.cart-line-total {
  width: 92px;
  flex-shrink: 0;
  text-align: right;
  font-size: 12.5px;
}
.cart-line-remove {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 6px;
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--slate);
  cursor: pointer;
  flex-shrink: 0;
}
.cart-line-remove:hover {
  background: var(--cond-dmg-bg);
  border-color: var(--cond-dmg-dot);
  color: var(--cond-dmg-ink);
}

.cart-adjustments {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 14px 0 4px;
}
.cart-adjustments .field {
  margin-bottom: 0;
}
.cart-adjustments label {
  font-size: 11px;
}
.qty-stepper {
  display: flex;
  align-items: center;
  border: 1px solid var(--border-strong);
  border-radius: 7px;
  overflow: hidden;
  flex-shrink: 0;
}
.qty-stepper button {
  border: none;
  background: var(--surface-2);
  width: 22px;
  height: 22px;
  cursor: pointer;
  font-size: 13px;
  color: var(--ink);
}
.qty-stepper span {
  width: 22px;
  text-align: center;
  font-size: 12px;
}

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

@media (max-width: 980px) {
  .kiosk-grid {
    grid-template-columns: 1fr;
  }
  .kiosk-cart {
    position: static;
  }
}
@media (max-width: 420px) {
  .cart-adjustments {
    grid-template-columns: 1fr;
  }
}
</style>
