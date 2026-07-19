<script setup lang="ts">
import { computed, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    revenue: number[]
    profit?: number[]
    labels?: string[]
    formatter?: (n: number) => string
    background?: string
    lineColor?: string
    profitColor?: string
    fillFrom?: string
    fillTo?: string
    gridColor?: string
    labelColor?: string
  }>(),
  {
    profit: () => [],
    labels: () => [],
    formatter: (n: number) => n.toLocaleString('id-ID'),
    background: 'transparent',
    lineColor: 'var(--chart-line)',
    profitColor: 'var(--slate-soft)',
    fillFrom: 'var(--chart-fill-a)',
    fillTo: 'var(--chart-fill-b)',
    gridColor: 'var(--chart-grid)',
    labelColor: 'var(--slate-soft)',
  },
)

const hasCardBg = computed(() => props.background !== 'transparent')

const W = 640
const H = 220
const padL = 6
const padR = 6
const padT = 10
const padB = props.labels.length ? 26 : 10

const maxV = computed(() => Math.max(...props.revenue) * 1.15)
const innerW = W - padL - padR
const innerH = H - padT - padB

function x(i: number) {
  return padL + (i / (props.revenue.length - 1)) * innerW
}
function y(v: number) {
  return padT + innerH - (v / maxV.value) * innerH
}

const revenuePoints = computed(() => props.revenue.map((v, i) => ({ x: x(i), y: y(v) })))
const profitPoints = computed(() => props.profit.map((v, i) => ({ x: x(i), y: y(v) })))

function pathFor(points: { x: number; y: number }[]) {
  return points.map((p, i) => (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ')
}
const revenueLine = computed(() => pathFor(revenuePoints.value))
const profitLine = computed(() => pathFor(profitPoints.value))
const areaPath = computed(() => {
  const pts = revenuePoints.value
  const first = pts[0]
  const last = pts[pts.length - 1]
  if (!first || !last) return ''
  return `${revenueLine.value} L${last.x.toFixed(1)},${padT + innerH} L${first.x.toFixed(1)},${padT + innerH} Z`
})
const gridLines = computed(() =>
  [0, 1, 2, 3].map((i) => padT + (innerH / 3) * i),
)
const hitWidth = computed(() => innerW / props.revenue.length)

const wrapEl = ref<HTMLElement | null>(null)
const svgEl = ref<SVGSVGElement | null>(null)
const hoverIndex = ref<number | null>(null)
const tooltipStyle = ref({ left: '0px', top: '0px' })

function onHover(i: number) {
  hoverIndex.value = i
  if (!svgEl.value || !wrapEl.value) return
  const rect = svgEl.value.getBoundingClientRect()
  const wrapRect = wrapEl.value.getBoundingClientRect()
  const px = (x(i) / W) * rect.width + rect.left
  const py = (y(props.revenue[i] ?? 0) / H) * rect.height + rect.top
  tooltipStyle.value = { left: px - wrapRect.left + 'px', top: py - wrapRect.top + 'px' }
}
function onLeave() {
  hoverIndex.value = null
}

const hoverLabel = computed(() => (hoverIndex.value !== null ? props.labels[hoverIndex.value] : undefined))
const hoverRevenue = computed(() => (hoverIndex.value !== null ? (props.revenue[hoverIndex.value] ?? 0) : 0))
const hoverProfit = computed(() => (hoverIndex.value !== null ? (props.profit[hoverIndex.value] ?? 0) : 0))

// Unique per instance so two charts on the same page don't fight over one <linearGradient id>.
const gradId = `chartGrad-${Math.random().toString(36).slice(2, 9)}`
</script>

<template>
  <div ref="wrapEl" class="chart-wrap" :class="{ 'is-card': hasCardBg }">
    <svg ref="svgEl" :viewBox="`0 0 ${W} ${H}`" class="chart-svg" role="img" aria-label="Revenue and profit trend">
      <defs>
        <linearGradient :id="gradId" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" :stop-color="fillFrom" />
          <stop offset="100%" :stop-color="fillTo" />
        </linearGradient>
      </defs>
      <rect v-if="hasCardBg" :x="0" :y="0" :width="W" :height="H" :fill="background" />
      <line
        v-for="(gy, i) in gridLines"
        :key="i"
        :x1="padL"
        :y1="gy"
        :x2="W - padR"
        :y2="gy"
        :stroke="gridColor"
        stroke-width="1"
      />
      <path :d="areaPath" :fill="`url(#${gradId})`" stroke="none" />
      <path
        v-if="profit.length"
        :d="profitLine"
        fill="none"
        :stroke="profitColor"
        stroke-width="2"
        stroke-dasharray="4 3"
      />
      <path :d="revenueLine" fill="none" :stroke="lineColor" stroke-width="2.25" />
      <circle
        v-for="(p, i) in revenuePoints"
        :key="'r' + i"
        :cx="p.x"
        :cy="p.y"
        r="3"
        :fill="lineColor"
        :stroke="hasCardBg ? background : 'var(--surface)'"
        stroke-width="1.5"
      />
      <circle
        v-for="(p, i) in profitPoints"
        :key="'p' + i"
        :cx="p.x"
        :cy="p.y"
        r="3"
        :fill="profitColor"
        :stroke="hasCardBg ? background : 'var(--surface)'"
        stroke-width="1.5"
      />
      <text
        v-for="(lbl, i) in labels"
        :key="'l' + i"
        :x="x(i)"
        :y="H - 6"
        font-size="10.5"
        :fill="labelColor"
        text-anchor="middle"
        font-family="Plex Mono, monospace"
      >
        {{ lbl }}
      </text>
      <rect
        v-for="(_, i) in revenue"
        :key="'h' + i"
        :x="x(i) - hitWidth / 2"
        :y="padT"
        :width="hitWidth"
        :height="innerH"
        fill="transparent"
        @mousemove="onHover(i)"
        @mouseleave="onLeave"
      />
    </svg>
    <div class="chart-tooltip" :class="{ 'is-visible': hoverIndex !== null }" :style="tooltipStyle">
      <template v-if="hoverIndex !== null">
        <template v-if="hoverLabel">{{ hoverLabel }} · </template>
        Rev {{ formatter(hoverRevenue) }}
        <template v-if="profit.length"> · Profit {{ formatter(hoverProfit) }}</template>
      </template>
    </div>
  </div>
</template>

<style scoped>
.chart-wrap {
  position: relative;
}
.chart-wrap.is-card {
  padding: 14px 10px 4px;
  border-radius: 12px;
  box-shadow: var(--shadow);
  /* Matches the SVG's own background rect so the sharp inner corners sit
     inside the rounded outer edge instead of poking through it. */
  background: v-bind(background);
}
.chart-svg {
  width: 100%;
  height: 220px;
  overflow: visible;
  display: block;
}
.chart-tooltip {
  position: absolute;
  pointer-events: none;
  background: var(--ink);
  color: var(--paper);
  font-family: 'Plex Mono', monospace;
  font-size: 11px;
  padding: 6px 9px;
  border-radius: 7px;
  transform: translate(-50%, -115%);
  opacity: 0;
  transition: opacity 0.1s;
  white-space: nowrap;
  z-index: 3;
}
.chart-tooltip.is-visible {
  opacity: 1;
}
</style>
