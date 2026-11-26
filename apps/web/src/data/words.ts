export type WordDifficulty = 'easy' | 'normal' | 'adaptive'
export type TypingMode = 'endless' | 'time' | 'words' | 'quote' | 'custom'

export interface WordGenOptions {
  difficulty: WordDifficulty
  stage: number
  punctuation: boolean
  numbers: boolean
}

/**
 * Curated everyday English words (~130+ common short/medium words).
 */
export const EASY_WORDS: readonly string[] = [
  'about', 'after', 'again', 'always', 'apple', 'around', 'asked', 'began',
  'below', 'better', 'black', 'blade', 'bread', 'bring', 'build', 'carry',
  'cause', 'chair', 'change', 'clean', 'clear', 'close', 'cloud', 'color',
  'could', 'craft', 'create', 'dance', 'dream', 'drink', 'early', 'earth',
  'every', 'field', 'first', 'flame', 'focus', 'follow', 'force', 'found',
  'fresh', 'friend', 'front', 'fruit', 'glass', 'grace', 'grape', 'great',
  'green', 'group', 'happy', 'heart', 'house', 'human', 'large', 'later',
  'learn', 'lemon', 'level', 'light', 'local', 'magic', 'major', 'melon',
  'might', 'music', 'never', 'night', 'north', 'ocean', 'often', 'order',
  'other', 'paper', 'peace', 'pearl', 'people', 'place', 'plain', 'plant',
  'point', 'power', 'press', 'quick', 'quiet', 'reach', 'ready', 'right',
  'river', 'round', 'scale', 'sense', 'serve', 'shape', 'sharp', 'shine',
  'short', 'should', 'since', 'skill', 'sleep', 'small', 'smart', 'smile',
  'solid', 'sound', 'south', 'space', 'spark', 'speak', 'speed', 'spell',
  'spoon', 'stage', 'stand', 'start', 'state', 'still', 'stone', 'storm',
  'story', 'study', 'style', 'sugar', 'sunny', 'sweet', 'swift', 'sword',
  'table', 'teach', 'their', 'there', 'these', 'thing', 'think', 'those',
  'three', 'tiger', 'today', 'touch', 'track', 'train', 'trust', 'under',
  'until', 'voice', 'watch', 'water', 'wheel', 'where', 'which', 'while',
  'white', 'whole', 'world', 'would', 'write', 'young',
]

/**
 * Richer everyday vocabulary (5-8 letters).
 */
export const MEDIUM_WORDS: readonly string[] = [
  'action', 'active', 'animal', 'answer', 'arcade', 'archer', 'artist',
  'attack', 'author', 'autumn', 'avenue', 'balance', 'banner', 'basket',
  'battle', 'beacon', 'beyond', 'border', 'branch', 'bridge', 'bright',
  'broken', 'bronze', 'butter', 'camera', 'candle', 'canyon', 'capture',
  'castle', 'center', 'chance', 'charge', 'circle', 'classic', 'clever',
  'coffee', 'combat', 'common', 'cookie', 'copper', 'corner', 'courage',
  'crystal', 'custom', 'danger', 'desert', 'design', 'detail', 'device',
  'dragon', 'driver', 'dynamic', 'effect', 'effort', 'element', 'emerald',
  'empire', 'energy', 'engine', 'escape', 'evening', 'expert', 'explore',
  'factor', 'feather', 'figure', 'filter', 'flight', 'flower', 'forest',
  'format', 'future', 'galaxy', 'garden', 'gather', 'gentle', 'global',
  'golden', 'gravity', 'ground', 'growth', 'hammer', 'harbor', 'health',
  'heroic', 'hidden', 'hollow', 'honest', 'hunter', 'impact', 'island',
  'jacket', 'journey', 'jungle', 'kernel', 'kingdom', 'knight', 'ladder',
  'lantern', 'legend', 'listen', 'living', 'magnet', 'manner', 'market',
  'master', 'matrix', 'meadow', 'memory', 'mental', 'meteor', 'method',
  'mirror', 'mobile', 'modern', 'moment', 'monkey', 'mother', 'motion',
  'mystic', 'nature', 'native', 'network', 'normal', 'notice', 'object',
  'office', 'online', 'option', 'orange', 'origin', 'palace', 'parade',
  'pattern', 'pencil', 'perfect', 'person', 'phantom', 'planet', 'player',
  'pocket', 'polish', 'portal', 'potion', 'powder', 'praise', 'profile',
  'project', 'protect', 'public', 'purpose', 'puzzle', 'quality', 'quantum',
  'rabbit', 'radiant', 'random', 'ranger', 'reason', 'record', 'reflex',
  'remote', 'repair', 'rescue', 'result', 'return', 'reward', 'rhythm',
  'ribbon', 'rocket', 'runner', 'sacred', 'safety', 'sample', 'scholar',
  'school', 'screen', 'scroll', 'search', 'season', 'second', 'secret',
  'select', 'sensor', 'series', 'shadow', 'shield', 'signal', 'silent',
  'silver', 'simple', 'single', 'sketch', 'smooth', 'socket', 'source',
  'spirit', 'spring', 'sprint', 'square', 'stable', 'status', 'steady',
  'stream', 'street', 'strike', 'string', 'strong', 'studio', 'submit',
  'summer', 'summit', 'sunset', 'supply', 'switch', 'symbol', 'system',
  'tablet', 'talent', 'target', 'temple', 'tender', 'theory', 'thread',
  'throne', 'thunder', 'ticket', 'timber', 'toggle', 'tower', 'travel',
  'triple', 'trophy', 'tunnel', 'turtle', 'unique', 'update', 'upload',
  'valley', 'vector', 'velvet', 'vessel', 'victor', 'vision', 'visual',
  'volume', 'wander', 'weapon', 'weight', 'window', 'winner', 'winter',
  'wisdom', 'wizard', 'wonder', 'worker', 'zenith',
]

/**
 * Longer real English words (7-12 letters).
 */
export const CHALLENGE_WORDS: readonly string[] = [
  'absolute', 'abstract', 'accuracy', 'achieve', 'adventure', 'afternoon',
  'algorithm', 'alliance', 'ambition', 'anything', 'architect', 'artifact',
  'assemble', 'attention', 'attitude', 'attribute', 'authentic', 'available',
  'balanced', 'beautiful', 'beginning', 'benchmark', 'blueberry', 'boundary',
  'breakfast', 'brilliant', 'butterfly', 'calculate', 'campaign', 'capacity',
  'celebrate', 'challenge', 'champion', 'character', 'chocolate', 'chronicle',
  'blueprint', 'collection', 'community', 'companion', 'complete', 'component',
  'computer', 'confident', 'connected', 'construct', 'continue', 'contrast',
  'courageous', 'creative', 'critical', 'currency', 'database', 'daylight',
  'dedicated', 'defender', 'delivery', 'describe', 'designer', 'developer',
  'dialogue', 'diamond', 'different', 'dimension', 'direction', 'discovery',
  'distance', 'distinct', 'dominant', 'download', 'duration', 'dynamic',
  'ecosystem', 'education', 'effective', 'efficient', 'electric', 'elegance',
  'elephant', 'elevated', 'emergency', 'emphasis', 'enchanted', 'encounter',
  'endurance', 'energetic', 'engineer', 'enhanced', 'enormous', 'envelope',
  'equipment', 'essential', 'eternity', 'evaluate', 'evergreen', 'everyone',
  'evidence', 'evolution', 'excellent', 'exchange', 'exciting', 'exercise',
  'explorer', 'extension', 'external', 'fantastic', 'festival', 'filename',
  'fireworks', 'flexible', 'floating', 'footprint', 'fortunate', 'fortress',
  'framework', 'frequency', 'friendly', 'frontier', 'function', 'generate',
  'generous', 'gradient', 'graphics', 'gratitude', 'guardian', 'guidance',
  'happiness', 'hardware', 'harmony', 'heritage', 'highlight', 'horizon',
  'identity', 'illusion', 'imagined', 'immortal', 'improved', 'incident',
  'included', 'increase', 'infinite', 'influence', 'hardware', 'innocent',
  'inspired', 'instance', 'integral', 'interact', 'interest', 'interface',
  'internal', 'internet', 'interval', 'invented', 'keyboard', 'kindness',
  'kingdom', 'knowledge', 'landscape', 'language', 'laughter', 'launcher',
  'learning', 'legendary', 'lightning', 'location', 'luminous', 'magnetic',
  'maintain', 'marathon', 'material', 'mechanism', 'medicine', 'midnight',
  'milestone', 'minimal', 'miracle', 'mobility', 'molecule', 'momentum',
  'mountain', 'movement', 'multiple', 'navigate', 'necklace', 'notebook',
  'objective', 'observer', 'obstacle', 'official', 'operator', 'opposite',
  'optimize', 'optional', 'orchestra', 'ordinary', 'organize', 'original',
  'outbreak', 'outcome', 'overflow', 'overhead', 'overlook', 'paradise',
  'parallel', 'particle', 'password', 'patience', 'peaceful', 'pendulum',
  'personal', 'phantom', 'pipeline', 'platform', 'pleasant', 'pleasure',
  'position', 'positive', 'possible', 'powerful', 'practice', 'precious',
  'precision', 'preserve', 'previous', 'princess', 'priority', 'probable',
  'progress', 'promised', 'property', 'protocol', 'provider', 'question',
  'radiance', 'railroad', 'reaction', 'recovery', 'redirect', 'polished',
  'remember', 'reminder', 'rendered', 'research', 'resilient', 'resource',
  'response', 'restored', 'revealed', 'revenge', 'rhetoric', 'rotation',
  'sanctuary', 'scenario', 'schedule', 'seamless', 'seasonal', 'security',
  'selected', 'sentence', 'sequence', 'serenade', 'shoulder', 'showcase',
  'shutdown', 'sidekick', 'signature', 'silently', 'simplify', 'snapshot',
  'software', 'solitude', 'solution', 'somebody', 'sometimes', 'spectrum',
  'spotlight', 'standard', 'starlight', 'strategy', 'strength', 'structure',
  'suddenly', 'sunlight', 'sunshine', 'superior', 'surprise', 'survival',
  'symbolic', 'symmetry', 'tactical', 'technique', 'terminal', 'thankful',
  'thinking', 'thousand', 'threshold', 'tomorrow', 'touchdown', 'tracking',
  'transfer', 'transform', 'transmit', 'treasure', 'triangle', 'triumph',
  'umbrella', 'ultimate', 'universe', 'unlikely', 'upcoming', 'valuable',
  'variable', 'velocity', 'verdict', 'vertical', 'victorious', 'vigilant',
  'wireless', 'workshop', 'yesterday',
]

export const QUOTES: readonly string[] = [
  'Precision beats speed when speed outruns control, yet together they forge true mastery.',
  'Every keystroke is a strike of steel; stay calm, breathe steady, and keep your rhythm.',
  'Simplicity is about subtracting the obvious and adding the meaningful.',
  'First solve the problem, then write the code cleanly and without fear.',
  'Small daily improvements over time lead to stunning results.',
  'Do not fear mistakes; correct your stance and strike the next word with confidence.',
  'The sharpest blade is forged not in haste, but through patient repetition.',
  'Focus on the next character in front of you, and the whole sentence will fall into place.',
  'Great software and great swordplay share one secret: clarity under pressure.',
  'Speed is a byproduct of accuracy; master the keys and the tempo will follow.',
  'Even the tallest mountain is climbed one steady step at a time.',
  'Stay curious, keep building, and never let a setback break your combo.',
]

const PUNCTUATION_TAILS = [',', ',', '.', '.', ';', '!', '?'] as const

function pickRandomFrom(pool: readonly string[], recent: Set<string>): string {
  const candidates = pool.filter((w) => !recent.has(w))
  const source = candidates.length > 0 ? candidates : pool
  return source[Math.floor(Math.random() * source.length)] ?? 'smile'
}

function pickBaseWord(
  mode: WordDifficulty,
  stage: number,
  recent: Set<string>,
): string {
  if (mode === 'easy') {
    return pickRandomFrom(EASY_WORDS, recent)
  }

  if (mode === 'normal') {
    const roll = Math.random()
    if (roll < 0.45) return pickRandomFrom(EASY_WORDS, recent)
    if (roll < 0.85) return pickRandomFrom(MEDIUM_WORDS, recent)
    return pickRandomFrom(CHALLENGE_WORDS, recent)
  }

  const roll = Math.random()
  if (stage <= 2) {
    return roll < 0.7
      ? pickRandomFrom(EASY_WORDS, recent)
      : pickRandomFrom(MEDIUM_WORDS, recent)
  }
  if (stage <= 5) {
    if (roll < 0.3) return pickRandomFrom(EASY_WORDS, recent)
    if (roll < 0.8) return pickRandomFrom(MEDIUM_WORDS, recent)
    return pickRandomFrom(CHALLENGE_WORDS, recent)
  }
  return roll < 0.55
    ? pickRandomFrom(MEDIUM_WORDS, recent)
    : pickRandomFrom(CHALLENGE_WORDS, recent)
}

/**
 * Generates a stream of words/tokens respecting difficulty, punctuation, and numbers.
 */
export function generateWordBatch(
  count: number,
  options: WordGenOptions,
  recentHistory: string[] = [],
  capitalizeFirst = false,
): string[] {
  const result: string[] = []
  let recent = new Set(recentHistory.slice(-14))
  let shouldCapitalize = capitalizeFirst

  for (let i = 0; i < count; i++) {
    let token: string

    if (options.numbers && Math.random() < 0.14) {
      const len = Math.random() < 0.5 ? 2 : Math.random() < 0.85 ? 3 : 4
      const min = 10 ** (len - 1)
      const max = 10 ** len - 1
      token = String(Math.floor(min + Math.random() * (max - min + 1)))
      shouldCapitalize = false
    } else {
      token = pickBaseWord(options.difficulty, options.stage, recent)
      recent.add(token)
      if (recent.size > 16) {
        const first = recent.values().next().value
        if (first) recent.delete(first)
      }

      if (options.punctuation) {
        if (shouldCapitalize) {
          token = token.charAt(0).toUpperCase() + token.slice(1)
          shouldCapitalize = false
        }

        const pRoll = Math.random()
        if (pRoll < 0.18) {
          const tail =
            PUNCTUATION_TAILS[
              Math.floor(Math.random() * PUNCTUATION_TAILS.length)
            ] ?? '.'
          token = `${token}${tail}`
          if (tail === '.' || tail === '!' || tail === '?') {
            shouldCapitalize = true
          }
        }
      }
    }

    result.push(token)
  }

  return result
}

export function pickRandomQuote(lastQuote?: string): string[] {
  const pool = QUOTES.filter((q) => q !== lastQuote)
  const chosen = pool[Math.floor(Math.random() * pool.length)] ?? QUOTES[0]!
  return chosen.split(/\s+/).filter(Boolean)
}
