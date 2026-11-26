<script setup lang="ts">
import { computed } from 'vue'

export interface TypingSample {
  wpm: number
  errors: number
}

const props = defineProps<{
  samples: TypingSample[]
  avgWpm: number
  peakWpm: number
  isFever: boolean
  isActive: boolean
}>()

const WIDTH = 220
const HEIGHT = 128
const PAD_L = 4
const PAD_R = 8
const PAD_TOP = 14
const PAD_BOTTOM = 10
const PLOT_W = WIDTH - PAD_L - PAD_R
const PLOT_H = HEIGHT - PAD_TOP - PAD_BOTTOM
const MAX_POINTS = 36

const maxScale = computed(() => {
  const peak = Math.max(
    props.peakWpm,
    props.avgWpm,
    ...props.samples.map((s) => s.wpm),
    40,
  )
  return Math.ceil(peak / 20) * 20
})

interface PlotPoint {
  x: number
  y: number
  wpm: number
  errors: number
}

const points = computed<PlotPoint[]>(() => {
  const list = props.samples.slice(-MAX_POINTS)
  if (list.length === 0) return []

  const stepX = PLOT_W / (MAX_POINTS - 1)
  const startX = PAD_L

  return list.map((sample, i) => {
    const prev = list[i - 1]?.wpm ?? sample.wpm
    const next = list[i + 1]?.wpm ?? sample.wpm
    const smoothed = prev * 0.22 + sample.wpm * 0.56 + next * 0.22
    const ratio = Math.min(1, Math.max(0, smoothed / maxScale.value))
    return {
      x: Number((startX + i * stepX).toFixed(1)),
      y: Number((PAD_TOP + PLOT_H * (1 - ratio)).toFixed(1)),
      wpm: sample.wpm,
      errors: sample.errors,
    }
  })
})

function buildSmoothPath(pts: PlotPoint[]): string {
  if (pts.length === 0) return ''
  if (pts.length === 1) return `M ${pts[0]!.x} ${pts[0]!.y}`

  let d = `M ${pts[0]!.x} ${pts[0]!.y}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i]!
    const p1 = pts[i + 1]!
    const midX = ((p0.x + p1.x) / 2).toFixed(1)
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`
  }
  return d
}

const linePath = computed(() => buildSmoothPath(points.value))

const areaPath = computed(() => {
  const pts = points.value
  if (pts.length < 2) return ''
  const first = pts[0]!
  const last = pts[pts.length - 1]!
  const baseY = HEIGHT - PAD_BOTTOM
  return `${linePath.value} L ${last.x} ${baseY} L ${first.x} ${baseY} Z`
})

const avgLineY = computed(() => {
  if (props.avgWpm <= 0) return null
  const ratio = Math.min(1, Math.max(0, props.avgWpm / maxScale.value))
  return Number((PAD_TOP + PLOT_H * (1 - ratio)).toFixed(1))
})

const latestPoint = computed(() => {
  const pts = points.value
  return pts.length > 0 ? pts[pts.length - 1]! : null
})

const errorPoints = computed(() => points.value.filter((p) => p.errors > 0))
const totalErrors = computed(() => props.samples.reduce((sum, s) => sum + s.errors, 0))
</script>

<template>
  <div class="live-graph-card" :class="{ 'is-fever': isFever }">
    <div class="graph-header">
      <div class="graph-title-wrap">
        <span class="live-dot" :class="{ active: isActive, fever: isFever }" />
        <span class="hud-label">LIVE WPM</span>
      </div>
      <span class="graph-instant-val" :class="{ 'fever-val': isFever }">
        {{ latestPoint ? latestPoint.wpm : 0 }}
        <small>wpm</small>
      </span>
    </div>

    <div class="graph-canvas-wrap">
      <svg
        class="graph-svg"
        :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
        preserveAspectRatio="xMidYMid meet"
        aria-label="Real-time typing speed graph"
      >
        <defs>
          <linearGradient id="liveWpmArea" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" :stop-color="isFever ? '#fde047' : '#38bdf8'" stop-opacity="0.18" />
            <stop offset="100%" :stop-color="isFever ? '#fde047' : '#38bdf8'" stop-opacity="0.0" />
          </linearGradient>
        </defs>

        <!-- Minimal Baseline & Mid Guide -->
        <line
          :x1="PAD_L"
          :y1="PAD_TOP + PLOT_H / 2"
          :x2="WIDTH - PAD_R"
          :y2="PAD_TOP + PLOT_H / 2"
          class="grid-line-faint"
        />
        <line
          :x1="PAD_L"
          :y1="HEIGHT - PAD_BOTTOM"
          :x2="WIDTH - PAD_R"
          :y2="HEIGHT - PAD_BOTTOM"
          class="grid-line"
        />

        <!-- Average WPM Reference -->
        <line
          v-if="avgLineY !== null"
          :x1="PAD_L"
          :y1="avgLineY"
          :x2="WIDTH - PAD_R"
          :y2="avgLineY"
          class="avg-line"
        />

        <!-- Area Fill -->
        <path v-if="areaPath" :d="areaPath" fill="url(#liveWpmArea)" />

        <!-- Speed Line -->
        <path
          v-if="linePath"
          :d="linePath"
          fill="none"
          :stroke="isFever ? '#fde047' : '#38bdf8'"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="speed-line"
        />

        <!-- Subtle Error Pips along top edge -->
        <circle
          v-for="(pt, idx) in errorPoints"
          :key="idx"
          :cx="pt.x"
          :cy="PAD_TOP - 5"
          r="1.8"
          fill="#fb7185"
          opacity="0.85"
        />

        <!-- Live Head Dot + Soft Halo -->
        <g v-if="latestPoint">
          <circle
            :cx="latestPoint.x"
            :cy="latestPoint.y"
            r="5.5"
            :fill="isFever ? '#fde047' : '#38bdf8'"
            opacity="0.22"
          />
          <circle
            :cx="latestPoint.x"
            :cy="latestPoint.y"
            r="2.6"
            :fill="isFever ? '#fef08a' : '#e0f2fe'"
            :stroke="isFever ? '#f59e0b' : '#38bdf8'"
            stroke-width="1.3"
          />
        </g>
      </svg>

      <span class="graph-max-label" aria-hidden="true">{{ maxScale }}</span>
    </div>

    <div class="graph-footer">
      <span class="graph-stat">AVG <strong>{{ avgWpm }}</strong></span>
      <span class="graph-stat">PEAK <strong>{{ peakWpm }}</strong></span>
      <span class="graph-stat err">MISS <strong>{{ totalErrors }}</strong></span>
    </div>
  </div>
</template>

<style scoped>
.live-graph-card {
  flex: 1;
  height: 100%;
  padding: 6px 2px 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.graph-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.graph-title-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: #475569;
  transition: background-color 180ms ease;
}

.live-dot.active {
  background: #38bdf8;
  box-shadow: 0 0 6px rgba(56, 189, 248, 0.75);
  animation: pulse-dot 1.4s ease-in-out infinite;
}

.live-dot.fever {
  background: #fde047;
  box-shadow: 0 0 8px rgba(250, 204, 21, 0.85);
}

.graph-instant-val {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.9rem;
  font-weight: 700;
  color: #cbd5e1;
  font-variant-numeric: tabular-nums;
}

.graph-instant-val small {
  font-size: 0.64rem;
  font-weight: 500;
  color: #64748b;
  margin-left: 2px;
}

.graph-instant-val.fever-val {
  color: #fde047;
}

.graph-canvas-wrap {
  position: relative;
  flex: 1;
  min-height: 112px;
  background: transparent;
  overflow: hidden;
  display: flex;
  align-items: center;
}

.graph-svg {
  width: 100%;
  height: 100%;
  display: block;
}

.grid-line {
  stroke: rgba(148, 163, 184, 0.16);
  stroke-width: 0.8;
}

.grid-line-faint {
  stroke: rgba(148, 163, 184, 0.07);
  stroke-width: 0.8;
}

.avg-line {
  stroke: rgba(148, 163, 184, 0.28);
  stroke-width: 0.9;
  stroke-dasharray: 2.5 3.5;
}

.speed-line {
  filter: drop-shadow(0 0 3px rgba(56, 189, 248, 0.3));
}

.live-graph-card.is-fever .speed-line {
  filter: drop-shadow(0 0 4px rgba(250, 204, 21, 0.45));
}

.graph-max-label {
  position: absolute;
  top: 2px;
  left: 4px;
  pointer-events: none;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.56rem;
  font-weight: 600;
  color: rgba(148, 163, 184, 0.4);
  font-variant-numeric: tabular-nums;
}

.graph-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.66rem;
  color: #64748b;
  letter-spacing: 0.04em;
  padding-top: 2px;
}

.graph-stat strong {
  color: #cbd5e1;
  font-weight: 700;
  margin-left: 2px;
  font-variant-numeric: tabular-nums;
}

.graph-stat.err strong {
  color: #fb7185;
}

@keyframes pulse-dot {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.3);
    opacity: 0.65;
  }
}
</style>
