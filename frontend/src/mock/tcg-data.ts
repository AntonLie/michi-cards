// Mock data for the frontend-only UI preview (no backend calls).
// Mirrors the shape of FSD-0002 (catalog) / FSD-0003 (inventory) entities.

import { reactive } from 'vue'

export type Condition = 'nm' | 'lp' | 'mp' | 'hp' | 'dmg'

export interface Rarity {
  id: string
  name: string
  tier: 'common' | 'uncommon' | 'rare' | 'chase'
}

// Master data — Pokémon TCG rarity scale (game-agnostic id/name shape so other TCGs can
// register their own rows later per FSD-0002). Reactive so the Master Data UI can add/
// remove entries and have every dropdown that reads it update immediately.
export const rarities: Rarity[] = reactive([
  { id: 'common', name: 'Common', tier: 'common' },
  { id: 'uncommon', name: 'Uncommon', tier: 'uncommon' },
  { id: 'rare', name: 'Rare', tier: 'rare' },
  { id: 'rare-holo', name: 'Rare Holo', tier: 'rare' },
  { id: 'double-rare', name: 'Double Rare', tier: 'rare' },
  { id: 'ultra-rare', name: 'Ultra Rare', tier: 'chase' },
  { id: 'illustration-rare', name: 'Illustration Rare', tier: 'chase' },
  { id: 'special-illustration-rare', name: 'Special Illustration Rare', tier: 'chase' },
  { id: 'hyper-rare', name: 'Hyper Rare', tier: 'chase' },
  { id: 'ace-spec-rare', name: 'ACE SPEC Rare', tier: 'chase' },
  { id: 'holo-rare', name: 'Holo Rare', tier: 'rare' },
  { id: 'promo', name: 'Promo', tier: 'uncommon' },
])

export interface ProductType {
  id: string
  name: string
}

// Master data — sealed product categories (Booster Box, ETB, etc). Also reactive.
export const productTypes: ProductType[] = reactive([
  { id: 'booster-box', name: 'Booster Box' },
  { id: 'elite-trainer-box', name: 'Elite Trainer Box' },
  { id: 'booster-pack', name: 'Booster Pack' },
  { id: 'bundle', name: 'Bundle' },
  { id: 'tin', name: 'Tin' },
])

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'item'
}

export interface CardPrinting {
  id: string
  name: string
  set: string
  rarity: string
  artA: string
  artB: string
  holo: boolean
  costPrice: number
  price: number
}

export interface SealedProduct {
  id: string
  name: string
  type: string
  qty: number
  threshold: number
  costPrice: number
  price: number
  lastRestocked: string
}

export interface CardUnit {
  id: string
  card: string
  set: string
  condition: Condition
  cost: number
  status: 'instock' | 'sold'
  date: string
  hasPhoto: boolean
}

export interface ActivityItem {
  id: string
  colorVar: '--status-good' | '--brass' | '--status-warn'
  text: string
  when: string
}

export const cardPrintings: CardPrinting[] = reactive([
  {
    id: 'charizard-ex-obf-125',
    name: 'Charizard ex',
    set: 'Obsidian Flames #125',
    rarity: 'Special Illustration Rare',
    artA: '#3a5f52',
    artB: '#1d3129',
    holo: true,
    costPrice: 750000,
    price: 850000,
  },
  {
    id: 'mew-ex-151-205',
    name: 'Mew ex',
    set: '151 #205',
    rarity: 'Double Rare',
    artA: '#6b3f73',
    artB: '#33203a',
    holo: true,
    costPrice: 375000,
    price: 410000,
  },
  {
    id: 'gardevoir-ex-sv-086',
    name: 'Gardevoir ex',
    set: 'Scarlet & Violet #086',
    rarity: 'Ultra Rare',
    artA: '#3d5a86',
    artB: '#1f2d44',
    holo: true,
    costPrice: 168000,
    price: 265000,
  },
  {
    id: 'pikachu-promo-p',
    name: 'Pikachu',
    set: 'SV Promo #P',
    rarity: 'Holo Rare',
    artA: '#8a6a1e',
    artB: '#42320e',
    holo: true,
    costPrice: 90000,
    price: 120000,
  },
  {
    id: 'sprigatito-sv-013',
    name: 'Sprigatito',
    set: 'Scarlet & Violet #013',
    rarity: 'Common',
    artA: '#3f7a4c',
    artB: '#1f3d26',
    holo: false,
    costPrice: 5000,
    price: 8000,
  },
  {
    id: 'iono-pev-185',
    name: 'Iono',
    set: 'Paldea Evolved #185',
    rarity: 'Ultra Rare',
    artA: '#7a3f5e',
    artB: '#3a1e2c',
    holo: true,
    costPrice: 210000,
    price: 310000,
  },
])

// A card printing has no stock count of its own — it's derived from the physical
// CardUnit records that reference it, so Catalog and Inventory can never disagree.
export function cardKey(printing: Pick<CardPrinting, 'name' | 'set'>): string {
  return `${printing.name} — ${printing.set}`
}
export function unitsForPrinting(printing: Pick<CardPrinting, 'name' | 'set'>): CardUnit[] {
  const key = cardKey(printing)
  return cardUnits.filter((u) => u.card === key)
}
export function inStockCount(printing: Pick<CardPrinting, 'name' | 'set'>): number {
  return unitsForPrinting(printing).filter((u) => u.status === 'instock').length
}

export const sealedProducts: SealedProduct[] = reactive([
  {
    id: '151-etb',
    name: '151 Elite Trainer Box',
    type: 'Elite Trainer Box',
    qty: 3,
    threshold: 4,
    costPrice: 680000,
    price: 899000,
    lastRestocked: '14 Jul',
  },
  {
    id: 'sv-booster-box',
    name: 'Scarlet & Violet Booster Box',
    type: 'Booster Box',
    qty: 5,
    threshold: 2,
    costPrice: 1150000,
    price: 1450000,
    lastRestocked: '10 Jul',
  },
  {
    id: 'pev-booster-pack',
    name: 'Paldea Evolved Booster Pack',
    type: 'Booster Pack',
    qty: 22,
    threshold: 15,
    costPrice: 46000,
    price: 62000,
    lastRestocked: '16 Jul',
  },
  {
    id: 'obf-booster-box',
    name: 'Obsidian Flames Booster Box',
    type: 'Booster Box',
    qty: 1,
    threshold: 2,
    costPrice: 1200000,
    price: 1520000,
    lastRestocked: '2 Jul',
  },
])

// Deterministic placeholder "card art" gradient for newly registered printings
// (Add Catalog form) so new cards look consistent with the seeded ones above.
const artPalette: [string, string][] = [
  ['#3a5f52', '#1d3129'],
  ['#6b3f73', '#33203a'],
  ['#3d5a86', '#1f2d44'],
  ['#8a6a1e', '#42320e'],
  ['#3f7a4c', '#1f3d26'],
  ['#7a3f5e', '#3a1e2c'],
]
export function pickArtColors(seed: string): [string, string] {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return artPalette[h % artPalette.length] ?? artPalette[0] ?? ['#3a5f52', '#1d3129']
}

export const cardUnits: CardUnit[] = reactive([
  {
    id: 'u1',
    card: 'Charizard ex — Obsidian Flames #125',
    set: 'Special Illustration Rare',
    condition: 'nm',
    cost: 780000,
    status: 'instock',
    date: '18 Jul',
    hasPhoto: true,
  },
  {
    id: 'u2',
    card: 'Charizard ex — Obsidian Flames #125',
    set: 'Special Illustration Rare',
    condition: 'lp',
    cost: 720000,
    status: 'instock',
    date: '15 Jul',
    hasPhoto: false,
  },
  {
    id: 'u3',
    card: 'Mew ex — 151 #205',
    set: 'Double Rare',
    condition: 'nm',
    cost: 375000,
    status: 'instock',
    date: '17 Jul',
    hasPhoto: true,
  },
  {
    id: 'u4',
    card: 'Mew ex — 151 #205',
    set: 'Double Rare',
    condition: 'mp',
    cost: 300000,
    status: 'sold',
    date: '12 Jul',
    hasPhoto: false,
  },
  {
    id: 'u5',
    card: 'Iono — Paldea Evolved #185',
    set: 'Ultra Rare',
    condition: 'hp',
    cost: 210000,
    status: 'instock',
    date: '10 Jul',
    hasPhoto: true,
  },
  {
    id: 'u6',
    card: 'Gardevoir ex — Scarlet & Violet #086',
    set: 'Ultra Rare',
    condition: 'dmg',
    cost: 140000,
    status: 'instock',
    date: '9 Jul',
    hasPhoto: false,
  },
  {
    id: 'u7',
    card: 'Mew ex — 151 #205',
    set: 'Double Rare',
    condition: 'lp',
    cost: 360000,
    status: 'instock',
    date: '16 Jul',
    hasPhoto: false,
  },
  {
    id: 'u8',
    card: 'Mew ex — 151 #205',
    set: 'Double Rare',
    condition: 'nm',
    cost: 390000,
    status: 'instock',
    date: '11 Jul',
    hasPhoto: false,
  },
  {
    id: 'u9',
    card: 'Pikachu — SV Promo #P',
    set: 'Holo Rare',
    condition: 'nm',
    cost: 95000,
    status: 'instock',
    date: '13 Jul',
    hasPhoto: false,
  },
  {
    id: 'u10',
    card: 'Pikachu — SV Promo #P',
    set: 'Holo Rare',
    condition: 'lp',
    cost: 85000,
    status: 'instock',
    date: '8 Jul',
    hasPhoto: false,
  },
  {
    id: 'u11',
    card: 'Sprigatito — Scarlet & Violet #013',
    set: 'Common',
    condition: 'nm',
    cost: 5000,
    status: 'instock',
    date: '16 Jul',
    hasPhoto: false,
  },
  {
    id: 'u12',
    card: 'Sprigatito — Scarlet & Violet #013',
    set: 'Common',
    condition: 'nm',
    cost: 5000,
    status: 'instock',
    date: '16 Jul',
    hasPhoto: false,
  },
  {
    id: 'u13',
    card: 'Gardevoir ex — Scarlet & Violet #086',
    set: 'Ultra Rare',
    condition: 'nm',
    cost: 195000,
    status: 'instock',
    date: '6 Jul',
    hasPhoto: true,
  },
])

export interface SaleTransactionLine {
  name: string
  qty: number
  price: number
  costPrice: number
}

export interface SaleTransaction {
  id: string
  timestamp: number
  lines: SaleTransactionLine[]
  subtotal: number
  discount: number
  shipping: number
  total: number
  cost: number
  profit: number
}

function hoursAgo(hours: number): number {
  return Date.now() - hours * 60 * 60 * 1000
}

// Relative to Date.now() (not a fixed fictional date) so the Today/7d/30d
// filters on the Sales report keep working correctly no matter when this
// preview is actually opened.
export const salesTransactions: SaleTransaction[] = reactive([
  {
    id: 't1',
    timestamp: hoursAgo(1),
    lines: [{ name: 'Charizard ex', qty: 1, price: 850000, costPrice: 750000 }],
    subtotal: 850000,
    discount: 0,
    shipping: 0,
    total: 850000,
    cost: 750000,
    profit: 100000,
  },
  {
    id: 't2',
    timestamp: hoursAgo(5),
    lines: [
      { name: '151 Elite Trainer Box', qty: 1, price: 899000, costPrice: 680000 },
      { name: 'Paldea Evolved Booster Pack', qty: 2, price: 62000, costPrice: 46000 },
    ],
    subtotal: 1023000,
    discount: 20000,
    shipping: 15000,
    total: 1018000,
    cost: 772000,
    profit: 231000,
  },
  {
    id: 't3',
    timestamp: hoursAgo(27),
    lines: [
      { name: 'Mew ex', qty: 1, price: 410000, costPrice: 375000 },
      { name: 'Sprigatito', qty: 3, price: 8000, costPrice: 5000 },
    ],
    subtotal: 434000,
    discount: 0,
    shipping: 0,
    total: 434000,
    cost: 390000,
    profit: 44000,
  },
  {
    id: 't4',
    timestamp: hoursAgo(48),
    lines: [{ name: 'Scarlet & Violet Booster Box', qty: 1, price: 1450000, costPrice: 1150000 }],
    subtotal: 1450000,
    discount: 0,
    shipping: 25000,
    total: 1475000,
    cost: 1150000,
    profit: 300000,
  },
  {
    id: 't5',
    timestamp: hoursAgo(72),
    lines: [
      { name: 'Gardevoir ex', qty: 1, price: 265000, costPrice: 168000 },
      { name: 'Iono', qty: 1, price: 310000, costPrice: 210000 },
    ],
    subtotal: 575000,
    discount: 15000,
    shipping: 0,
    total: 560000,
    cost: 378000,
    profit: 182000,
  },
  {
    id: 't6',
    timestamp: hoursAgo(96),
    lines: [
      { name: 'Pikachu', qty: 2, price: 120000, costPrice: 90000 },
      { name: 'Obsidian Flames Booster Box', qty: 1, price: 1520000, costPrice: 1200000 },
    ],
    subtotal: 1760000,
    discount: 0,
    shipping: 30000,
    total: 1790000,
    cost: 1380000,
    profit: 380000,
  },
  {
    id: 't7',
    timestamp: hoursAgo(144),
    lines: [{ name: '151 Elite Trainer Box', qty: 2, price: 899000, costPrice: 680000 }],
    subtotal: 1798000,
    discount: 50000,
    shipping: 20000,
    total: 1768000,
    cost: 1360000,
    profit: 388000,
  },
  {
    id: 't8',
    timestamp: hoursAgo(216),
    lines: [{ name: 'Paldea Evolved Booster Pack', qty: 10, price: 62000, costPrice: 46000 }],
    subtotal: 620000,
    discount: 0,
    shipping: 0,
    total: 620000,
    cost: 460000,
    profit: 160000,
  },
  {
    id: 't9',
    timestamp: hoursAgo(480),
    lines: [
      { name: 'Scarlet & Violet Booster Box', qty: 1, price: 1450000, costPrice: 1150000 },
      { name: 'Obsidian Flames Booster Box', qty: 1, price: 1520000, costPrice: 1200000 },
    ],
    subtotal: 2970000,
    discount: 0,
    shipping: 40000,
    total: 3010000,
    cost: 2350000,
    profit: 620000,
  },
])

export function formatSaleDate(timestamp: number): string {
  const diffH = (Date.now() - timestamp) / 3600000
  if (diffH < 1) return 'Just now'
  if (diffH < 24) return `${Math.floor(diffH)}h ago`
  const diffD = Math.floor(diffH / 24)
  if (diffD === 1) return 'Yesterday'
  if (diffD < 7) return `${diffD}d ago`
  return new Date(timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export const recentActivity: ActivityItem[] = [
  {
    id: 'a1',
    colorVar: '--status-good',
    text: 'Sold <b>Charizard ex</b> · Obsidian Flames #125 (LP) — Rp 850.000',
    when: '2m ago',
  },
  { id: 'a2', colorVar: '--brass', text: 'Added 3× <b>Paldea Evolved Booster Pack</b> to stock', when: '38m ago' },
  { id: 'a3', colorVar: '--status-good', text: 'Sold <b>151 Elite Trainer Box</b> — Rp 899.000', when: '1h ago' },
  {
    id: 'a4',
    colorVar: '--status-warn',
    text: '<b>Obsidian Flames Booster Box</b> fell below threshold (1 left)',
    when: '2h ago',
  },
  {
    id: 'a5',
    colorVar: '--brass',
    text: 'Bought back <b>Iono</b> · Paldea Evolved #185 (HP) — Rp 210.000',
    when: '3h ago',
  },
]

export const bestSellers = [
  { label: 'Charizard ex · Obsidian Flames', value: 12750000 },
  { label: '151 Elite Trainer Box', value: 9400000 },
  { label: 'Mew ex · 151', value: 7100000 },
  { label: 'Scarlet & Violet Booster Box', value: 6200000 },
  { label: 'Gardevoir ex', value: 4850000 },
]

export const marginByType = [
  { label: 'Singles', value: 42 },
  { label: 'Sealed product', value: 18 },
  { label: 'Promo / other', value: 55 },
]

export const days7 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const revenue7d = [3200000, 4100000, 2800000, 5400000, 6000000, 8300000, 4820000]
export const profit7d = [1050000, 1480000, 890000, 1940000, 2220000, 3080000, 1640000]

function seededRandomSeries(seed: number, count: number) {
  let s = seed
  function rnd() {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    return s / 0x7fffffff
  }
  const revenue = Array.from({ length: count }, (_, i) =>
    Math.round(3500000 + rnd() * 5500000 + Math.sin(i / 4) * 900000),
  )
  const profit = revenue.map((v) => Math.round(v * (0.28 + rnd() * 0.16)))
  return { revenue, profit }
}
export const series30d = seededRandomSeries(42, 30)

export function formatIDR(n: number): string {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID')
}
