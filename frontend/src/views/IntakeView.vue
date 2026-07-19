<script setup lang="ts">
import { ref, computed } from 'vue'
import AppIcon from '@/components/icons/AppIcon.vue'
import { useCurrencyInput } from '@/composables/useCurrencyInput'
import { rarities, formatIDR, type Condition } from '@/mock/tcg-data'

const conditions: { value: Condition; label: string; full: string }[] = [
  { value: 'nm', label: 'NM', full: 'Near Mint' },
  { value: 'lp', label: 'LP', full: 'Lightly Played' },
  { value: 'mp', label: 'MP', full: 'Mod. Played' },
  { value: 'hp', label: 'HP', full: 'Heavily Played' },
  { value: 'dmg', label: 'DMG', full: 'Damaged' },
]
const selectedCondition = ref<Condition>('lp')
const selectedRarity = ref('special-illustration-rare')

const { value: costBasis, display: costBasisDisplay } = useCurrencyInput(720000)
const { value: sellPrice, display: sellPriceDisplay } = useCurrencyInput(850000)
const marginRp = computed(() => sellPrice.value - costBasis.value)
const marginPct = computed(() => (sellPrice.value > 0 ? (marginRp.value / sellPrice.value) * 100 : 0))

type ScanState = 'empty' | 'detecting' | 'done'
const scanState = ref<ScanState>('empty')
let scanTimer: ReturnType<typeof setTimeout> | undefined

function runScan() {
  if (scanTimer) clearTimeout(scanTimer)
  scanState.value = 'detecting'
  scanTimer = setTimeout(() => {
    scanState.value = 'done'
  }, 1150)
}
function retake() {
  if (scanTimer) clearTimeout(scanTimer)
  scanState.value = 'empty'
}

const saving = ref(false)
const savedJustNow = ref(false)
function saveUnit() {
  saving.value = true
  setTimeout(() => {
    saving.value = false
    savedJustNow.value = true
    setTimeout(() => (savedJustNow.value = false), 1600)
  }, 500)
}
</script>

<template>
  <div class="view-head">
    <div>
      <h1 class="view-title">Intake &amp; scan</h1>
      <p class="view-desc">
        Add a physical card to stock — condition, cost, and an optional auto-cropped photo (US-7 / FR-2, ADR-0002).
      </p>
    </div>
  </div>

  <div class="banner">
    <AppIcon name="camera" :size="16" />
    <div>
      <b>Photo is optional.</b> Cropping happens on this device before upload — nothing is sent until you confirm
      the crop.
    </div>
  </div>

  <div class="intake-grid">
    <div class="panel">
      <div class="panel-head"><h3>1. Card &amp; condition</h3></div>
      <div class="panel-body">
        <div class="field">
          <label>Card printing</label>
          <div class="text-input picker">
            <AppIcon name="search" :size="15" style="color: var(--slate)" />
            Charizard ex · Obsidian Flames #125 · Special Illustration Rare
          </div>
        </div>
        <div class="field">
          <label>Rarity</label>
          <select v-model="selectedRarity" class="select" style="width: 100%">
            <option v-for="r in rarities" :key="r.id" :value="r.id">{{ r.name }}</option>
          </select>
        </div>
        <div class="field">
          <label>Condition</label>
          <div class="cond-picker">
            <button
              v-for="c in conditions"
              :key="c.value"
              type="button"
              class="cond-opt"
              :class="[`cond-opt-${c.value}`, { 'is-selected': selectedCondition === c.value }]"
              @click="selectedCondition = c.value"
            >
              {{ c.label }}<small>{{ c.full }}</small>
            </button>
          </div>
        </div>
        <div class="two-col">
          <div class="field">
            <label>Cost basis (Rp)</label>
            <input v-model="costBasisDisplay" class="text-input mono" inputmode="numeric" />
          </div>
          <div class="field">
            <label>Selling price (Rp)</label>
            <input v-model="sellPriceDisplay" class="text-input mono" inputmode="numeric" />
          </div>
        </div>

        <div class="margin-box" :class="{ 'is-negative': marginRp < 0 }">
          <div class="margin-row">
            <span>Projected margin</span>
            <span class="mono margin-amount">{{ formatIDR(marginRp) }}</span>
          </div>
          <div class="margin-row">
            <span>Margin %</span>
            <span class="mono margin-amount">{{ marginPct.toFixed(1) }}%</span>
          </div>
        </div>

        <div class="field">
          <label>Acquired via</label>
          <select class="select" style="width: 100%">
            <option>Customer buyback</option>
            <option>Distributor purchase</option>
          </select>
        </div>
        <button class="btn btn-primary" style="width: 100%; justify-content: center" :disabled="saving" @click="saveUnit">
          <AppIcon name="check" :size="15" />
          {{ savedJustNow ? 'Saved to stock' : saving ? 'Saving…' : 'Save to stock' }}
        </button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>2. Condition photo <span style="color: var(--slate); font-weight: 500">(optional)</span></h3>
      </div>
      <div class="panel-body">
        <div class="scan-stage" :class="{ 'is-detecting': scanState === 'detecting', 'is-done': scanState === 'done' }">
          <div v-if="scanState === 'empty'" class="scan-empty">
            <AppIcon name="camera" :size="30" />
            <div>No photo attached yet</div>
            <div class="scan-empty-actions">
              <button class="btn btn-sm" @click="runScan"><AppIcon name="upload" :size="14" />Upload</button>
              <button class="btn btn-sm btn-primary" @click="runScan"><AppIcon name="camera" :size="14" />Take photo</button>
            </div>
          </div>

          <template v-else>
            <div class="scan-raw">
              <div class="scan-raw-card"></div>
              <div class="scan-frame"></div>
              <div v-if="scanState === 'detecting'" class="scan-sweep"></div>
            </div>
            <div v-if="scanState === 'done'" class="scan-result">
              <div class="scan-result-card">
                <span>Charizard ex · {{ selectedCondition.toUpperCase() }}</span>
              </div>
              <div class="scan-badge"><AppIcon name="check" :size="11" />Frame detected</div>
            </div>
          </template>
        </div>

        <div v-if="scanState === 'done'" class="scan-actions">
          <button class="btn btn-sm" @click="retake"><AppIcon name="refresh" :size="14" />Retake</button>
          <button class="btn btn-sm">Adjust crop</button>
          <span class="mono scan-meta">1204×1685 · 412 KB</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.intake-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  align-items: start;
}
.picker {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--ink);
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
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

.cond-picker {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.cond-opt {
  flex: 1;
  min-width: 64px;
  text-align: center;
  padding: 10px 6px;
  border-radius: 9px;
  border: 1.5px solid var(--border);
  background: var(--surface);
  cursor: pointer;
  font-family: 'Plex Mono', monospace;
  font-weight: 600;
  font-size: 12.5px;
  color: var(--slate);
}
.cond-opt small {
  display: block;
  font-family: 'Plex Sans', sans-serif;
  font-weight: 500;
  font-size: 10px;
  margin-top: 2px;
}
.cond-opt-nm.is-selected {
  background: var(--cond-nm-bg);
  border-color: var(--cond-nm-dot);
  color: var(--cond-nm-ink);
}
.cond-opt-lp.is-selected {
  background: var(--cond-lp-bg);
  border-color: var(--cond-lp-dot);
  color: var(--cond-lp-ink);
}
.cond-opt-mp.is-selected {
  background: var(--cond-mp-bg);
  border-color: var(--cond-mp-dot);
  color: var(--cond-mp-ink);
}
.cond-opt-hp.is-selected {
  background: var(--cond-hp-bg);
  border-color: var(--cond-hp-dot);
  color: var(--cond-hp-ink);
}
.cond-opt-dmg.is-selected {
  background: var(--cond-dmg-bg);
  border-color: var(--cond-dmg-dot);
  color: var(--cond-dmg-ink);
}

.scan-stage {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  aspect-ratio: 4 / 3;
  background: linear-gradient(160deg, #3b3f2b, #23261a);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
}
.scan-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: rgba(255, 255, 255, 0.75);
}
.scan-empty-actions {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}
.scan-raw {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.scan-raw-card {
  width: 58%;
  aspect-ratio: 5 / 7;
  border-radius: 8px;
  background: linear-gradient(155deg, #4d7c6b, #2c4a41);
  transform: rotate(-6deg);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
  position: relative;
}
.scan-frame {
  position: absolute;
  border: 2px dashed #d9ab5c;
  border-radius: 10px;
  inset: 18% 22%;
  transition: all 1.05s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.is-detecting .scan-frame {
  inset: 21% 27%;
  transform: rotate(-6deg);
  border-style: solid;
}
.scan-sweep {
  position: absolute;
  left: 0;
  right: 0;
  height: 26%;
  top: -30%;
  background: linear-gradient(180deg, transparent, rgba(217, 171, 92, 0.55), transparent);
  animation: sweep 1.05s ease-in-out;
}
@keyframes sweep {
  from {
    top: -30%;
  }
  to {
    top: 110%;
  }
}
.scan-result {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--surface-2);
}
.scan-result-card {
  width: 52%;
  aspect-ratio: 5 / 7;
  border-radius: 10px;
  background: linear-gradient(155deg, #4d7c6b, #2c4a41);
  box-shadow: var(--shadow);
  position: relative;
  display: flex;
  align-items: flex-end;
  padding: 8px;
  border: 1px solid rgba(255, 255, 255, 0.25);
}
.scan-result-card span {
  font-family: 'Plex Mono', monospace;
  font-size: 10.5px;
  color: rgba(255, 255, 255, 0.9);
  background: rgba(0, 0, 0, 0.3);
  padding: 2px 6px;
  border-radius: 5px;
}
.scan-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(30, 125, 69, 0.9);
  color: #fff;
  font-size: 10.5px;
  font-weight: 700;
  padding: 4px 9px;
  border-radius: 999px;
  font-family: 'Plex Mono', monospace;
}
.scan-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 2px 0;
}
.scan-meta {
  margin-left: auto;
  font-size: 11.5px;
  color: var(--slate);
}

@media (max-width: 980px) {
  .intake-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 480px) {
  .two-col {
    grid-template-columns: 1fr;
  }
}
</style>
