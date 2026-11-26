<script setup lang="ts">
import { computed } from 'vue'

export interface RunChartSample {
  sec: number
  wpm: number
  rawWpm: number
  errors: number
}

const props = defineProps<{
  wpm: number
  rawWpm: number
  accuracy: number
  consistency: number
  correctChars: number
  incorrectChars: number
  elapsedSec: number
  testTypeLabel: string
  heroName: string
  totalDamage: number
  defeated: number
  bestCombo: number
  samples: RunChartSample[]
  onlineResult?: 'VICTORY' | 'DEFEAT'
  oppWpm?: number
}>()

const emit = defineEmits<{
  playAgain: []
}>()

const W = 760
const H = 200
const PAD_L = 42
const PAD_R = 16
const PAD_T = 18
const PAD_B = 26
const PLOT_W = W - PAD_L - PAD_R
const PLOT_H = H - PAD_T - PAD_B

const chartSamples = computed<RunChartSample[]>(() => {
  if (props.samples.length >= 2) return props.samples
  if (props.samples.length === 1) {
    const s = props.samples[0]!
    return [
      { sec: 0, wpm: s.wpm, rawWpm: s.rawWpm, errors: 0 },
      s,
    ]
  }
  return [
    { sec: 0, wpm: props.wpm, rawWpm: props.rawWpm, errors: 0 },
    { sec: Math.max(1, props.elapsedSec), wpm: props.wpm, rawWpm: props.rawWpm, errors: props.incorrectChars },
  ]
})

const maxY = computed(() => {
  const peak = Math.max(
    40,
    props.wpm,
    props.rawWpm,
    ...chartSamples.value.map((s) => Math.max(s.wpm, s.rawWpm)),
  )
  return Math.ceil(peak / 20) * 20
})

const yTicks = computed(() => {
  const m = maxY.value
  return [0, Math.round(m / 3), Math.round((m * 2) / 3), m]
})

interface Pt {
  x: number
  y: number
  rawY: number
  sec: number
  wpm: number
  rawWpm: number
  errors: number
}

const pts = computed<Pt[]>(() => {
  const list = chartSamples.value
  const n = list.length
  return list.map((s, i) => {
    const x = PAD_L + (n > 1 ? (i / (n - 1)) * PLOT_W : PLOT_W)
    const y = PAD_T + PLOT_H * (1 - Math.min(1, Math.max(0, s.wpm / maxY.value)))
    const rawY = PAD_T + PLOT_H * (1 - Math.min(1, Math.max(0, s.rawWpm / maxY.value)))
    return {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      rawY: Number(rawY.toFixed(1)),
      sec: s.sec,
      wpm: s.wpm,
      rawWpm: s.rawWpm,
      errors: s.errors,
    }
  })
})

function smoothCurve(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return ''
  if (coords.length === 1) return `M ${coords[0]!.x} ${coords[0]!.y}`
  let d = `M ${coords[0]!.x} ${coords[0]!.y}`
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i]!
    const p1 = coords[i + 1]!
    const mx = ((p0.x + p1.x) / 2).toFixed(1)
    d += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`
  }
  return d
}

const wpmPath = computed(() => smoothCurve(pts.value.map((p) => ({ x: p.x, y: p.y }))))
const rawPath = computed(() => smoothCurve(pts.value.map((p) => ({ x: p.x, y: p.rawY }))))

const areaPath = computed(() => {
  if (pts.value.length < 2) return ''
  const first = pts.value[0]!
  const last = pts.value[pts.value.length - 1]!
  const base = PAD_T + PLOT_H
  return `${wpmPath.value} L ${last.x} ${base} L ${first.x} ${base} Z`
})

const xLabelIndices = computed(() => {
  const n = pts.value.length
  if (n <= 12) return pts.value.map((_, i) => i)
  const step = Math.ceil(n / 10)
  const indices: number[] = []
  for (let i = 0; i < n; i += step) indices.push(i)
  if (indices[indices.length - 1] !== n - 1) indices.push(n - 1)
  return indices
})

const errorMarkers = computed(() => pts.value.filter((p) => p.errors > 0))
</script>

<template>
  <section class="mt-result" aria-label="Typing run results">
    <div v-if="onlineResult" class="mt-online-banner" :class="onlineResult.toLowerCase()">
      <span class="mt-online-badge">{{ onlineResult }}</span>
      <span v-if="oppWpm !== undefined" class="mt-online-opp">Opponent: {{ oppWpm }} wpm</span>
    </div>

    <div class="mt-result-main">
      <!-- Left Big KPIs (Monkeytype style) -->
      <div class="mt-big-stats">
        <div class="mt-big-group">
          <span class="mt-big-label">wpm</span>
          <strong class="mt-big-num">{{ wpm }}</strong>
        </div>
        <div class="mt-big-group">
          <span class="mt-big-label">acc</span>
          <strong class="mt-big-num">{{ accuracy }}%</strong>
        </div>
      </div>

      <!-- Right Wide Summary Chart -->
      <div class="mt-chart-col">
        <div class="mt-chart-legend" aria-hidden="true">
          <span class="leg-item"><i class="leg-dot wpm" />wpm</span>
          <span class="leg-item"><i class="leg-dot raw" />raw</span>
          <span class="leg-item"><i class="leg-x">×</i>miss</span>
        </div>
        <div class="mt-chart-box">
          <svg class="mt-chart-svg" :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none">
          <defs>
            <linearGradient id="mtWpmArea" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#facc15" stop-opacity="0.16" />
              <stop offset="100%" stop-color="#facc15" stop-opacity="0.0" />
            </linearGradient>
          </defs>

          <!-- Horizontal Gridlines & Y Ticks -->
          <g v-for="tick in yTicks" :key="tick">
            <line
              :x1="PAD_L"
              :y1="PAD_T + PLOT_H * (1 - tick / maxY)"
              :x2="W - PAD_R"
              :y2="PAD_T + PLOT_H * (1 - tick / maxY)"
              class="mt-grid"
            />
            <text
              :x="PAD_L - 8"
              :y="PAD_T + PLOT_H * (1 - tick / maxY) + 3.5"
              text-anchor="end"
              class="mt-axis-text"
            >
              {{ tick }}
            </text>
          </g>

          <!-- Vertical Gridlines & X Ticks -->
          <g v-for="idx in xLabelIndices" :key="idx">
            <line
              :x1="pts[idx]!.x"
              :y1="PAD_T"
              :x2="pts[idx]!.x"
              :y2="PAD_T + PLOT_H"
              class="mt-grid-v"
            />
            <text
              :x="pts[idx]!.x"
              :y="H - 6"
              text-anchor="middle"
              class="mt-axis-text"
            >
              {{ pts[idx]!.sec }}
            </text>
          </g>

          <!-- Y Axis Title -->
          <text
            :x="12"
            :y="PAD_T + PLOT_H / 2"
            text-anchor="middle"
            :transform="`rotate(-90 12 ${PAD_T + PLOT_H / 2})`"
            class="mt-axis-title"
          >
            Words per Minute
          </text>

          <!-- Raw WPM Line (Subtle Slate) -->
          <path
            v-if="rawPath"
            :d="rawPath"
            fill="none"
            stroke="#64748b"
            stroke-width="2"
            stroke-linecap="round"
            opacity="0.7"
          />

          <!-- WPM Area & Primary Curve -->
          <path v-if="areaPath" :d="areaPath" fill="url(#mtWpmArea)" />
          <path
            v-if="wpmPath"
            :d="wpmPath"
            fill="none"
            stroke="#facc15"
            stroke-width="2.4"
            stroke-linecap="round"
          />

          <!-- WPM Dots -->
          <circle
            v-for="(p, i) in pts"
            :key="`dot-${i}`"
            :cx="p.x"
            :cy="p.y"
            r="2.4"
            fill="#facc15"
          />

          <!-- Error Markers (Red Crosses at Top) -->
          <g v-for="(ep, i) in errorMarkers" :key="`err-${i}`">
            <text
              :x="ep.x"
              :y="PAD_T - 4"
              text-anchor="middle"
              class="mt-err-mark"
            >
              ×
            </text>
          </g>
        </svg>
        </div>
      </div>
    </div>

    <!-- Bottom Metadata Row (Monkeytype style) -->
    <div class="mt-meta-row">
      <div class="mt-meta-item">
        <span class="mt-meta-label">test type</span>
        <strong class="mt-meta-val accent">{{ testTypeLabel }}</strong>
        <span class="mt-meta-sub">{{ heroName }}</span>
      </div>

      <div class="mt-meta-item">
        <span class="mt-meta-label">raw</span>
        <strong class="mt-meta-val">{{ rawWpm }}</strong>
        <span class="mt-meta-sub">wpm</span>
      </div>

      <div class="mt-meta-item">
        <span class="mt-meta-label">characters</span>
        <strong class="mt-meta-val">{{ correctChars }}/{{ incorrectChars }}</strong>
        <span class="mt-meta-sub">correct / miss</span>
      </div>

      <div class="mt-meta-item">
        <span class="mt-meta-label">consistency</span>
        <strong class="mt-meta-val">{{ consistency }}%</strong>
        <span class="mt-meta-sub">pace stability</span>
      </div>

      <div class="mt-meta-item">
        <span class="mt-meta-label">battle</span>
        <strong class="mt-meta-val">{{ totalDamage.toLocaleString() }} dmg</strong>
        <span class="mt-meta-sub">{{ defeated }} defeated • {{ bestCombo }} combo</span>
      </div>

      <div class="mt-meta-item">
        <span class="mt-meta-label">time</span>
        <strong class="mt-meta-val">{{ elapsedSec }}s</strong>
        <span class="mt-meta-sub">session</span>
      </div>
    </div>

    <!-- Clean Minimal Action Bar -->
    <div class="mt-actions">
      <button type="button" class="mt-restart-btn" @click="emit('playAgain')">
        <span aria-hidden="true">↻</span>
        <span>{{ onlineResult ? 'Rematch' : 'Play Again' }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.mt-online-banner {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 14px;
}

.mt-online-badge {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: 0.14em;
}

.mt-online-banner.victory .mt-online-badge {
  color: #facc15;
}

.mt-online-banner.defeat .mt-online-badge {
  color: #fb7185;
}

.mt-online-opp {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.78rem;
  color: #94a3b8;
}

.mt-result {
  flex: 1;
  width: 100%;
  padding: 20px 14px 18px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 28px;
  animation: mt-fade-in 200ms ease-out forwards;
}

.mt-result-main {
  display: grid;
  grid-template-columns: 142px minmax(0, 1fr);
  gap: 24px;
  align-items: center;
}

.mt-big-stats {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.mt-big-group {
  display: flex;
  flex-direction: column;
  line-height: 1;
}

.mt-big-label {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.2rem;
  font-weight: 500;
  color: #94a3b8;
  margin-bottom: 5px;
}

.mt-big-num {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 3.2rem;
  font-weight: 700;
  color: #facc15;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.mt-chart-col {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.mt-chart-legend {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 14px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.68rem;
  color: #94a3b8;
  padding-right: 14px;
}

.leg-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.leg-dot {
  width: 10px;
  height: 2.5px;
  border-radius: 2px;
}

.leg-dot.wpm {
  background: #facc15;
}

.leg-dot.raw {
  background: #64748b;
}

.leg-x {
  color: #fb7185;
  font-style: normal;
  font-weight: 700;
  font-size: 0.82rem;
  line-height: 1;
}

.mt-chart-box {
  width: 100%;
  height: 235px;
}

.mt-chart-svg {
  width: 100%;
  height: 100%;
  display: block;
}

.mt-grid {
  stroke: rgba(148, 163, 184, 0.12);
  stroke-width: 1;
}

.mt-grid-v {
  stroke: rgba(148, 163, 184, 0.08);
  stroke-width: 1;
}

.mt-axis-text {
  fill: #64748b;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 10px;
}

.mt-axis-title {
  fill: #475569;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 10px;
}

.mt-err-mark {
  fill: #fb7185;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 13px;
  font-weight: 700;
}

.mt-meta-row {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 16px;
  padding-top: 4px;
}

.mt-meta-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.mt-meta-label {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.78rem;
  color: #64748b;
}

.mt-meta-val {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 1.28rem;
  font-weight: 700;
  color: #facc15;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}

.mt-meta-val.accent {
  font-size: 1.1rem;
}

.mt-meta-sub {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.7rem;
  color: #64748b;
}

.mt-actions {
  display: flex;
  justify-content: center;
  padding-top: 8px;
}

.mt-restart-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 26px;
  border-radius: 8px;
  border: 1px solid rgba(148, 163, 184, 0.22);
  background: rgba(15, 23, 42, 0.6);
  color: #cbd5e1;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: color 140ms ease, border-color 140ms ease, background-color 140ms ease;
}

.mt-restart-btn:hover {
  color: #facc15;
  border-color: rgba(250, 204, 21, 0.5);
  background: rgba(30, 41, 59, 0.78);
}

@keyframes mt-fade-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 900px) {
  .mt-result-main {
    grid-template-columns: 1fr;
  }
  .mt-big-stats {
    flex-direction: row;
    gap: 32px;
  }
  .mt-meta-row {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .mt-meta-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
