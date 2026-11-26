<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import FighterCharacter, { type HeroId } from './components/FighterCharacter.vue'
import EnemyTarget from './components/EnemyTarget.vue'
import LiveKeymap from './components/LiveKeymap.vue'
import LiveTypingGraph, { type TypingSample } from './components/LiveTypingGraph.vue'
import RunResultScreen, { type RunChartSample } from './components/RunResultScreen.vue'
import { useOnlineMatch } from './composables/useOnlineMatch'
import { getEnemyForStage } from './data/enemies'
import {
  generateWordBatch,
  pickRandomQuote,
  type TypingMode,
  type WordDifficulty,
} from './data/words'
import {
  playFinisherSfx,
  playHitSfx,
  playMissSfx,
  playStageClearSfx,
} from './utils/sound'

interface FloatingText {
  id: number
  text: string
  kind: 'light' | 'heavy' | 'crit' | 'miss'
  offsetX: number
}

interface HitSpark {
  id: number
  tx: number
  ty: number
  color: string
  size: number
}

const FEVER_THRESHOLD = 20
const INITIAL_WORDS = 36

const HERO_OPTIONS: ReadonlyArray<{
  id: HeroId
  short: string
  name: string
  role: string
}> = [
  { id: 'ronin', short: 'Ronin', name: 'Shadow Ronin', role: 'Melee • Iai Cross-Slash' },
  { id: 'gunslinger', short: 'Gunslinger', name: 'Viper Gunslinger', role: 'Ranged • Railgun Burst' },
  { id: 'archer', short: 'Archer', name: 'Sylvan Archer', role: 'Ranged • Triple Volley' },
]

const SETTINGS_STORAGE_KEY = 'typing-fight:settings:v1'

interface SavedSettings {
  heroId: HeroId
  typingMode: TypingMode
  punctuationEnabled: boolean
  numbersEnabled: boolean
  timeLimitSec: number
  wordLimitCount: number
  customTextInput: string
  soundEnabled: boolean
  showKeymap: boolean
  isOnlineMode: boolean
}

function loadSavedSettings(): Partial<SavedSettings> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Partial<SavedSettings>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

const saved = loadSavedSettings()
const validHeroes: readonly HeroId[] = ['ronin', 'gunslinger', 'archer']
const validModes: readonly TypingMode[] = ['endless', 'time', 'words', 'quote', 'custom']

const heroId = ref<HeroId>(
  saved.heroId && validHeroes.includes(saved.heroId) ? saved.heroId : 'ronin',
)
const difficulty = ref<WordDifficulty>('adaptive')
const typingMode = ref<TypingMode>(
  saved.typingMode && validModes.includes(saved.typingMode) ? saved.typingMode : 'endless',
)
const punctuationEnabled = ref(Boolean(saved.punctuationEnabled))
const numbersEnabled = ref(Boolean(saved.numbersEnabled))
const TIME_PRESETS = [15, 30, 60, 120] as const
const WORD_PRESETS = [10, 25, 50, 100] as const

const timeLimitSec = ref<number>(
  typeof saved.timeLimitSec === 'number' && saved.timeLimitSec >= 5 && saved.timeLimitSec <= 3600
    ? saved.timeLimitSec
    : 30,
)
const wordLimitCount = ref<number>(
  typeof saved.wordLimitCount === 'number' && saved.wordLimitCount >= 3 && saved.wordLimitCount <= 500
    ? saved.wordLimitCount
    : 25,
)
const isEditingLimit = ref(false)
const customLimitInput = ref('')
const customLimitInputRef = ref<HTMLInputElement | null>(null)
const customTextInput = ref(
  typeof saved.customTextInput === 'string' && saved.customTextInput.trim().length > 0
    ? saved.customTextInput
    : 'Every keystroke sharpens your blade. Strike fast, stay accurate, and defeat the boss!',
)
const isEditingCustom = ref(false)
const isRunFinished = ref(false)
const timeRemainingSec = ref(timeLimitSec.value)
const totalDamageDealt = ref(0)
const enemiesDefeated = ref(0)
const lastQuoteText = ref('')

const soundEnabled = ref(saved.soundEnabled !== undefined ? Boolean(saved.soundEnabled) : true)
const showKeymap = ref(saved.showKeymap !== undefined ? Boolean(saved.showKeymap) : true)
const pressedKey = ref('')
const pressedOk = ref(true)
const isCapsLock = ref(false)
const isThaiLayout = ref(false)

const stage = ref(1)
const enemy = ref(getEnemyForStage(1))
const enemyHp = ref(enemy.value.maxHp)

const recentWords = ref<string[]>([])
const wordQueue = ref<string[]>([])
const wordInputs = ref<string[]>([])
const activeWordIndex = ref(0)
const scrollOffsetPx = ref(0)
const isCaretIdle = ref(true)
const monkeyInnerRef = ref<HTMLElement | null>(null)
const caretRef = ref<HTMLElement | null>(null)

const combo = ref(0)
const maxCombo = ref(0)
const wordsCleared = ref(0)

const correctChars = ref(0)
const totalChars = ref(0)
const startTimeMs = ref<number | null>(null)
const nowMs = ref(Date.now())

const attackState = ref<'idle' | 'light' | 'heavy'>('idle')
const slashStep = ref(0)
const enemyHitState = ref<'idle' | 'light' | 'heavy' | 'defeated'>('idle')
const oppAttackState = ref<'idle' | 'light' | 'heavy'>('idle')
const oppSlashStep = ref(0)
const myFloatingTexts = ref<FloatingText[]>([])
const joinCodeInput = ref('')
const copiedRoom = ref(false)
let oppAttackTimer: number | undefined

const online = useOnlineMatch({
  onMatchStart: (words) => {
    resetRunStatsOnly()
    wordQueue.value = words
    wordInputs.value = Array.from({ length: words.length }, () => '')
    activeWordIndex.value = 0
    scrollOffsetPx.value = 0
    caretCurrent.initialized = false
    startTimeMs.value = Date.now()
    nowMs.value = startTimeMs.value
    void nextTick(updateCaretAndScroll)
  },
  onOpponentHit: ({ dmg, isHeavy, isFever: oppFever }) => {
    window.clearTimeout(oppAttackTimer)
    oppSlashStep.value += 1
    oppAttackState.value = isHeavy ? 'heavy' : 'light'
    const kind: FloatingText['kind'] = oppFever ? 'crit' : isHeavy ? 'heavy' : 'light'
    const id = nextFloatId++
    myFloatingTexts.value.push({
      id,
      text: `-${dmg}`,
      kind,
      offsetX: Math.round((Math.random() - 0.5) * 34),
    })
    setTimeout(() => {
      myFloatingTexts.value = myFloatingTexts.value.filter((item) => item.id !== id)
    }, 680)
    oppAttackTimer = window.setTimeout(() => {
      oppAttackState.value = 'idle'
    }, isHeavy ? 180 : 115)
  },
  onMatchOver: () => {
    finishRun()
  },
})

if (saved.isOnlineMode) {
  online.isOnlineMode.value = true
  online.onlinePhase.value = 'lobby'
}

watch(
  [
    heroId,
    typingMode,
    punctuationEnabled,
    numbersEnabled,
    timeLimitSec,
    wordLimitCount,
    customTextInput,
    soundEnabled,
    showKeymap,
    online.isOnlineMode,
  ],
  () => {
    try {
      const payload: SavedSettings = {
        heroId: heroId.value,
        typingMode: typingMode.value,
        punctuationEnabled: punctuationEnabled.value,
        numbersEnabled: numbersEnabled.value,
        timeLimitSec: timeLimitSec.value,
        wordLimitCount: wordLimitCount.value,
        customTextInput: customTextInput.value,
        soundEnabled: soundEnabled.value,
        showKeymap: showKeymap.value,
        isOnlineMode: online.isOnlineMode.value,
      }
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage quota or private mode errors
    }
  },
)

function selectHero(id: HeroId) {
  heroId.value = id
  online.syncHero(id)
}

function switchOnlineMode(enableOnline: boolean) {
  if (online.isOnlineMode.value === enableOnline) return
  online.isOnlineMode.value = enableOnline
  if (enableOnline) {
    isRunFinished.value = false
    online.onlinePhase.value = 'lobby'
  } else {
    online.leaveRoom()
    resetRun()
  }
}

async function copyRoomCode() {
  if (!online.roomCode.value) return
  try {
    await navigator.clipboard.writeText(online.roomCode.value)
    copiedRoom.value = true
    setTimeout(() => {
      copiedRoom.value = false
    }, 1500)
  } catch {
    // ignore clipboard failures
  }
}
const isStumbled = ref(false)
const typoFlash = ref(false)
const stageShake = ref(false)
const isTransitioningEnemy = ref(false)
const stageClearText = ref('')
const floatingTexts = ref<FloatingText[]>([])
const sparks = ref<HitSpark[]>([])
const projectiles = ref<Projectile[]>([])
const roninSlashes = ref<RoninSlash[]>([])
const typingSamples = ref<TypingSample[]>([])
const runChartSamples = ref<RunChartSample[]>([])
const peakWpm = ref(0)

let recentCorrectTimestamps: number[] = []
let pendingTickErrors = 0
let pendingChartErrors = 0
let lastSampleAt = 0
let lastChartSec = 0

interface Projectile {
  id: number
  hero: 'gunslinger' | 'archer'
  kind: 'light' | 'heavy'
  isFever: boolean
  offsetY: number
  dy: number
  angle: number
  duration: number
  scale: number
}

interface RoninSlash {
  id: number
  angle: number
  offsetX: number
  offsetY: number
  scale: number
  isFever: boolean
  isHeavy: boolean
  delay: number
  variant: 'arc' | 'thrust'
}

let nextFloatId = 1
let nextSparkId = 1
let nextProjectileId = 1
let nextSlashId = 1
let attackTimer: number | undefined
let enemyTimer: number | undefined
let shakeTimer: number | undefined
let stumbleTimer: number | undefined
let idleCaretTimer: number | undefined
let keymapTimer: number | undefined
let wpmTicker: number | undefined

const activeHeroName = computed(
  () => HERO_OPTIONS.find((h) => h.id === heroId.value)?.name ?? 'Shadow Ronin',
)
const currentLightDmg = computed(() => calculateDamage(false))
const currentHeavyDmg = computed(() => calculateDamage(true))
const activeWord = computed(() => wordQueue.value[activeWordIndex.value] ?? '')
const currentInput = computed(() => wordInputs.value[activeWordIndex.value] ?? '')
const typedIndex = computed(() => currentInput.value.length)
const nextExpectedKey = computed(() => {
  const word = activeWord.value
  if (!word) return ''
  return typedIndex.value >= word.length ? ' ' : (word[typedIndex.value] ?? '')
})
const isFever = computed(() => combo.value >= FEVER_THRESHOLD)

const feverProgress = computed(() =>
  Math.min(100, Math.round((combo.value / FEVER_THRESHOLD) * 100)),
)

const accuracy = computed(() => {
  if (totalChars.value === 0) return 100
  return Math.round((correctChars.value / totalChars.value) * 100)
})

const wpm = computed(() => {
  if (!startTimeMs.value || correctChars.value === 0) return 0
  const elapsedMin = Math.max(0.05, (nowMs.value - startTimeMs.value) / 60000)
  return Math.round(correctChars.value / 5 / elapsedMin)
})

const rawWpm = computed(() => {
  if (!startTimeMs.value || totalChars.value === 0) return 0
  const elapsedMin = Math.max(0.05, (nowMs.value - startTimeMs.value) / 60000)
  return Math.round(totalChars.value / 5 / elapsedMin)
})

const incorrectChars = computed(() => Math.max(0, totalChars.value - correctChars.value))

const elapsedSec = computed(() => {
  if (!startTimeMs.value) return 0
  return Math.max(1, Math.round((nowMs.value - startTimeMs.value) / 1000))
})

const consistency = computed(() => {
  const vals = runChartSamples.value.map((s) => s.rawWpm).filter((v) => v > 0)
  if (vals.length < 2) return 100
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length
  if (mean <= 0) return 100
  const variance = vals.reduce((sum, v) => sum + (v - mean) ** 2, 0) / vals.length
  const cv = Math.sqrt(variance) / mean
  return Math.max(0, Math.min(100, Math.round((1 - cv) * 100)))
})

const testTypeLabel = computed(() => {
  if (typingMode.value === 'time') return `time ${timeLimitSec.value}`
  if (typingMode.value === 'words') return `words ${wordLimitCount.value}`
  return typingMode.value
})

function generateWords(count: number, capitalizeFirst = false): string[] {
  const batch = generateWordBatch(
    count,
    {
      difficulty: difficulty.value,
      stage: stage.value,
      punctuation: punctuationEnabled.value,
      numbers: numbersEnabled.value,
    },
    recentWords.value,
    capitalizeFirst,
  )
  recentWords.value = [...recentWords.value.slice(-14), ...batch].slice(-18)
  return batch
}

function initWordQueue() {
  recentWords.value = []
  isRunFinished.value = false
  timeRemainingSec.value = timeLimitSec.value

  if (typingMode.value === 'words') {
    wordQueue.value = generateWords(wordLimitCount.value, true)
  } else if (typingMode.value === 'quote') {
    const tokens = pickRandomQuote(lastQuoteText.value)
    lastQuoteText.value = tokens.join(' ')
    wordQueue.value = tokens
  } else if (typingMode.value === 'custom') {
    const tokens = customTextInput.value.trim().split(/\s+/).filter(Boolean)
    wordQueue.value = tokens.length > 0 ? tokens : ['custom', 'text', 'ready']
  } else {
    wordQueue.value = generateWords(INITIAL_WORDS, true)
  }

  wordInputs.value = Array.from({ length: wordQueue.value.length }, () => '')
  activeWordIndex.value = 0
  scrollOffsetPx.value = 0
  caretCurrent.initialized = false
  void nextTick(updateCaretAndScroll)
}

const caretTarget = { x: 0, y: 0 }
const caretCurrent = { x: 0, y: 0, initialized: false }
let caretRafId = 0
let caretLastTs = 0

function tickCaret(now: number) {
  const caretEl = caretRef.value
  if (!caretEl) {
    caretRafId = 0
    return
  }
  const dt = caretLastTs ? Math.min(0.05, (now - caretLastTs) / 1000) : 0.016
  caretLastTs = now

  // Frame-rate independent exponential smoothing for buttery Monkeytype glide
  const alpha = 1 - Math.exp(-dt * 28)
  const dx = caretTarget.x - caretCurrent.x
  const dy = caretTarget.y - caretCurrent.y

  if (Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15) {
    caretCurrent.x = caretTarget.x
    caretCurrent.y = caretTarget.y
    caretEl.style.transform = `translate3d(${caretCurrent.x.toFixed(2)}px, ${caretCurrent.y.toFixed(2)}px, 0)`
    caretRafId = 0
    caretLastTs = 0
    return
  }

  caretCurrent.x += dx * alpha
  caretCurrent.y += dy * alpha
  caretEl.style.transform = `translate3d(${caretCurrent.x.toFixed(2)}px, ${caretCurrent.y.toFixed(2)}px, 0)`
  caretRafId = window.requestAnimationFrame(tickCaret)
}

function moveCaretTo(x: number, y: number, h: number) {
  const caretEl = caretRef.value
  if (!caretEl) return
  caretEl.style.height = `${h}px`
  caretTarget.x = x
  caretTarget.y = y

  if (!caretCurrent.initialized) {
    caretCurrent.x = x
    caretCurrent.y = y
    caretCurrent.initialized = true
    caretEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`
    return
  }

  if (!caretRafId) {
    caretLastTs = performance.now()
    caretRafId = window.requestAnimationFrame(tickCaret)
  }
}

function updateCaretAndScroll(
  wordIdx = activeWordIndex.value,
  charIdx = typedIndex.value,
) {
  const container = monkeyInnerRef.value
  const caretEl = caretRef.value
  if (!container) return

  const tokens = container.children
  // children[0] is .smooth-caret, word tokens start at index 1
  const firstEl = tokens[1] as HTMLElement | undefined
  const activeEl = tokens[wordIdx + 1] as HTMLElement | undefined
  if (!firstEl || !activeEl) return

  const letters = activeEl.children
  if (caretEl) {
    if (charIdx < letters.length) {
      const target = letters[charIdx] as HTMLElement
      const x = target.offsetLeft - 1.5
      const y = target.offsetTop + Math.round(target.offsetHeight * 0.14)
      moveCaretTo(x, y, Math.round(target.offsetHeight * 0.72))
    } else if (letters.length > 0) {
      const last = letters[letters.length - 1] as HTMLElement
      const x = last.offsetLeft + last.offsetWidth + 1
      const y = last.offsetTop + Math.round(last.offsetHeight * 0.14)
      moveCaretTo(x, y, Math.round(last.offsetHeight * 0.72))
    }
  }

  const lineHeight = activeEl.offsetHeight || 36
  const relativeTop = activeEl.offsetTop - firstEl.offsetTop
  const nextScroll = relativeTop > lineHeight * 1.4 ? Math.max(0, relativeTop - lineHeight) : 0
  if (nextScroll !== scrollOffsetPx.value) {
    scrollOffsetPx.value = nextScroll
    container.style.transform = `translate3d(0, -${nextScroll}px, 0)`
  }
}

function markTypingActive() {
  isCaretIdle.value = false
  window.clearTimeout(idleCaretTimer)
  idleCaretTimer = window.setTimeout(() => {
    isCaretIdle.value = true
  }, 500)
}

function finishRun() {
  if (isRunFinished.value) return
  nowMs.value = Date.now()
  if (startTimeMs.value) {
    const sec = Math.max(1, Math.round((nowMs.value - startTimeMs.value) / 1000))
    const last = runChartSamples.value[runChartSamples.value.length - 1]
    if (!last || last.sec < sec) {
      const cutoff = nowMs.value - 2500
      const recent = recentCorrectTimestamps.filter((ts) => ts >= cutoff)
      const burst = Math.round((recent.length / 5) * (60000 / Math.max(600, Math.min(2500, nowMs.value - startTimeMs.value))))
      runChartSamples.value = [
        ...runChartSamples.value,
        { sec, wpm: wpm.value, rawWpm: burst, errors: pendingChartErrors },
      ]
      pendingChartErrors = 0
    }
  }
  isRunFinished.value = true
}

function advanceWord() {
  const isFixedMode =
    typingMode.value === 'words' ||
    typingMode.value === 'quote' ||
    typingMode.value === 'custom'

  if (isFixedMode && activeWordIndex.value >= wordQueue.value.length - 1) {
    finishRun()
    return
  }

  activeWordIndex.value += 1
  updateCaretAndScroll(activeWordIndex.value, 0)

  if (!isFixedMode && wordQueue.value.length - activeWordIndex.value < 20) {
    const more = generateWords(18, false)
    wordQueue.value = [...wordQueue.value, ...more]
    wordInputs.value = [...wordInputs.value, ...more.map(() => '')]
  }
}

function addFloatingText(text: string, kind: FloatingText['kind']) {
  const id = nextFloatId++
  const offsetX = Math.round((Math.random() - 0.5) * 44)
  floatingTexts.value.push({ id, text, kind, offsetX })
  setTimeout(() => {
    floatingTexts.value = floatingTexts.value.filter((item) => item.id !== id)
  }, 680)
}

function spawnSparks(count: number, palette: readonly string[]) {
  const created: HitSpark[] = []
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5
    const dist = 28 + Math.random() * 44
    created.push({
      id: nextSparkId++,
      tx: Math.round(Math.cos(angle) * dist),
      ty: Math.round(Math.sin(angle) * dist),
      color: palette[i % palette.length] ?? '#38bdf8',
      size: count >= 7 ? 7 : 5,
    })
  }
  sparks.value = [...sparks.value.slice(-18), ...created]
  const ids = new Set(created.map((s) => s.id))
  setTimeout(() => {
    sparks.value = sparks.value.filter((s) => !ids.has(s.id))
  }, 340)
}

function spawnProjectiles(kind: 'light' | 'heavy') {
  if (heroId.value !== 'gunslinger' && heroId.value !== 'archer') return

  const hero = heroId.value
  const created: Projectile[] = []

  const pushShot = (baseAngle: number, offsetY: number, scale: number, duration: number) => {
    const angle = Number((baseAngle + (Math.random() - 0.5) * 3.2).toFixed(2))
    const dy = Math.round(Math.tan((angle * Math.PI) / 180) * 210)
    created.push({
      id: nextProjectileId++,
      hero,
      kind,
      isFever: isFever.value,
      offsetY: Number(offsetY.toFixed(1)),
      dy,
      angle,
      duration,
      scale,
    })
  }

  if (hero === 'gunslinger') {
    if (kind === 'heavy') {
      pushShot(-4.2, -3 + (Math.random() - 0.5) * 4, 1.0, 150)
      pushShot(0.4, (Math.random() - 0.5) * 4, 1.25, 165)
      pushShot(4.5, 3 + (Math.random() - 0.5) * 4, 0.98, 155)
    } else {
      pushShot(-1.2 + (Math.random() - 0.5) * 5.5, (Math.random() - 0.5) * 9, 0.92 + Math.random() * 0.2, 115 + Math.round(Math.random() * 25))
    }
  } else {
    if (kind === 'heavy') {
      pushShot(-7.5, -5 + (Math.random() - 0.5) * 4, 0.95, 155)
      pushShot(-0.5, (Math.random() - 0.5) * 4, 1.15, 165)
      pushShot(6.8, 5 + (Math.random() - 0.5) * 4, 0.95, 155)
    } else {
      pushShot(-1.4 + (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 10, 0.92 + Math.random() * 0.16, 135 + Math.round(Math.random() * 25))
    }
  }

  projectiles.value = [...projectiles.value.slice(-14), ...created]
  const ids = new Set(created.map((p) => p.id))
  const maxDur = Math.max(...created.map((p) => p.duration))
  setTimeout(() => {
    projectiles.value = projectiles.value.filter((p) => !ids.has(p.id))
  }, maxDur + 30)
}

function spawnRoninSlashes(kind: 'light' | 'heavy') {
  if (heroId.value !== 'ronin') return

  const created: RoninSlash[] = []
  const pushSlash = (
    angle: number,
    scale: number,
    delay: number,
    variant: 'arc' | 'thrust' = 'arc',
    jitter = 6,
  ) => {
    created.push({
      id: nextSlashId++,
      angle: Math.round(angle + (Math.random() - 0.5) * jitter),
      offsetX: Math.round((Math.random() - 0.5) * 14),
      offsetY: Math.round((Math.random() - 0.5) * 14),
      scale,
      isFever: isFever.value,
      isHeavy: kind === 'heavy',
      delay,
      variant,
    })
  }

  if (kind === 'heavy') {
    // Finisher: forward pierce + rapid directional Starburst flurry
    pushSlash(-4, 1.25, 0, 'thrust', 4)
    const starburstAngles = [38, -42, 12, -62, 54, -22]
    starburstAngles.forEach((ang, idx) => {
      pushSlash(ang, idx === 4 ? 1.35 : 1.18, (idx + 1) * 18, 'arc', 8)
    })
  } else {
    // Match the exact sword pose direction (pose-slash-0..5)
    const poseIdx = slashStep.value % 6
    if (poseIdx === 3) {
      // Forward piercing thrust (blade points straight ahead ~-4deg)
      pushSlash(-4, 1.22, 0, 'thrust', 4)
      pushSlash(-4, 0.96, 16, 'thrust', 5)
      if (isFever.value) {
        pushSlash(-2, 1.32, 30, 'thrust', 4)
      }
    } else {
      const poseAngleMap: Record<number, number> = {
        0: 36,   // Downward diagonal cleave
        1: -40,  // Upward rising slash
        2: 8,    // Reverse horizontal sweep
        4: 56,   // Aerial overhead drop-cleave
        5: -26,  // Low sweeping diagonal cut
      }
      const ang = poseAngleMap[poseIdx] ?? 32
      pushSlash(ang, 1.16 + Math.random() * 0.14, 0, 'arc', 6)
      // Tight parallel blade-wind echo in the same swing direction
      pushSlash(ang + (poseIdx % 2 === 0 ? 4 : -4), 0.92, 18, 'arc', 4)
      if (isFever.value) {
        pushSlash(ang - 3, 1.26, 32, 'arc', 5)
      }
    }
  }

  roninSlashes.value = [...roninSlashes.value.slice(-18), ...created]
  const ids = new Set(created.map((s) => s.id))
  const lifetime = kind === 'heavy' ? 380 : 240
  setTimeout(() => {
    roninSlashes.value = roninSlashes.value.filter((s) => !ids.has(s.id))
  }, lifetime)
}

function triggerAttackVisual(kind: 'light' | 'heavy') {
  window.clearTimeout(attackTimer)
  window.clearTimeout(enemyTimer)

  slashStep.value += 1
  attackState.value = kind
  spawnProjectiles(kind)
  spawnRoninSlashes(kind)
  if (enemyHitState.value !== 'defeated') {
    enemyHitState.value = kind
  }

  const heavyPalette =
    heroId.value === 'gunslinger'
      ? ['#fb7185', '#fb923c', '#fde047']
      : heroId.value === 'archer'
        ? ['#6ee7b7', '#34d399', '#fde047']
        : ['#fde047', '#fb923c', '#38bdf8']

  const lightPalette = isFever.value
    ? ['#fde047', '#facc15']
    : heroId.value === 'gunslinger'
      ? ['#fb923c', '#fb7185']
      : heroId.value === 'archer'
        ? ['#6ee7b7', '#34d399']
        : ['#38bdf8', '#e2e8f0']

  if (kind === 'heavy') {
    spawnSparks(7, heavyPalette)
    window.clearTimeout(shakeTimer)
    stageShake.value = true
    shakeTimer = window.setTimeout(() => {
      stageShake.value = false
    }, 140)
  } else {
    spawnSparks(3, lightPalette)
  }

  const holdMs =
    heroId.value === 'ronin'
      ? kind === 'heavy'
        ? 215
        : 135
      : heroId.value === 'gunslinger'
        ? kind === 'heavy'
          ? 185
          : 115
        : kind === 'heavy'
          ? 160
          : 95

  attackTimer = window.setTimeout(() => {
    attackState.value = 'idle'
  }, holdMs)

  enemyTimer = window.setTimeout(() => {
    if (enemyHitState.value !== 'defeated') {
      enemyHitState.value = 'idle'
    }
  }, kind === 'heavy' ? 165 : 95)
}

function calculateDamage(isFinisher: boolean): number {
  const base = isFinisher ? 24 : 8
  const wpmBonus = Math.floor(wpm.value / 15) * (isFinisher ? 4 : 1)
  const comboMultiplier = isFever.value ? 2 : 1 + Math.min(0.5, combo.value * 0.02)
  return Math.max(1, Math.round((base + wpmBonus) * comboMultiplier))
}

let clearToastTimer: number | undefined

function handleEnemyDefeated() {
  if (isTransitioningEnemy.value) return
  isTransitioningEnemy.value = true
  enemyHitState.value = 'defeated'
  spawnSparks(12, ['#fde047', '#34d399', '#38bdf8', '#fb7185'])

  enemiesDefeated.value += 1
  stageClearText.value = `STAGE ${stage.value} CLEAR!`
  playStageClearSfx(soundEnabled.value)

  window.clearTimeout(clearToastTimer)
  clearToastTimer = window.setTimeout(() => {
    stageClearText.value = ''
  }, 1100)

  setTimeout(() => {
    stage.value += 1
    enemy.value = getEnemyForStage(stage.value)
    enemyHp.value = enemy.value.maxHp
    enemyHitState.value = 'idle'
    isTransitioningEnemy.value = false
  }, 240)
}

function dealDamage(amount: number, isFinisher: boolean) {
  totalDamageDealt.value += amount
  if (isTransitioningEnemy.value) return

  if (online.isOnlineMode.value && online.onlinePhase.value === 'playing') {
    online.sendHit(amount, isFinisher, isFever.value, wpm.value, combo.value)
  } else if (Number.isFinite(enemy.value.maxHp)) {
    enemyHp.value = Math.max(0, enemyHp.value - amount)
  }

  const kind: FloatingText['kind'] = isFever.value
    ? 'crit'
    : isFinisher
      ? 'heavy'
      : 'light'
  const suffix = isFever.value ? ' CRIT!' : isFinisher ? '!' : ''
  addFloatingText(`-${amount}${suffix}`, kind)

  if (!online.isOnlineMode.value && Number.isFinite(enemy.value.maxHp) && enemyHp.value <= 0) {
    handleEnemyDefeated()
  }
}

function triggerMiss() {
  combo.value = 0
  pendingTickErrors += 1
  pendingChartErrors += 1
  isStumbled.value = true
  typoFlash.value = true
  playMissSfx(soundEnabled.value)
  addFloatingText('MISS', 'miss')

  window.clearTimeout(stumbleTimer)
  stumbleTimer = window.setTimeout(() => {
    isStumbled.value = false
    typoFlash.value = false
  }, 200)
}

function flashKeymap(key: string, ok: boolean) {
  pressedKey.value = key.toLowerCase()
  pressedOk.value = ok
  window.clearTimeout(keymapTimer)
  keymapTimer = window.setTimeout(() => {
    pressedKey.value = ''
  }, 130)
}

function handleKeyup(e: KeyboardEvent) {
  isCapsLock.value = e.getModifierState('CapsLock')
  if (e.key === 'Shift' || e.key === 'Alt' || e.key === 'Meta' || e.key === ' ') {
    void checkKeyboardLayout()
  }
}

function handleKeydown(e: KeyboardEvent) {
  isCapsLock.value = e.getModifierState('CapsLock')
  if (isEditingCustom.value || isEditingLimit.value) return
  if (online.isOnlineMode.value && online.onlinePhase.value !== 'playing') return
  const tag = (e.target as HTMLElement | null)?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA') return
  if (e.ctrlKey || e.metaKey || e.altKey) return

  if (e.key === 'Backspace') {
    if (isRunFinished.value) return
    e.preventDefault()
    markTypingActive()
    const cur = wordInputs.value[activeWordIndex.value] ?? ''
    if (cur.length > 0) {
      const nextLen = cur.length - 1
      wordInputs.value[activeWordIndex.value] = cur.slice(0, -1)
      typoFlash.value = false
      if (nextLen <= (wordQueue.value[activeWordIndex.value]?.length ?? 0)) {
        updateCaretAndScroll(activeWordIndex.value, nextLen)
      } else {
        void nextTick(() => updateCaretAndScroll())
      }
    } else if (activeWordIndex.value > 0) {
      const prevIdx = activeWordIndex.value - 1
      const prevWord = wordQueue.value[prevIdx] ?? ''
      const prevInput = wordInputs.value[prevIdx] ?? ''
      if (prevInput !== prevWord) {
        activeWordIndex.value = prevIdx
        typoFlash.value = false
        updateCaretAndScroll(prevIdx, prevInput.length)
      }
    }
    return
  }

  if (e.key.length !== 1) return

  const isThaiChar = /[\u0E00-\u0E7F]/.test(e.key)
  if (isThaiChar) {
    e.preventDefault()
    isThaiLayout.value = true
    return
  }

  if (isRunFinished.value) return

  const isSpace = e.key === ' '
  const isPrintableAscii = /^[\x21-\x7E]$/.test(e.key)
  if (!isSpace && !isPrintableAscii) {
    flashKeymap(e.key, false)
    return
  }

  isThaiLayout.value = false
  e.preventDefault()
  markTypingActive()

  const word = activeWord.value
  if (!word) return
  const cur = wordInputs.value[activeWordIndex.value] ?? ''

  if (isSpace) {
    if (cur.length === 0) {
      flashKeymap(' ', true)
      return
    }

    totalChars.value += 1
    if (cur === word) {
      flashKeymap(' ', true)
      correctChars.value += 1
      recentCorrectTimestamps.push(Date.now())
      combo.value += 1
      if (combo.value > maxCombo.value) maxCombo.value = combo.value
      wordsCleared.value += 1

      const dmg = calculateDamage(true)
      triggerAttackVisual('heavy')
      playFinisherSfx(soundEnabled.value, isFever.value, heroId.value)
      dealDamage(dmg, true)
    } else {
      flashKeymap(' ', false)
      triggerMiss()
    }
    advanceWord()
    return
  }

  // Cap overtyping at word.length + 6 so layout stays clean
  if (cur.length >= word.length + 6) return

  if (!startTimeMs.value) {
    startTimeMs.value = Date.now()
    nowMs.value = startTimeMs.value
  }

  const key = e.key
  const idx = cur.length
  const targetChar = word[idx]
  const nextLen = idx + 1
  if (nextLen <= word.length) {
    updateCaretAndScroll(activeWordIndex.value, nextLen)
  } else {
    void nextTick(() => updateCaretAndScroll())
  }
  wordInputs.value[activeWordIndex.value] = cur + key
  totalChars.value += 1

  if (targetChar !== undefined && key === targetChar) {
    flashKeymap(key, true)
    typoFlash.value = false
    correctChars.value += 1
    recentCorrectTimestamps.push(Date.now())
    combo.value += 1
    if (combo.value > maxCombo.value) {
      maxCombo.value = combo.value
    }

    const dmg = calculateDamage(false)
    triggerAttackVisual('light')
    playHitSfx(soundEnabled.value, isFever.value, combo.value, heroId.value)
    dealDamage(dmg, false)

    // Auto-complete on final character of fixed-length runs
    const isFixedMode =
      typingMode.value === 'words' ||
      typingMode.value === 'quote' ||
      typingMode.value === 'custom'
    if (
      isFixedMode &&
      activeWordIndex.value >= wordQueue.value.length - 1 &&
      cur.length + 1 >= word.length
    ) {
      wordsCleared.value += 1
      finishRun()
    }
  } else {
    flashKeymap(key, false)
    triggerMiss()
  }
}

function setTypingMode(mode: TypingMode) {
  typingMode.value = mode
  isEditingCustom.value = mode === 'custom'
  isEditingLimit.value = false
  resetRun()
}

function setTimeLimit(sec: number) {
  timeLimitSec.value = sec
  isEditingLimit.value = false
  resetRun()
}

function setWordLimit(count: number) {
  wordLimitCount.value = count
  isEditingLimit.value = false
  resetRun()
}

function openCustomLimitEditor() {
  customLimitInput.value = String(
    typingMode.value === 'time' ? timeLimitSec.value : wordLimitCount.value,
  )
  isEditingLimit.value = true
  void nextTick(() => {
    customLimitInputRef.value?.focus()
    customLimitInputRef.value?.select()
  })
}

function applyCustomLimit() {
  const parsed = Number.parseInt(customLimitInput.value, 10)
  if (Number.isFinite(parsed) && parsed > 0) {
    if (typingMode.value === 'time') {
      timeLimitSec.value = Math.max(5, Math.min(3600, parsed))
    } else if (typingMode.value === 'words') {
      wordLimitCount.value = Math.max(3, Math.min(500, parsed))
    }
    resetRun()
  }
  isEditingLimit.value = false
}

function cancelCustomLimit() {
  isEditingLimit.value = false
}

function togglePunctuation() {
  punctuationEnabled.value = !punctuationEnabled.value
  resetRun()
}

function toggleNumbers() {
  numbersEnabled.value = !numbersEnabled.value
  resetRun()
}

function applyCustomText() {
  isEditingCustom.value = false
  resetRun()
}

function resetRunStatsOnly() {
  stage.value = 1
  enemy.value = getEnemyForStage(1)
  enemyHp.value = enemy.value.maxHp
  enemyHitState.value = 'idle'
  isTransitioningEnemy.value = false
  stageClearText.value = ''
  projectiles.value = []
  roninSlashes.value = []
  myFloatingTexts.value = []
  typingSamples.value = []
  runChartSamples.value = []
  peakWpm.value = 0
  recentCorrectTimestamps = []
  pendingTickErrors = 0
  pendingChartErrors = 0
  lastSampleAt = 0
  lastChartSec = 0
  combo.value = 0
  maxCombo.value = 0
  wordsCleared.value = 0
  totalDamageDealt.value = 0
  enemiesDefeated.value = 0
  correctChars.value = 0
  totalChars.value = 0
  startTimeMs.value = null
  isRunFinished.value = false
}

function resetRun() {
  resetRunStatsOnly()
  initWordQueue()
}

async function checkKeyboardLayout() {
  const kb = (navigator as Navigator & {
    keyboard?: {
      getLayoutMap?: () => Promise<Map<string, string>>
      addEventListener?: (type: string, listener: () => void) => void
      removeEventListener?: (type: string, listener: () => void) => void
    }
  }).keyboard

  if (!kb?.getLayoutMap) return
  try {
    const layoutMap = await kb.getLayoutMap()
    const keyQ = layoutMap.get('KeyQ') ?? ''
    if (/[\u0E00-\u0E7F]/.test(keyQ)) {
      isThaiLayout.value = true
    } else if (/^[a-zA-Z]$/.test(keyQ)) {
      isThaiLayout.value = false
    }
  } catch {
    // Ignore if blocked by permissions or unsupported context
  }
}

function handleResize() {
  updateCaretAndScroll()
}

onMounted(() => {
  initWordQueue()
  void checkKeyboardLayout()
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('keyup', handleKeyup)
  window.addEventListener('focus', checkKeyboardLayout)
  window.addEventListener('resize', handleResize)

  const kb = (navigator as Navigator & {
    keyboard?: { addEventListener?: (type: string, listener: () => void) => void }
  }).keyboard
  kb?.addEventListener?.('layoutchange', checkKeyboardLayout)

  wpmTicker = window.setInterval(() => {
    if (startTimeMs.value && !isRunFinished.value) {
      const now = Date.now()
      nowMs.value = now

      if (now - lastSampleAt >= 500) {
        lastSampleAt = now
        const windowMs = 2500
        const cutoff = now - windowMs
        recentCorrectTimestamps = recentCorrectTimestamps.filter((ts) => ts >= cutoff)
        const elapsedFromStart = Math.max(600, Math.min(windowMs, now - startTimeMs.value))
        const instantWpm = Math.round((recentCorrectTimestamps.length / 5) * (60000 / elapsedFromStart))
        if (instantWpm > peakWpm.value) {
          peakWpm.value = instantWpm
        }
        typingSamples.value = [
          ...typingSamples.value.slice(-35),
          { wpm: instantWpm, errors: pendingTickErrors },
        ]
        pendingTickErrors = 0

        const secNow = Math.floor((now - startTimeMs.value) / 1000)
        if (secNow >= 1 && secNow > lastChartSec) {
          lastChartSec = secNow
          runChartSamples.value = [
            ...runChartSamples.value,
            { sec: secNow, wpm: wpm.value, rawWpm: instantWpm, errors: pendingChartErrors },
          ]
          pendingChartErrors = 0
        }
      }

      if (typingMode.value === 'time') {
        const elapsedSec = (nowMs.value - startTimeMs.value) / 1000
        const left = Math.max(0, Math.ceil(timeLimitSec.value - elapsedSec))
        timeRemainingSec.value = left
        if (left <= 0) {
          finishRun()
        }
      }
    }
  }, 200)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('keyup', handleKeyup)
  window.removeEventListener('focus', checkKeyboardLayout)
  window.removeEventListener('resize', handleResize)

  const kb = (navigator as Navigator & {
    keyboard?: { removeEventListener?: (type: string, listener: () => void) => void }
  }).keyboard
  kb?.removeEventListener?.('layoutchange', checkKeyboardLayout)

  online.disconnect()
  window.clearInterval(wpmTicker)
  if (caretRafId) {
    window.cancelAnimationFrame(caretRafId)
    caretRafId = 0
  }
})
</script>

<template>
  <div class="page-shell">
    <header class="page-brand" :class="{ 'is-typing-focus': !isCaretIdle && !isRunFinished }">
      <div class="arena-mode-switch" role="tablist" aria-label="Play mode">
        <button
          type="button"
          class="arena-mode-pill"
          :class="{ active: !online.isOnlineMode.value }"
          @click="switchOnlineMode(false)"
        >
          <svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true">
            <circle cx="10" cy="6.5" r="3.2" fill="none" stroke="currentColor" stroke-width="1.6" />
            <path d="M4.5 16.5 C4.5 13 7 11.5 10 11.5 C13 11.5 15.5 13 15.5 16.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
          </svg>
          <span>Solo</span>
        </button>
        <button
          type="button"
          class="arena-mode-pill"
          :class="{ active: online.isOnlineMode.value }"
          @click="switchOnlineMode(true)"
        >
          <svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true">
            <path d="M4 16 L15 5 M11.5 5 H15 V8.5 M16 16 L5 5 M8.5 5 H5 V8.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>Online</span>
        </button>
      </div>
    </header>

    <div class="workspace-grid" :class="{ 'is-typing-focus': !isCaretIdle && !isRunFinished }">
      <!-- LEFT PANEL: Fighter Select, Typing Mode & System -->
      <aside class="side-panel left-panel left-rail" aria-label="Game controls and fighter">
        <div class="side-card console-card">
          <div class="console-section">
            <span class="hud-label">FIGHTER</span>
            <div class="fighter-list">
              <button
                v-for="hero in HERO_OPTIONS"
                :key="hero.id"
                type="button"
                class="fighter-item"
                :class="[hero.id, { active: heroId === hero.id }]"
                @click="selectHero(hero.id)"
              >
                <span class="fighter-emblem" aria-hidden="true">
                  <svg v-if="hero.id === 'ronin'" viewBox="0 0 20 20" width="15" height="15">
                    <path d="M3 17 L16 4 M12 4 L16 4 L16 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  <svg v-else-if="hero.id === 'gunslinger'" viewBox="0 0 20 20" width="15" height="15">
                    <circle cx="10" cy="10" r="5" fill="none" stroke="currentColor" stroke-width="1.6" />
                    <path d="M10 2 V5 M10 15 V18 M2 10 H5 M15 10 H18" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                  </svg>
                  <svg v-else viewBox="0 0 20 20" width="15" height="15">
                    <path d="M6 3 C13 6, 13 14, 6 17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
                    <path d="M6 3 V17 M4 10 H16 M13 7 L16 10 L13 13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
                <span class="fighter-meta">
                  <span class="fighter-name">{{ hero.name }}</span>
                  <span class="fighter-role">{{ hero.short }}</span>
                </span>
              </button>
            </div>
          </div>

          <div class="console-section">
            <span class="hud-label">TYPING MODE</span>
            <div class="mode-grid">
              <button
                v-for="m in (['endless', 'time', 'words', 'quote', 'custom'] as const)"
                :key="m"
                type="button"
                class="mode-chip"
                :class="{ active: typingMode === m, 'is-wide': m === 'endless' }"
                @click="setTypingMode(m)"
              >
                <span class="mode-icon" aria-hidden="true">
                  <svg v-if="m === 'endless'" viewBox="0 0 20 20" width="13" height="13">
                    <path d="M6.5 13 C4.3 13 3 11.7 3 10 C3 8.3 4.3 7 6.5 7 C8.8 7 11.2 13 13.5 13 C15.7 13 17 11.7 17 10 C17 8.3 15.7 7 13.5 7 C11.2 7 8.8 13 6.5 13 Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                  </svg>
                  <svg v-else-if="m === 'time'" viewBox="0 0 20 20" width="13" height="13">
                    <circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5" />
                    <path d="M10 6.5 V10 L12.5 11.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                  </svg>
                  <svg v-else-if="m === 'words'" viewBox="0 0 20 20" width="13" height="13">
                    <path d="M4 6 H16 M4 10 H14 M4 14 H10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                  </svg>
                  <svg v-else-if="m === 'quote'" viewBox="0 0 20 20" width="13" height="13">
                    <path d="M5 10 H8 V14 H4 V10 C4 7.5 5.5 6 8 5.5 M12 10 H15 V14 H11 V10 C11 7.5 12.5 6 15 5.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                  <svg v-else viewBox="0 0 20 20" width="13" height="13">
                    <path d="M4 13.5 L13.5 4 L16 6.5 L6.5 16 H4 Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                  </svg>
                </span>
                <span>{{ m }}</span>
              </button>
            </div>

            <div class="mode-sub-slot">
              <!-- Inline custom limit editor for Time / Words -->
              <form
                v-if="isEditingLimit && (typingMode === 'time' || typingMode === 'words')"
                class="custom-limit-form"
                @submit.prevent="applyCustomLimit"
              >
                <input
                  ref="customLimitInputRef"
                  v-model="customLimitInput"
                  type="number"
                  :min="typingMode === 'time' ? 5 : 3"
                  :max="typingMode === 'time' ? 3600 : 500"
                  class="custom-limit-input"
                  :placeholder="typingMode === 'time' ? '30' : '25'"
                  @keydown.escape.prevent="cancelCustomLimit"
                />
                <span class="custom-limit-unit">{{ typingMode === 'time' ? 'sec' : 'words' }}</span>
                <button type="submit" class="custom-limit-ok" title="Apply">
                  <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                    <path d="M3.5 8.5 L6.5 11.5 L12.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>
                <button type="button" class="custom-limit-cancel" title="Cancel" @click="cancelCustomLimit">
                  <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true">
                    <path d="M4 4 L12 12 M12 4 L4 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
                  </svg>
                </button>
              </form>

              <div v-else-if="typingMode === 'time'" class="seg-track sub-track">
                <button
                  v-for="sec in TIME_PRESETS"
                  :key="sec"
                  type="button"
                  class="seg-pill"
                  :class="{ active: timeLimitSec === sec }"
                  @click="setTimeLimit(sec)"
                >
                  {{ sec }}s
                </button>
                <button
                  type="button"
                  class="seg-pill seg-custom"
                  :class="{ active: !(TIME_PRESETS as readonly number[]).includes(timeLimitSec) }"
                  title="Custom seconds"
                  @click="openCustomLimitEditor"
                >
                  <template v-if="!(TIME_PRESETS as readonly number[]).includes(timeLimitSec)">
                    {{ timeLimitSec }}s
                  </template>
                  <svg v-else viewBox="0 0 20 20" width="12" height="12" aria-hidden="true">
                    <path d="M13.5 3.5 A4.2 4.2 0 0 0 8.2 9.1 L3.8 13.5 A1.4 1.4 0 0 0 5.8 15.5 L10.2 11.1 A4.2 4.2 0 0 0 15.8 5.8 L13.4 8.2 L11.5 6.3 Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                  </svg>
                </button>
              </div>

              <div v-else-if="typingMode === 'words'" class="seg-track sub-track">
                <button
                  v-for="cnt in WORD_PRESETS"
                  :key="cnt"
                  type="button"
                  class="seg-pill"
                  :class="{ active: wordLimitCount === cnt }"
                  @click="setWordLimit(cnt)"
                >
                  {{ cnt }}
                </button>
                <button
                  type="button"
                  class="seg-pill seg-custom"
                  :class="{ active: !(WORD_PRESETS as readonly number[]).includes(wordLimitCount) }"
                  title="Custom word count"
                  @click="openCustomLimitEditor"
                >
                  <template v-if="!(WORD_PRESETS as readonly number[]).includes(wordLimitCount)">
                    {{ wordLimitCount }}
                  </template>
                  <svg v-else viewBox="0 0 20 20" width="12" height="12" aria-hidden="true">
                    <path d="M13.5 3.5 A4.2 4.2 0 0 0 8.2 9.1 L3.8 13.5 A1.4 1.4 0 0 0 5.8 15.5 L10.2 11.1 A4.2 4.2 0 0 0 15.8 5.8 L13.4 8.2 L11.5 6.3 Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                  </svg>
                </button>
              </div>

              <button
                v-else-if="typingMode === 'custom'"
                type="button"
                class="mode-action-btn"
                :class="{ active: isEditingCustom }"
                @click="isEditingCustom = !isEditingCustom"
              >
                <span>{{ isEditingCustom ? 'Close Editor' : 'Edit Custom Text' }}</span>
              </button>

              <div v-else class="mode-sub-placeholder">
                <span>{{ typingMode === 'quote' ? 'Curated Quotes' : 'Continuous Run' }}</span>
              </div>
            </div>

            <div
              class="mod-list"
              :class="{ 'is-disabled': typingMode === 'quote' || typingMode === 'custom' }"
            >
              <button
                type="button"
                class="mod-row"
                :class="{ 'is-on': punctuationEnabled }"
                :aria-pressed="punctuationEnabled"
                :disabled="typingMode === 'quote' || typingMode === 'custom'"
                @click="togglePunctuation"
              >
                <span class="mod-row-left">
                  <span class="mod-sym">@</span>
                  <span class="mod-name">Punctuation</span>
                </span>
                <span class="sys-led" aria-hidden="true" />
              </button>

              <button
                type="button"
                class="mod-row"
                :class="{ 'is-on': numbersEnabled }"
                :aria-pressed="numbersEnabled"
                :disabled="typingMode === 'quote' || typingMode === 'custom'"
                @click="toggleNumbers"
              >
                <span class="mod-row-left">
                  <span class="mod-sym">#</span>
                  <span class="mod-name">Numbers</span>
                </span>
                <span class="sys-led" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div class="console-section">
            <span class="hud-label">SYSTEM</span>
            <div class="sys-tiles">
              <button
                type="button"
                class="sys-tile"
                :class="{ 'is-on': showKeymap }"
                :aria-pressed="showKeymap"
                @click="showKeymap = !showKeymap"
              >
                <span class="sys-tile-head">
                  <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">
                    <rect x="2" y="5" width="16" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.5" />
                    <path d="M5 8.5 H6.5 M9.2 8.5 H10.8 M13.5 8.5 H15 M6.5 11.5 H13.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                  </svg>
                  <span class="sys-led" aria-hidden="true" />
                </span>
                <span class="sys-tile-name">Keymap</span>
              </button>

              <button
                type="button"
                class="sys-tile"
                :class="{ 'is-on': soundEnabled }"
                :aria-pressed="soundEnabled"
                @click="soundEnabled = !soundEnabled"
              >
                <span class="sys-tile-head">
                  <svg v-if="soundEnabled" viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">
                    <path d="M3 8 H6.5 L11 4.5 V15.5 L6.5 12 H3 Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                    <path d="M13.5 7.5 C15 9, 15 11, 13.5 12.5 M15.8 5.5 C18.2 8, 18.2 12, 15.8 14.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                  </svg>
                  <svg v-else viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">
                    <path d="M3 8 H6.5 L11 4.5 V15.5 L6.5 12 H3 Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
                    <path d="M13.5 8 L17.5 12 M17.5 8 L13.5 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
                  </svg>
                  <span class="sys-led" aria-hidden="true" />
                </span>
                <span class="sys-tile-name">Sound</span>
              </button>
            </div>

            <button type="button" class="reset-btn" @click="resetRun">
              <svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true">
                <path d="M4.5 9.5 A5.5 5.5 0 1 1 6 13.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
                <path d="M4.5 5.5 V9.5 H8.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <span>Reset</span>
            </button>
          </div>

          <div class="console-section fever-section" :class="{ 'hud-fever': isFever }">
            <div class="fever-row">
              <span class="hud-label">{{ isFever ? 'FEVER 2X' : 'FEVER CHARGE' }}</span>
              <span class="fever-pct" :class="{ 'fever-val': isFever }">{{ feverProgress }}%</span>
            </div>
            <div class="side-fever-track" aria-hidden="true">
              <div class="hud-fever-fill" :style="{ width: `${feverProgress}%` }" />
            </div>
          </div>
        </div>
      </aside>

      <!-- CENTER STAGE: Boss HP Bar + Arena + Typing + Keymap -->
      <main class="arena-card" :class="{ 'arena-fever': isFever }">
      <RunResultScreen
        v-if="isRunFinished"
        :wpm="wpm"
        :raw-wpm="rawWpm"
        :accuracy="accuracy"
        :consistency="consistency"
        :correct-chars="correctChars"
        :incorrect-chars="incorrectChars"
        :elapsed-sec="elapsedSec"
        :test-type-label="online.isOnlineMode.value ? '1v1 online' : testTypeLabel"
        :hero-name="activeHeroName"
        :total-damage="totalDamageDealt"
        :defeated="enemiesDefeated"
        :best-combo="maxCombo"
        :samples="runChartSamples"
        :online-result="online.isOnlineMode.value ? (online.matchWon.value ? 'VICTORY' : 'DEFEAT') : undefined"
        :opp-wpm="online.isOnlineMode.value ? online.oppWpm.value : undefined"
        @play-again="online.isOnlineMode.value ? online.startMatch() : resetRun()"
      />

      <!-- 1V1 ONLINE LOBBY -->
      <section
        v-else-if="online.isOnlineMode.value && online.onlinePhase.value !== 'playing'"
        class="online-lobby"
        aria-label="1v1 Online Lobby"
      >
        <div v-if="!online.roomCode.value" class="lobby-entry">
          <div class="lobby-head">
            <span class="hud-label">1V1 ONLINE ARENA</span>
            <p class="lobby-sub">Real-time typing duel • Zero-delay keystroke sync</p>
          </div>

          <div class="lobby-actions">
            <button
              type="button"
              class="lobby-primary-btn"
              @click="online.createRoom(heroId)"
            >
              Create Room
            </button>

            <span class="lobby-or">or</span>

            <form
              class="lobby-join-form"
              @submit.prevent="online.joinRoom(joinCodeInput, heroId)"
            >
              <input
                v-model="joinCodeInput"
                type="text"
                inputmode="numeric"
                maxlength="4"
                class="lobby-code-input"
                placeholder="0000"
                aria-label="Room code"
              />
              <button type="submit" class="lobby-join-btn">
                Join
              </button>
            </form>
          </div>

          <p v-if="online.wsError.value" class="lobby-error">{{ online.wsError.value }}</p>
        </div>

        <div v-else class="lobby-room">
          <div class="lobby-room-top">
            <span class="hud-label">ROOM CODE</span>
            <button type="button" class="room-code-pill" @click="copyRoomCode">
              <strong>{{ online.roomCode.value }}</strong>
              <span>{{ copiedRoom ? 'Copied' : 'Copy' }}</span>
            </button>
          </div>

          <div class="lobby-versus">
            <div class="lobby-fighter">
              <span class="lobby-slot-tag">YOU</span>
              <FighterCharacter
                :hero-id="heroId"
                attack-state="idle"
                :slash-step="0"
                :is-fever="false"
                :is-stumbled="false"
              />
              <strong class="lobby-hero-name">{{ activeHeroName }}</strong>
            </div>

            <span class="lobby-vs-mark">VS</span>

            <div class="lobby-fighter" :class="{ waiting: !online.oppConnected.value }">
              <span class="lobby-slot-tag">OPPONENT</span>
              <div class="mirrored-fighter">
                <FighterCharacter
                  v-if="online.oppConnected.value"
                  :hero-id="online.oppHeroId.value"
                  attack-state="idle"
                  :slash-step="0"
                  :is-fever="false"
                  :is-stumbled="false"
                />
                <div v-else class="waiting-silhouette">?</div>
              </div>
              <strong class="lobby-hero-name">
                {{
                  online.oppConnected.value
                    ? HERO_OPTIONS.find((h) => h.id === online.oppHeroId.value)?.name
                    : 'Waiting for player...'
                }}
              </strong>
            </div>
          </div>

          <div class="lobby-room-actions">
            <button
              type="button"
              class="lobby-primary-btn"
              :disabled="!online.oppConnected.value"
              @click="online.startMatch()"
            >
              {{ online.oppConnected.value ? 'Start Duel' : 'Waiting for Opponent...' }}
            </button>
            <button type="button" class="lobby-leave-btn" @click="online.leaveRoom()">
              Leave
            </button>
          </div>

          <p v-if="online.wsError.value" class="lobby-error">{{ online.wsError.value }}</p>
        </div>
      </section>

      <template v-else>
      <div class="fighters-stage" :class="{ 'stage-shake': stageShake }">
        <div class="fighter-slot">
          <div v-if="online.isOnlineMode.value" class="enemy-overhead-hp my-overhead-hp">
            <div class="enemy-overhead-meta">
              <strong class="enemy-overhead-name">YOU</strong>
              <span class="enemy-overhead-num">{{ online.myHp.value }}/{{ online.maxHp.value }}</span>
            </div>
            <div class="boss-hp-track enemy-overhead-track">
              <div
                class="boss-hp-fill my-hp-fill"
                :style="{ width: `${Math.max(0, Math.min(100, (online.myHp.value / online.maxHp.value) * 100))}%` }"
              />
            </div>
          </div>

          <div v-if="myFloatingTexts.length" class="floating-layer" aria-hidden="true">
            <span
              v-for="item in myFloatingTexts"
              :key="item.id"
              class="floating-dmg"
              :class="item.kind"
              :style="{ left: `calc(50% + ${item.offsetX}px)` }"
            >
              {{ item.text }}
            </span>
          </div>

          <FighterCharacter
            :hero-id="heroId"
            :attack-state="attackState"
            :slash-step="slashStep"
            :is-fever="isFever"
            :is-stumbled="isStumbled"
          />
        </div>

        <div class="slash-lane" aria-hidden="true" />

        <div class="projectile-layer" aria-hidden="true">
          <div
            v-for="proj in projectiles"
            :key="proj.id"
            class="projectile-item"
            :class="[`proj-${proj.hero}`, `proj-${proj.kind}`, { 'proj-fever': proj.isFever }]"
            :style="{
              '--proj-offset-y': `${proj.offsetY}px`,
              '--proj-dy': `${proj.dy}px`,
              '--proj-angle': `${proj.angle}deg`,
              '--proj-scale': proj.scale,
              '--proj-dur': `${proj.duration}ms`,
            }"
          >
            <!-- Gunslinger Supersonic Plasma Tracer -->
            <svg
              v-if="proj.hero === 'gunslinger'"
              class="proj-svg"
              viewBox="0 0 96 24"
              :width="proj.kind === 'heavy' ? 104 : 78"
              :height="proj.kind === 'heavy' ? 24 : 18"
            >
              <defs>
                <linearGradient :id="`bulletGrad-${proj.id}`" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stop-color="transparent" />
                  <stop offset="35%" :stop-color="proj.isFever ? '#facc15' : proj.kind === 'heavy' ? '#fb7185' : '#fb923c'" stop-opacity="0.75" />
                  <stop offset="84%" :stop-color="proj.isFever ? '#fef08a' : '#fed7aa'" />
                  <stop offset="100%" stop-color="#ffffff" />
                </linearGradient>
              </defs>
              <!-- Outer plasma wake -->
              <path
                d="M2 12 L74 8.2 Q89 12 74 15.8 Z"
                :fill="`url(#bulletGrad-${proj.id})`"
              />
              <!-- White-hot needle core -->
              <path
                d="M34 12 L78 10.2 Q87 12 78 13.8 Z"
                fill="#ffffff"
              />
              <!-- Supersonic Mach Shock Cone -->
              <path
                d="M66 3.5 L88 12 L66 20.5"
                fill="none"
                :stroke="proj.isFever ? '#fde047' : proj.kind === 'heavy' ? '#fb7185' : '#fdba74'"
                :stroke-width="proj.kind === 'heavy' ? 2 : 1.4"
                stroke-linecap="round"
                stroke-linejoin="round"
                opacity="0.88"
              />
              <path
                v-if="proj.kind === 'heavy'"
                d="M52 5.5 L72 12 L52 18.5"
                fill="none"
                :stroke="proj.isFever ? '#ffffff' : '#fb923c'"
                stroke-width="1.3"
                stroke-linecap="round"
                stroke-linejoin="round"
                opacity="0.7"
              />
              <!-- Trailing ionized sparks -->
              <circle cx="16" cy="9" r="1.2" :fill="proj.isFever ? '#fde047' : '#fdba74'" opacity="0.85" />
              <circle cx="28" cy="14.5" r="1" :fill="proj.isFever ? '#fde047' : '#fb7185'" opacity="0.75" />
              <circle cx="42" cy="8.5" r="0.9" fill="#ffffff" opacity="0.8" />
            </svg>

            <!-- Archer Wind Arrow -->
            <svg
              v-else
              class="proj-svg"
              viewBox="0 0 96 24"
              :width="proj.kind === 'heavy' ? 88 : 76"
              :height="proj.kind === 'heavy' ? 22 : 18"
            >
              <defs>
                <linearGradient :id="`arrowTrail-${proj.id}`" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stop-color="transparent" />
                  <stop offset="100%" :stop-color="proj.isFever ? '#fde047' : '#6ee7b7'" stop-opacity="0.8" />
                </linearGradient>
              </defs>
              <!-- Wind slipstream -->
              <line x1="2" y1="8" x2="46" y2="9.5" :stroke="`url(#arrowTrail-${proj.id})`" stroke-width="1.2" stroke-linecap="round" />
              <line x1="6" y1="16" x2="48" y2="14.5" :stroke="`url(#arrowTrail-${proj.id})`" stroke-width="1.2" stroke-linecap="round" />
              <!-- Fletching feathers -->
              <polygon points="18,12 10,6 22,9.5" :fill="proj.isFever ? '#fde047' : '#34d399'" />
              <polygon points="18,12 10,18 22,14.5" :fill="proj.isFever ? '#fde047' : '#34d399'" />
              <!-- Arrow shaft -->
              <line x1="16" y1="12" x2="78" y2="12" :stroke="proj.isFever ? '#fef08a' : '#a7f3d0'" stroke-width="2.4" stroke-linecap="round" />
              <!-- Broadhead tip -->
              <polygon points="75,7.5 92,12 75,16.5 79,12" :fill="proj.isFever ? '#ffffff' : '#d1fae5'" />
            </svg>
          </div>
        </div>

        <div class="enemy-slot">
          <!-- RONIN STARBURST STREAM SLASH FLURRY -->
          <div v-if="heroId === 'ronin' && roninSlashes.length" class="ronin-slash-flurry" aria-hidden="true">
            <svg
              v-for="slash in roninSlashes"
              :key="slash.id"
              class="ronin-slash-arc"
              :class="{
                'is-heavy-slash': slash.isHeavy,
                'is-fever-slash': slash.isFever,
                'is-thrust-slash': slash.variant === 'thrust',
              }"
              viewBox="0 0 180 180"
              width="230"
              height="230"
              :style="{
                '--slash-x': `${slash.offsetX}px`,
                '--slash-y': `${slash.offsetY}px`,
                '--slash-rot': `${slash.angle}deg`,
                '--slash-scale': slash.scale,
                '--slash-delay': `${slash.delay}ms`,
              }"
            >
              <template v-if="slash.variant === 'thrust'">
                <path
                  d="M14 90 L92 87.2 L170 90 L92 92.8 Z"
                  :fill="slash.isFever ? '#fde047' : '#38bdf8'"
                />
                <path
                  d="M28 90 L92 88.8 L162 90 L92 91.2 Z"
                  fill="#ffffff"
                  opacity="0.9"
                />
              </template>
              <template v-else>
                <path
                  d="M6 94 Q90 60 174 86 Q90 70 6 94 Z"
                  :fill="slash.isFever ? '#fde047' : slash.isHeavy ? '#7dd3fc' : '#38bdf8'"
                />
                <path
                  d="M18 92 Q90 66 164 87 Q90 73 18 92 Z"
                  fill="#ffffff"
                  opacity="0.92"
                />
                <line
                  x1="22"
                  y1="91"
                  x2="160"
                  y2="86"
                  :stroke="slash.isFever ? '#fef08a' : '#ffffff'"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  opacity="0.9"
                />
              </template>
            </svg>
          </div>

          <div v-if="attackState !== 'idle'" :key="slashStep" class="vfx-burst-layer" aria-hidden="true">
            <!-- RONIN HEAVY SHOCKWAVE -->
            <template v-if="heroId === 'ronin'">
              <svg v-if="attackState === 'heavy'" class="vfx-svg vfx-heavy" viewBox="0 0 180 180" width="180" height="180">
                <circle cx="90" cy="90" r="56" fill="none" :stroke="isFever ? '#fde047' : '#38bdf8'" stroke-width="3.5" class="shockwave-ring" />
                <circle cx="90" cy="90" r="34" fill="none" :stroke="isFever ? '#fb923c' : '#e0f2fe'" stroke-width="2" class="shockwave-ring" />
              </svg>
            </template>

            <!-- GUNSLINGER IMPACT VFX -->
            <template v-else-if="heroId === 'gunslinger'">
              <svg v-if="attackState === 'heavy'" class="vfx-svg vfx-heavy" viewBox="0 0 180 180" width="194" height="194">
                <circle cx="90" cy="90" r="66" fill="none" :stroke="isFever ? '#fde047' : '#fb7185'" stroke-width="3.5" class="shockwave-ring" />
                <circle cx="90" cy="90" r="42" fill="none" :stroke="isFever ? '#fef08a' : '#fb923c'" stroke-width="2.2" class="shockwave-ring" />
                <!-- Horizontal Railgun Piercing Flare -->
                <polygon points="8,90 90,82 174,90 90,98" :fill="isFever ? '#fde047' : '#fb7185'" opacity="0.85" />
                <polygon points="90,14 101,68 158,52 112,92 154,146 95,112 50,158 68,100 16,78 72,72" :fill="isFever ? '#fde047' : '#fb923c'" />
                <polygon points="90,42 97,75 130,72 103,92 124,124 92,102 62,128 76,94 44,80 78,76" fill="#ffffff" opacity="0.94" />
              </svg>
              <svg v-else class="vfx-svg vfx-light" :class="`vfx-pose-${slashStep % 4}`" viewBox="0 0 160 160" width="156" height="156">
                <circle cx="80" cy="80" r="34" fill="none" :stroke="isFever ? '#fde047' : '#fb7185'" stroke-width="2" class="shockwave-ring" />
                <polygon points="22,80 80,75 138,80 80,85" :fill="isFever ? '#fde047' : '#fb923c'" opacity="0.75" />
                <polygon points="80,34 88,68 126,72 92,86 108,122 80,96 50,118 66,86 34,72 70,68" :fill="isFever ? '#fde047' : '#fb923c'" />
                <polygon points="80,55 85,74 103,76 87,84 94,101 80,88 65,100 73,83 57,76 74,74" fill="#ffffff" opacity="0.92" />
              </svg>
            </template>

            <!-- ARCHER IMPACT VFX -->
            <template v-else>
              <svg v-if="attackState === 'heavy'" class="vfx-svg vfx-heavy" viewBox="0 0 180 180" width="170" height="170">
                <circle cx="90" cy="90" r="50" fill="none" :stroke="isFever ? '#fde047' : '#34d399'" stroke-width="3" class="shockwave-ring" />
                <path d="M90 18 L102 74 L162 90 L102 106 L90 162 L78 106 L18 90 L78 74 Z" :fill="isFever ? '#fde047' : '#6ee7b7'" />
              </svg>
              <svg v-else class="vfx-svg vfx-light" :class="`vfx-pose-${slashStep % 4}`" viewBox="0 0 160 160" width="142" height="142">
                <path d="M80 34 L88 72 L126 80 L88 88 L80 126 L72 88 L34 80 L72 72 Z" :fill="isFever ? '#fde047' : '#6ee7b7'" />
              </svg>
            </template>
          </div>
          <div class="sparks-layer" aria-hidden="true">
            <span
              v-for="spark in sparks"
              :key="spark.id"
              class="hit-spark"
              :style="{
                '--tx': `${spark.tx}px`,
                '--ty': `${spark.ty}px`,
                backgroundColor: spark.color,
                width: `${spark.size}px`,
                height: `${spark.size}px`,
              }"
            />
          </div>

          <div class="floating-layer" aria-hidden="true">
            <span
              v-for="item in floatingTexts"
              :key="item.id"
              class="floating-dmg"
              :class="item.kind"
              :style="{ left: `calc(50% + ${item.offsetX}px)` }"
            >
              {{ item.text }}
            </span>
          </div>

          <div class="enemy-overhead-hp">
            <div class="enemy-overhead-meta">
              <strong class="enemy-overhead-name">
                {{
                  online.isOnlineMode.value
                    ? `OPPONENT (${online.oppWpm.value} wpm)`
                    : enemy.name
                }}
              </strong>
              <span
                class="enemy-overhead-num"
                :class="{ 'is-inf': !online.isOnlineMode.value && !Number.isFinite(enemy.maxHp) }"
              >
                {{
                  online.isOnlineMode.value
                    ? `${Math.max(0, online.oppHp.value)}/${online.maxHp.value}`
                    : Number.isFinite(enemy.maxHp)
                      ? `${Math.max(0, enemyHp)}/${enemy.maxHp}`
                      : '∞'
                }}
              </span>
            </div>
            <div
              class="boss-hp-track enemy-overhead-track"
              role="progressbar"
              :aria-valuenow="online.isOnlineMode.value ? online.oppHp.value : (Number.isFinite(enemyHp) ? enemyHp : 100)"
              aria-valuemin="0"
              :aria-valuemax="online.isOnlineMode.value ? online.maxHp.value : (Number.isFinite(enemy.maxHp) ? enemy.maxHp : 100)"
            >
              <div
                class="boss-hp-fill"
                :style="{
                  width: online.isOnlineMode.value
                    ? `${Math.max(0, Math.min(100, (online.oppHp.value / online.maxHp.value) * 100))}%`
                    : Number.isFinite(enemy.maxHp)
                      ? `${Math.max(0, Math.min(100, (enemyHp / enemy.maxHp) * 100))}%`
                      : '100%',
                }"
              />
            </div>
          </div>

          <div v-if="online.isOnlineMode.value" class="mirrored-fighter">
            <FighterCharacter
              :hero-id="online.oppHeroId.value"
              :attack-state="oppAttackState"
              :slash-step="oppSlashStep"
              :is-fever="false"
              :is-stumbled="enemyHitState !== 'idle' && enemyHitState !== 'defeated'"
            />
          </div>
          <EnemyTarget
            v-else
            :kind="enemy.kind"
            :hit-state="enemyHitState"
          />
        </div>
      </div>

      <div v-if="stageClearText" class="stage-clear-toast" aria-live="polite">
        {{ stageClearText }}
      </div>

      <section class="typing-deck">
        <div
          v-if="typingMode !== 'endless' && !isRunFinished && !isEditingCustom"
          class="mode-status-row"
        >
          <span v-if="typingMode === 'time'" class="mt-live-counter">
            {{ timeRemainingSec }}
          </span>
          <span v-else class="mt-live-counter">
            {{ Math.min(activeWordIndex, wordQueue.length) }}/{{ wordQueue.length }}
          </span>
        </div>

        <div v-if="isThaiLayout || isCapsLock" class="input-alerts" role="status" aria-live="polite">
          <span v-if="isThaiLayout" class="input-alert-pill warn-thai">
            Thai Layout Active — Switch keyboard to EN
          </span>
          <span v-if="isCapsLock" class="input-alert-pill warn-caps">
            Caps Lock is ON
          </span>
        </div>

        <!-- CUSTOM TEXT EDITOR -->
        <div v-if="isEditingCustom" class="custom-editor">
          <textarea
            v-model="customTextInput"
            rows="3"
            class="custom-textarea"
            placeholder="Paste or type your custom practice text here..."
          />
          <div class="custom-actions">
            <button type="button" class="custom-apply-btn" @click="applyCustomText">
              Apply &amp; Start
            </button>
          </div>
        </div>

        <div v-else class="monkey-viewport" aria-live="polite">
          <div class="monkey-scroll-mask">
            <div
              ref="monkeyInnerRef"
              class="monkey-inner"
            >
              <span
                ref="caretRef"
                class="smooth-caret"
                :class="{ 'is-idle': isCaretIdle, 'is-error': typoFlash }"
                aria-hidden="true"
              />
              <span
                v-for="(word, wIdx) in wordQueue"
                :key="`${wIdx}-${word}`"
                v-memo="[wIdx === activeWordIndex, wIdx < activeWordIndex, wordInputs[wIdx]]"
                class="word-token"
              >
                <span
                  v-for="(char, cIdx) in word.split('')"
                  :key="cIdx"
                  class="m-letter"
                  :class="{
                    typed: wordInputs[wIdx]?.[cIdx] === char,
                    wrong:
                      wordInputs[wIdx]?.[cIdx] !== undefined &&
                      wordInputs[wIdx]?.[cIdx] !== char,
                  }"
                >{{ char }}</span>
                <span
                  v-for="(extraChar, eIdx) in (wordInputs[wIdx] ?? '').slice(word.length).split('')"
                  :key="`ex-${eIdx}`"
                  class="m-letter extra"
                >{{ extraChar }}</span>
              </span>
            </div>
          </div>
        </div>

        <LiveKeymap
          v-if="showKeymap"
          :pressed-key="pressedKey"
          :pressed-ok="pressedOk"
          :next-key="nextExpectedKey"
          :is-fever="isFever"
        />
      </section>
      </template>
    </main>

      <!-- RIGHT PANEL: Combat Telemetry & Live Graph -->
      <aside class="side-panel right-panel right-rail" aria-label="Combat telemetry">
        <section class="hud-strip" :class="{ 'hud-fever': isFever }">
          <div class="hud-cell">
            <span class="hud-label">STAGE</span>
            <strong class="hud-val" style="font-size: 0.88rem; white-space: nowrap;">{{ enemy.name }}</strong>
          </div>

          <div class="hud-cell">
            <span class="hud-label">SPEED</span>
            <strong class="hud-val">{{ wpm }}<span class="hud-unit"> wpm</span></strong>
          </div>

          <div class="hud-cell">
            <span class="hud-label">ACCURACY</span>
            <strong class="hud-val">{{ accuracy }}<span class="hud-unit">%</span></strong>
          </div>

          <div class="hud-cell">
            <span class="hud-label">{{ isFever ? 'FEVER 2X' : 'COMBO' }}</span>
            <strong class="hud-val" :class="{ 'fever-val': isFever }">{{ combo }}</strong>
          </div>
        </section>

        <div class="side-card">
          <div class="hud-cell">
            <span class="hud-label">LIGHT HIT</span>
            <strong class="hud-val dmg-val">{{ currentLightDmg }}</strong>
          </div>
          <div class="hud-cell">
            <span class="hud-label">FINISHER</span>
            <strong class="hud-val dmg-val">{{ currentHeavyDmg }}</strong>
          </div>
        </div>

        <div class="side-card info-card">
          <span class="hud-label">TOTAL DAMAGE</span>
          <strong class="next-enemy-name">{{ totalDamageDealt.toLocaleString() }}</strong>
        </div>

        <div class="side-card graph-side-card">
          <LiveTypingGraph
            :samples="typingSamples"
            :avg-wpm="wpm"
            :peak-wpm="peakWpm"
            :is-fever="isFever"
            :is-active="Boolean(startTimeMs && !isRunFinished)"
          />
        </div>
      </aside>
    </div>
  </div>
</template>
