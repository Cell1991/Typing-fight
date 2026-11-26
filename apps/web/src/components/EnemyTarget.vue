<script setup lang="ts">
import type { EnemyKind } from '../data/enemies'

defineProps<{
  kind: EnemyKind
  hitState: 'idle' | 'light' | 'heavy' | 'defeated'
}>()
</script>

<template>
  <div class="enemy-column">
    <div class="enemy-bob-wrap">
      <div
        class="enemy-sprite-wrap"
        :class="{
          'hit-light': hitState === 'light',
          'hit-heavy': hitState === 'heavy',
          'is-defeated': hitState === 'defeated',
        }"
      >
        <!-- 1. Iron Sparring Automaton (Dummy) -->
        <svg v-if="kind === 'dummy'" viewBox="0 0 160 150" width="152" height="142" aria-label="Iron Dummy">
          <ellipse cx="80" cy="138" rx="34" ry="6" fill="rgba(2, 6, 23, 0.5)" />
          <!-- Steel Post & Base -->
          <polygon points="73,90 87,90 90,136 70,136" fill="#334155" stroke="#475569" stroke-width="1.5" />
          <polygon points="56,134 104,134 98,140 62,140" fill="#1e293b" stroke="#475569" stroke-width="1.5" />
          <!-- Crossbar Shoulders -->
          <polygon points="36,64 124,64 118,76 42,76" fill="#475569" stroke="#64748b" stroke-width="1.5" />
          <!-- Armored Torso -->
          <polygon points="54,54 106,54 98,102 62,102" fill="#1e293b" stroke="#64748b" stroke-width="1.8" />
          <!-- Glowing Rune Core -->
          <polygon points="80,66 90,78 80,90 70,78" fill="#f97316" />
          <polygon points="80,71 85,78 80,85 75,78" fill="#fde047" />
          <!-- Helmet Head -->
          <polygon points="64,22 96,22 102,38 94,52 66,52 58,38" fill="#334155" stroke="#64748b" stroke-width="1.8" />
          <!-- Visor Slit -->
          <polygon points="66,35 94,35 90,40 70,40" fill="#fb923c" />
        </svg>

        <!-- 2. Abyssal Crystal Slime -->
        <svg v-else-if="kind === 'slime'" viewBox="0 0 160 150" width="152" height="142" aria-label="Crystal Slime">
          <ellipse cx="80" cy="136" rx="44" ry="7" fill="rgba(2, 6, 23, 0.5)" />
          <defs>
            <linearGradient id="slimeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#34d399" />
              <stop offset="100%" stop-color="#065f46" />
            </linearGradient>
          </defs>
          <!-- Outer Crystalline Body -->
          <path
            d="M32 118 L44 62 L68 38 L94 40 L118 66 L128 118 L106 132 L54 132 Z"
            fill="url(#slimeGrad)"
            stroke="#6ee7b7"
            stroke-width="2"
            stroke-linejoin="round"
          />
          <!-- Inner Facet -->
          <polygon points="68,38 86,58 76,92 50,78" fill="rgba(167, 243, 208, 0.25)" />
          <!-- Floating Crystal Core -->
          <polygon points="80,76 92,90 80,104 68,90" fill="#a7f3d0" opacity="0.7" />
          <!-- Sharp Eyes -->
          <polygon points="56,74 72,80 62,86" fill="#0f172a" />
          <polygon points="104,74 88,80 98,86" fill="#0f172a" />
          <polygon points="60,77 67,80 62,83" fill="#fef08a" />
          <polygon points="100,77 93,80 98,83" fill="#fef08a" />
        </svg>

        <!-- 3. Runic Vault Chest -->
        <svg v-else-if="kind === 'chest'" viewBox="0 0 160 150" width="152" height="142" aria-label="Runic Chest">
          <ellipse cx="80" cy="136" rx="44" ry="7" fill="rgba(2, 6, 23, 0.5)" />
          <!-- Base -->
          <polygon points="34,74 126,74 118,128 42,128" fill="#1e293b" stroke="#f59e0b" stroke-width="2" />
          <!-- Lid -->
          <polygon points="30,72 44,44 116,44 130,72" fill="#334155" stroke="#fbbf24" stroke-width="2" />
          <!-- Gold Trim Bands -->
          <polygon points="52,44 62,44 62,128 52,128" fill="#d97706" opacity="0.85" />
          <polygon points="98,44 108,44 108,128 98,128" fill="#d97706" opacity="0.85" />
          <!-- Glowing Lock Crest -->
          <polygon points="80,62 94,76 80,94 66,76" fill="#facc15" stroke="#0f172a" stroke-width="2" />
          <polygon points="80,69 86,76 80,85 74,76" fill="#fef08a" />
        </svg>

        <!-- 4. Crimson Spore Knight (Mushroom) -->
        <svg v-else-if="kind === 'mushroom'" viewBox="0 0 160 150" width="152" height="142" aria-label="Spore Knight">
          <ellipse cx="80" cy="136" rx="36" ry="7" fill="rgba(2, 6, 23, 0.5)" />
          <!-- Armored Stalk -->
          <polygon points="58,76 102,76 108,128 52,128" fill="#1e293b" stroke="#475569" stroke-width="1.8" />
          <!-- Sharp Crimson Cap -->
          <path
            d="M22 80 L48 42 L80 26 L112 42 L138 80 L106 86 L54 86 Z"
            fill="#e11d48"
            stroke="#fda4af"
            stroke-width="1.8"
            stroke-linejoin="round"
          />
          <polygon points="60,46 72,38 76,52 62,56" fill="#fff1f2" opacity="0.85" />
          <polygon points="94,44 108,52 100,62 88,54" fill="#fff1f2" opacity="0.85" />
          <!-- Glowing Eyes -->
          <polygon points="62,92 76,97 66,102" fill="#fde047" />
          <polygon points="98,92 84,97 94,102" fill="#fde047" />
        </svg>

        <!-- 5. Obsidian Wyrm (Dragon Boss) -->
        <svg v-else viewBox="0 0 160 150" width="152" height="142" aria-label="Obsidian Wyrm">
          <ellipse cx="80" cy="138" rx="46" ry="7" fill="rgba(2, 6, 23, 0.55)" />
          <!-- Sharp Wings -->
          <polygon points="52,72 12,34 28,84 48,88" fill="#4c1d95" stroke="#a855f7" stroke-width="1.6" />
          <polygon points="108,72 148,34 132,84 112,88" fill="#4c1d95" stroke="#a855f7" stroke-width="1.6" />
          <!-- Armored Body -->
          <polygon points="52,66 108,66 116,124 80,134 44,124" fill="#1e1b4b" stroke="#7c3aed" stroke-width="2" />
          <!-- Glowing Dragon Core -->
          <polygon points="80,82 94,98 80,118 66,98" fill="#c084fc" />
          <polygon points="80,89 87,98 80,110 73,98" fill="#f5d0fe" />
          <!-- Horned Head -->
          <polygon points="58,36 80,26 102,36 96,64 64,64" fill="#312e81" stroke="#a855f7" stroke-width="1.8" />
          <polygon points="60,36 42,14 68,28" fill="#facc15" />
          <polygon points="100,36 118,14 92,28" fill="#facc15" />
          <!-- Fierce Eyes -->
          <polygon points="64,46 77,50 68,54" fill="#fde047" />
          <polygon points="96,46 83,50 92,54" fill="#fde047" />
        </svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.enemy-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.enemy-hp-card {
  width: 224px;
  background: rgba(15, 23, 42, 0.88);
  border: 1px solid rgba(148, 163, 184, 0.25);
  border-radius: 12px;
  padding: 8px 12px;
}

.enemy-title-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 6px;
}

.enemy-name {
  font-size: 0.86rem;
  font-weight: 700;
  color: #f8fafc;
  white-space: nowrap;
}

.enemy-sub {
  font-size: 0.68rem;
  color: #94a3b8;
  white-space: nowrap;
}

.hp-track {
  width: 100%;
  height: 9px;
  border-radius: 9999px;
  background: #1e293b;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.hp-fill {
  height: 100%;
  border-radius: 9999px;
  background: linear-gradient(90deg, #ef4444, #f97316);
  transition: width 130ms ease-out;
}

.hp-numbers {
  margin-top: 4px;
  font-size: 0.72rem;
  font-weight: 600;
  color: #cbd5e1;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.enemy-bob-wrap {
  animation: enemy-bob 1.8s ease-in-out infinite;
}

.enemy-sprite-wrap {
  will-change: transform;
  transition: transform 90ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease-out;
}

.enemy-sprite-wrap.hit-light {
  transform: translate3d(10px, 0, 0) scale(0.9, 1.09);
  filter: brightness(1.35);
}

.enemy-sprite-wrap.hit-heavy {
  transform: translate3d(24px, -4px, 0) rotate(7deg) scale(0.84, 1.16);
  filter: brightness(1.6);
}

.enemy-sprite-wrap.is-defeated {
  transform: translate3d(0, -18px, 0) scale(0.45) rotate(18deg);
  opacity: 0;
}

@keyframes enemy-bob {
  0%, 100% {
    transform: translate3d(0, 0, 0);
  }
  50% {
    transform: translate3d(0, -4px, 0);
  }
}
</style>
