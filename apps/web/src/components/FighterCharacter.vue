<script setup lang="ts">
import { computed } from 'vue'

export type HeroId = 'ronin' | 'gunslinger' | 'archer'

const props = defineProps<{
  heroId: HeroId
  attackState: 'idle' | 'light' | 'heavy'
  slashStep: number
  isFever: boolean
  isStumbled: boolean
}>()

const poseClass = computed(() => {
  if (props.isStumbled) return 'pose-stumble'
  if (props.attackState === 'heavy') {
    if (props.heroId === 'gunslinger') return 'pose-gun-finisher'
    if (props.heroId === 'archer') return 'pose-arch-finisher'
    return 'pose-finisher'
  }
  if (props.attackState === 'light') {
    if (props.heroId === 'gunslinger') return `pose-gun-${props.slashStep % 6}`
    if (props.heroId === 'archer') return `pose-arch-${props.slashStep % 4}`
    return `pose-slash-${props.slashStep % 6}`
  }
  return 'pose-idle'
})
</script>

<template>
  <div class="fighter-root" :class="{ 'is-fever': isFever }">
    <!-- Afterimage Ghosts on Ronin Dash / Finisher -->
    <div
      v-if="heroId === 'ronin' && attackState !== 'idle'"
      :key="`ghost-${slashStep}`"
      class="afterimage-ghost"
      aria-hidden="true"
    >
      <svg class="ronin-svg" viewBox="0 0 230 160" width="215" height="150">
        <defs>
          <linearGradient id="ghostGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" :stop-color="isFever ? '#fde047' : '#38bdf8'" stop-opacity="0.06" />
            <stop offset="60%" :stop-color="isFever ? '#fde047' : '#38bdf8'" stop-opacity="0.34" />
            <stop offset="100%" :stop-color="isFever ? '#fef08a' : '#e0f2fe'" stop-opacity="0.58" />
          </linearGradient>
        </defs>
        <g fill="url(#ghostGrad)">
          <!-- Scarf + Kabuto + Horn -->
          <path d="M72 56 C44 48, 22 64, 8 52 C22 70, 46 72, 70 66 Z" />
          <path d="M69 30 L88 16 L102 27 L106 42 L100 57 L74 57 L66 44 Z" />
          <path d="M90 19 L102 12 L96 24 Z" />
          <!-- Body + Haori + Legs -->
          <path d="M64 88 L46 126 L68 122 L76 98 Z" />
          <path d="M66 59 L102 57 L111 103 L88 111 L62 101 Z" />
          <path d="M74 102 L58 137 L69 138 L85 108 Z" />
          <path d="M90 99 L110 137 L120 137 L100 97 Z" />
          <!-- Katana Sweep Silhouette -->
          <path d="M126 79 Q175 74 225 56 L218 66 Q173 80 126 83.5 Z" opacity="0.75" />
        </g>
      </svg>
    </div>

    <div
      v-if="heroId === 'ronin' && attackState === 'heavy'"
      :key="`ghost-mid-${slashStep}`"
      class="afterimage-ghost afterimage-ghost-mid"
      aria-hidden="true"
    >
      <svg class="ronin-svg" viewBox="0 0 230 160" width="215" height="150">
        <g :fill="isFever ? 'rgba(250, 204, 21, 0.28)' : 'rgba(56, 189, 248, 0.28)'">
          <path d="M72 56 C44 48, 22 64, 8 52 C22 70, 46 72, 70 66 Z" />
          <path d="M69 30 L88 16 L102 27 L106 42 L100 57 L74 57 L66 44 Z" />
          <path d="M66 59 L102 57 L111 103 L88 111 L62 101 Z" />
          <path d="M74 102 L58 137 L69 138 L85 108 Z" />
          <path d="M90 99 L110 137 L120 137 L100 97 Z" />
          <path d="M126 79 Q175 74 225 56 L218 66 Q173 80 126 83.5 Z" opacity="0.65" />
        </g>
      </svg>
    </div>

    <!-- Sleek Tapered Speed-Streak Ribbons (Ronin & Archer) -->
    <div
      v-if="attackState !== 'idle' && heroId !== 'gunslinger'"
      :key="`wind-${slashStep}`"
      class="ground-wind"
      :class="heroId"
      aria-hidden="true"
    >
      <svg class="wind-svg" viewBox="0 0 180 90" width="170" height="85">
        <defs>
          <linearGradient id="windStreakGrad" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stop-color="transparent" />
            <stop
              offset="65%"
              :stop-color="isFever ? '#fde047' : heroId === 'archer' ? '#34d399' : '#38bdf8'"
              stop-opacity="0.72"
            />
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0.95" />
          </linearGradient>
        </defs>
        <polygon points="10,18 98,16.5 112,18 98,19.5" fill="url(#windStreakGrad)" opacity="0.75" />
        <polygon points="0,38 128,35.8 148,38 128,40.2" fill="url(#windStreakGrad)" opacity="0.92" />
        <polygon points="24,54 114,52.5 128,54 114,55.5" fill="url(#windStreakGrad)" opacity="0.65" />
        <polygon points="8,72 146,69.6 168,72 146,74.4" fill="url(#windStreakGrad)" opacity="0.9" />
        <polygon points="42,82 118,81 130,82 118,83" fill="url(#windStreakGrad)" opacity="0.55" />
      </svg>
    </div>

    <div class="fighter-idle-bob">
      <div class="fighter-rig" :class="poseClass">
        <div v-if="isFever" class="fever-aura" aria-hidden="true" />

        <!-- 1. SHADOW RONIN -->
        <svg
          v-if="heroId === 'ronin'"
          class="hero-svg ronin-svg"
          viewBox="0 0 230 160"
          width="215"
          height="150"
          aria-label="Shadow Ronin"
        >
          <defs>
            <linearGradient id="bladeSteel" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#64748b" />
              <stop offset="55%" stop-color="#cbd5e1" />
              <stop offset="100%" stop-color="#f8fafc" />
            </linearGradient>
            <linearGradient id="bladeEdge" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" :stop-color="isFever ? '#f59e0b' : '#0ea5e9'" />
              <stop offset="60%" :stop-color="isFever ? '#fef08a' : '#7dd3fc'" />
              <stop offset="100%" stop-color="#ffffff" />
            </linearGradient>
            <linearGradient id="cloakGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#273449" />
              <stop offset="100%" stop-color="#0f172a" />
            </linearGradient>
            <linearGradient id="scarfGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" :stop-color="isFever ? '#d97706' : '#0284c7'" />
              <stop offset="100%" :stop-color="isFever ? '#fde047' : '#38bdf8'" />
            </linearGradient>
          </defs>

          <!-- Ground Shadow (Stays flat on floor) -->
          <ellipse class="ronin-shadow" cx="86" cy="142" rx="38" ry="5.5" fill="rgba(2, 6, 23, 0.48)" />

          <!-- Back Leg (Pushes off) -->
          <g class="ronin-leg-back">
            <path d="M74 102 L58 137 L69 138 L85 108 Z" fill="#0f172a" stroke="#334155" stroke-width="1.4" />
            <path d="M62 124 L72 124 L69 137 L58 137 Z" fill="#1e293b" stroke="#475569" stroke-width="1" />
          </g>

          <!-- Front Leg (Lunges forward) -->
          <g class="ronin-leg-front">
            <path d="M90 99 L110 137 L120 137 L100 97 Z" fill="#1e293b" stroke="#475569" stroke-width="1.4" />
            <path d="M104 123 L114 123 L120 137 L110 137 Z" fill="#273449" stroke="#64748b" stroke-width="1" />
          </g>

          <!-- Articulated Upper Body (Waist Pivot) -->
          <g class="ronin-upper">
            <!-- Katana Scabbard (Saya) at Waist -->
            <g transform="rotate(-18 72 96)">
              <rect x="16" y="93" width="72" height="4.4" rx="2" fill="#0f172a" stroke="#475569" stroke-width="1" />
              <rect x="16" y="93.5" width="10" height="3.4" rx="1" :fill="isFever ? '#facc15' : '#38bdf8'" opacity="0.85" />
            </g>

            <!-- Flowing Dual Scarf Ribbons -->
            <path class="scarf-tail" d="M72 56 C44 48, 22 64, 8 52 C22 70, 46 72, 70 66 Z" fill="url(#scarfGrad)" />
            <path class="scarf-tail-2" d="M70 62 C46 68, 24 86, 14 78 C28 90, 48 82, 72 70 Z" fill="url(#scarfGrad)" opacity="0.75" />

            <!-- Flowing Back Haori Tail -->
            <path class="coat-sway" d="M64 88 L46 126 L68 122 L76 98 Z" fill="#162032" stroke="#334155" stroke-width="1.2" stroke-linejoin="round" />

            <!-- Torso & Armored Chestplate -->
            <path d="M66 59 L102 57 L111 103 L88 111 L62 101 Z" fill="url(#cloakGrad)" stroke="#475569" stroke-width="1.6" stroke-linejoin="round" />
            <!-- Waist Sash -->
            <path d="M63 94 L109 94 L110 99 L63 99 Z" :fill="isFever ? '#d97706' : '#0369a1'" opacity="0.85" />
            <!-- Chest Crest -->
            <polygon points="84,65 96,73 90,91 78,91 74,73" fill="#0f172a" stroke="#475569" stroke-width="1.2" />
            <polygon class="core-pulse" points="85,71 90,77 85,84 80,77" :fill="isFever ? '#fde047' : '#38bdf8'" />

            <!-- Layered Samurai Shoulder Pauldron (Sode) -->
            <path d="M58 58 L80 51 L85 64 L61 69 Z" fill="#334155" stroke="#64748b" stroke-width="1.4" stroke-linejoin="round" />
            <path d="M60 66 L82 61 L84 68 L62 72 Z" fill="#1e293b" stroke="#475569" stroke-width="1.2" />

            <!-- Articulated Head (Keeps gaze locked on target) -->
            <g class="ronin-head">
              <!-- Cyber-Samurai Kabuto & Visor -->
              <path d="M69 30 L96 26 L106 42 L100 57 L74 57 L66 44 Z" fill="#1e293b" stroke="#64748b" stroke-width="1.6" stroke-linejoin="round" />
              <!-- Kabuto Crest / Horn -->
              <path d="M71 29 L88 16 L102 27 L87 32 Z" fill="#0f172a" stroke="#475569" stroke-width="1.4" />
              <path d="M90 19 L102 12 L96 24 Z" :fill="isFever ? '#fde047' : '#38bdf8'" opacity="0.9" />
              <!-- Glowing Visor -->
              <polygon class="visor-pulse" points="84,40 104,38 102,44 86,45" :fill="isFever ? '#fde047' : '#38bdf8'" />
              <!-- High Scarf Collar -->
              <path d="M67 55 L105 53 L101 65 L69 65 Z" fill="url(#scarfGrad)" />
            </g>

            <!-- Long Razor-Sharp Samurai Katana Rig -->
            <g class="weapon-rig">
            <!-- Forearm -->
            <path d="M89 73 L111 79 L107 87 L85 81 Z" fill="#334155" stroke="#64748b" stroke-width="1.3" />
            <!-- Long Two-Handed Tsuka (Wrapped Handle) -->
            <rect x="92" y="79" width="27" height="5" rx="1.4" fill="#0f172a" stroke="#475569" stroke-width="1.1" />
            <path d="M96 79.5 L99 83.5 M101 79.5 L104 83.5 M106 79.5 L109 83.5 M111 79.5 L114 83.5" :stroke="isFever ? '#fde047' : '#38bdf8'" stroke-width="1" opacity="0.85" />
            <!-- Pommel (Kashira) -->
            <circle cx="91.5" cy="81.5" r="2.6" :fill="isFever ? '#facc15' : '#64748b'" />
            <!-- Ornate Tsuba (Handguard) -->
            <ellipse cx="120.5" cy="81.2" rx="2.6" ry="9.5" :fill="isFever ? '#facc15' : '#cbd5e1'" stroke="#0f172a" stroke-width="0.9" />
            <!-- Habaki (Blade Collar) -->
            <rect x="122.5" y="79.2" width="5" height="4.2" :fill="isFever ? '#fde047' : '#38bdf8'" />
            <!-- Long Sweeping Samurai Blade (Spine + Tapered Kissaki Tip) -->
            <path
              class="katana-blade"
              d="M126 79 Q175 74 225 56 L218 66 Q173 80 126 83.5 Z"
              fill="url(#bladeSteel)"
            />
            <!-- Blade Ridge Line (Shinogi) -->
            <path
              d="M127 80.6 Q174 76 220 60"
              fill="none"
              stroke="rgba(15, 23, 42, 0.35)"
              stroke-width="0.9"
            />
            <!-- Razor Glowing Cutting Edge (Ha) -->
            <path
              class="katana-edge"
              d="M126 83.4 Q173 80 218 66 L225 56"
              fill="none"
              stroke="url(#bladeEdge)"
              stroke-width="1.65"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <!-- Fast Blade Motion-Blur Smear (Wide Curved Arc) -->
            <path
              v-if="attackState !== 'idle'"
              :key="`smear-${slashStep}`"
              class="katana-smear"
              d="M116 74 Q165 10 226 52 Q182 32 126 82 Z"
              :fill="isFever ? 'rgba(250, 204, 21, 0.5)' : 'rgba(56, 189, 248, 0.46)'"
            />
            <path
              v-if="attackState !== 'idle'"
              :key="`smear-core-${slashStep}`"
              class="katana-smear"
              d="M126 78 Q172 22 224 54 Q182 38 128 82 Z"
              fill="rgba(255, 255, 255, 0.55)"
            />
          </g>
          </g>
        </svg>

        <!-- 2. VIPER GUNSLINGER (Sleek Cyber-Outlaw & Rail-Handcannon) -->
        <svg
          v-else-if="heroId === 'gunslinger'"
          class="hero-svg gunslinger-svg"
          viewBox="0 0 225 160"
          width="210"
          height="150"
          aria-label="Viper Gunslinger"
        >
          <defs>
            <linearGradient id="coatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#3b162a" />
              <stop offset="50%" stop-color="#1e111b" />
              <stop offset="100%" stop-color="#0f0f15" />
            </linearGradient>
            <linearGradient id="gunMetal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#64748b" />
              <stop offset="45%" stop-color="#334155" />
              <stop offset="100%" stop-color="#0f172a" />
            </linearGradient>
            <linearGradient id="gunGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#f43f5e" />
              <stop offset="60%" :stop-color="isFever ? '#fde047' : '#fb923c'" />
              <stop offset="100%" stop-color="#ffffff" />
            </linearGradient>
            <linearGradient id="laserBeam" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" :stop-color="isFever ? '#fde047' : '#fb7185'" stop-opacity="0.7" />
              <stop offset="100%" :stop-color="isFever ? '#fde047' : '#fb7185'" stop-opacity="0" />
            </linearGradient>
          </defs>

          <!-- Ground Shadow -->
          <ellipse class="gun-shadow" cx="86" cy="142" rx="38" ry="5.5" fill="rgba(2, 6, 23, 0.5)" />

          <!-- Back Leg & Armored Boot -->
          <g class="gun-leg-back">
            <path d="M75 101 L60 137 L71 138 L85 106 Z" fill="#111116" stroke="#3f3f46" stroke-width="1.3" />
            <path d="M63 121 L75 121 L72 138 L59 138 Z" fill="#27272a" stroke="#71717a" stroke-width="1.1" />
            <line x1="64" y1="125" x2="73" y2="125" :stroke="isFever ? '#fde047' : '#fb7185'" stroke-width="1.2" opacity="0.8" />
          </g>

          <!-- Front Leg & Knee Guard -->
          <g class="gun-leg-front">
            <path d="M89 98 L107 137 L118 137 L99 96 Z" fill="#1f1f26" stroke="#52525b" stroke-width="1.3" />
            <path d="M101 121 L113 121 L119 138 L107 138 Z" fill="#3f3f46" stroke="#94a3b8" stroke-width="1.1" />
            <polygon points="94,108 102,107 104,114 96,115" fill="#27272a" stroke="#71717a" stroke-width="1" />
          </g>

          <!-- Articulated Upper Body -->
          <g class="gun-upper">
            <!-- Flowing Crimson Outlaw Scarf -->
            <path
              class="scarf-tail"
              d="M70 55 C44 48, 22 64, 8 52 C22 68, 44 72, 68 64 Z"
              :fill="isFever ? '#d97706' : '#be123c'"
              opacity="0.92"
            />
            <path
              class="scarf-tail-2"
              d="M68 60 C46 66, 26 82, 16 74 C30 84, 48 78, 70 67 Z"
              :fill="isFever ? '#f59e0b' : '#9f1239'"
              opacity="0.75"
            />

            <!-- Billowing Split Duster Coat Tails -->
            <path class="coat-sway" d="M62 82 L20 135 L48 131 L69 102 Z" fill="#1a0d15" stroke="#881337" stroke-width="1.3" stroke-linejoin="round" />
            <path class="coat-sway" d="M69 88 L42 132 L63 128 L77 102 Z" fill="#29121f" stroke="#9f1239" stroke-width="1.1" opacity="0.9" />

            <!-- Tapered Armored Duster Torso -->
            <path d="M65 57 L100 55 L106 102 L84 110 L62 100 Z" fill="url(#coatGrad)" stroke="#9f1239" stroke-width="1.5" stroke-linejoin="round" />
            <!-- Chest Armor V-Cut & Crimson Trim -->
            <path d="M74 58 L84 74 L95 57" fill="none" stroke="#fb7185" stroke-width="1.2" opacity="0.6" />
            <!-- Waist Belt & Buckle -->
            <path d="M62 93 L106 93 L105 98 L63 98 Z" fill="#18181b" stroke="#52525b" stroke-width="1" />
            <rect x="81" y="92.5" width="7" height="6" rx="1" :fill="isFever ? '#fde047' : '#fb923c'" />

            <!-- Tactical Bandolier + Glowing Plasma Cells -->
            <path d="M67 59 L101 94" stroke="#27272a" stroke-width="4.2" stroke-linecap="round" />
            <rect x="70" y="62" width="4" height="2.4" rx="0.8" transform="rotate(44 72 63)" :fill="isFever ? '#fde047' : '#fb923c'" />
            <rect x="76" y="68" width="4" height="2.4" rx="0.8" transform="rotate(44 78 69)" :fill="isFever ? '#fde047' : '#fb923c'" />
            <rect x="88" y="80" width="4" height="2.4" rx="0.8" transform="rotate(44 90 81)" :fill="isFever ? '#fde047' : '#fb923c'" />
            <rect x="94" y="86" width="4" height="2.4" rx="0.8" transform="rotate(44 96 87)" :fill="isFever ? '#fde047' : '#fb923c'" />
            <polygon class="core-pulse" points="84,72 89,77 84,82 79,77" :fill="isFever ? '#fde047' : '#fb7185'" />

            <!-- Layered Shoulder Pauldron -->
            <path d="M57 57 L79 50 L84 63 L60 68 Z" fill="#27272a" stroke="#71717a" stroke-width="1.3" stroke-linejoin="round" />
            <path d="M59 64 L81 59 L83 66 L61 70 Z" fill="#18181b" stroke="#52525b" stroke-width="1" />

            <!-- Articulated Head, Respirator Mask & Tilted Outlaw Hat -->
            <g class="gun-head">
              <!-- Tapered Head & Jawline -->
              <path d="M71 34 L98 33 L103 44 L99 54 L74 55 L69 44 Z" fill="#18181b" stroke="#52525b" stroke-width="1.4" stroke-linejoin="round" />
              <!-- Armored Respirator Half-Mask -->
              <path d="M78 46 L102 45 L99 54 L76 55 Z" fill="#27272a" stroke="#71717a" stroke-width="1.1" />
              <line x1="87" y1="49" x2="97" y2="49" :stroke="isFever ? '#fde047' : '#fb7185'" stroke-width="1.2" opacity="0.85" />
              <!-- Sleek Sharp Cyber-Eye Visor Slit -->
              <polygon class="visor-pulse" points="82,40 101,38 99,42.5 84,43.5" :fill="isFever ? '#fde047' : '#fb7185'" />
              <polygon points="89,39.5 98,39 97,41.5 90,42" fill="#ffffff" opacity="0.85" />

              <!-- High Upturned Collar -->
              <path d="M64 52 L105 50 L101 64 L66 64 Z" fill="#4c1d34" stroke="#9f1239" stroke-width="1.2" />

              <!-- Tilted Wide-Brim Outlaw Hat -->
              <polygon points="46,37 123,28 106,36 63,39" fill="#111116" stroke="#94a3b8" stroke-width="1.4" stroke-linejoin="round" />
              <polygon points="69,34 74,17 97,18 101,31" fill="#1f1f26" stroke="#64748b" stroke-width="1.3" stroke-linejoin="round" />
              <!-- Glowing Hatband & Emblem -->
              <path d="M70 31.5 L100 29" :stroke="isFever ? '#fde047' : '#fb7185'" stroke-width="2" stroke-linecap="round" />
            </g>

            <!-- Ejecting Brass Shell Casing -->
            <rect
              v-if="attackState !== 'idle'"
              :key="`shell-${slashStep}`"
              class="shell-casing"
              x="118"
              y="65"
              width="6.5"
              height="2.6"
              rx="0.8"
              fill="#fbbf24"
            />

            <!-- Heavy Cyber-Revolver / Rail-Handcannon -->
            <g class="weapon-rig gun-rig">
              <!-- Forearm & Tactical Glove -->
              <path d="M84 71 L113 73 L111 81 L82 79 Z" fill="#27272a" stroke="#64748b" stroke-width="1.3" />
              <!-- Angled Grip -->
              <path d="M109 74 L121 74 L116 91 L106 88 Z" fill="#111116" stroke="#71717a" stroke-width="1.2" stroke-linejoin="round" />
              <!-- Trigger Guard -->
              <path d="M120 79 Q124 85 129 79" fill="none" stroke="#64748b" stroke-width="1.2" />
              <!-- Heavy Receiver & 6-Chamber Plasma Cylinder -->
              <rect x="112" y="67" width="19" height="12" rx="2" fill="#1e293b" stroke="#94a3b8" stroke-width="1.2" />
              <rect x="115" y="69.5" width="12" height="7" rx="1.5" fill="#0f172a" stroke="#475569" stroke-width="0.8" />
              <rect x="117" y="71" width="8" height="1.6" rx="0.6" :fill="isFever ? '#fde047' : '#fb7185'" />
              <rect x="117" y="73.5" width="8" height="1.6" rx="0.6" :fill="isFever ? '#fde047' : '#fb923c'" />

              <!-- Ventilated Long Rail Barrel Shroud -->
              <path d="M130 64.5 L172 64.5 L176 68.5 L176 74 L170 76.5 L130 76.5 Z" fill="url(#gunMetal)" stroke="#cbd5e1" stroke-width="1.2" stroke-linejoin="round" />
              <!-- Cooling Heat Vents -->
              <rect x="140" y="66.5" width="5" height="2" rx="0.5" :fill="isFever ? '#fde047' : '#fb923c'" />
              <rect x="148" y="66.5" width="5" height="2" rx="0.5" :fill="isFever ? '#fde047' : '#fb923c'" />
              <rect x="156" y="66.5" width="5" height="2" rx="0.5" :fill="isFever ? '#fde047' : '#fb923c'" />

              <!-- Underbarrel Stabilizer & Laser Sight -->
              <rect x="132" y="76.5" width="32" height="3.4" rx="1" fill="#0f172a" stroke="#64748b" stroke-width="0.9" />
              <line x1="164" y1="78.2" x2="218" y2="78.2" stroke="url(#laserBeam)" stroke-width="1" />

              <!-- Holographic Optic Sight -->
              <path d="M122 64.5 L125 60 L135 60 L137 64.5 Z" fill="#0f172a" stroke="#94a3b8" stroke-width="0.9" />
              <circle cx="130" cy="62.2" r="1.2" :fill="isFever ? '#fde047' : '#fb7185'" />

              <!-- Glowing Plasma Barrel Core -->
              <rect class="gun-core" x="133" y="70.2" width="35" height="3.2" rx="1.2" fill="url(#gunGlow)" />
              <!-- Muzzle Brake Compensator -->
              <rect x="173" y="66.5" width="5" height="8" rx="1" fill="#cbd5e1" stroke="#334155" stroke-width="0.8" />

              <!-- Epic Multi-Layered Muzzle Flash + Double Shock Ring -->
              <g v-if="attackState !== 'idle'" :key="`flash-${slashStep}`">
                <ellipse
                  class="muzzle-ring"
                  cx="183"
                  cy="70.5"
                  rx="4.5"
                  ry="14"
                  fill="none"
                  :stroke="isFever ? '#fde047' : '#fb923c'"
                  stroke-width="2.2"
                />
                <ellipse
                  class="muzzle-ring"
                  cx="189"
                  cy="70.5"
                  rx="3"
                  ry="9"
                  fill="none"
                  :stroke="isFever ? '#ffffff' : '#fb7185'"
                  stroke-width="1.5"
                />
                <polygon
                  points="178,70 214,49 197,68 224,70.5 197,73 212,92 178,72"
                  :fill="isFever ? '#fde047' : '#fb923c'"
                />
                <polygon
                  points="178,70 198,60 190,69.5 206,70.5 190,72 197,81 178,71.5"
                  fill="#ffffff"
                />
              </g>
            </g>
          </g>
        </svg>

        <!-- 3. SYLVAN ELVEN ARCHER (Graceful, Cool & Elegant) -->
        <svg
          v-else
          class="hero-svg"
          viewBox="0 0 180 160"
          width="168"
          height="150"
          aria-label="Sylvan Archer"
        >
          <defs>
            <linearGradient id="elfCloak" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#0f766e" />
              <stop offset="100%" stop-color="#022c22" />
            </linearGradient>
            <linearGradient id="elfHair" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#f8fafc" />
              <stop offset="50%" stop-color="#e2e8f0" />
              <stop offset="100%" stop-color="#94a3b8" />
            </linearGradient>
            <linearGradient id="elfSkin" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffedd5" />
              <stop offset="100%" stop-color="#fed7aa" />
            </linearGradient>
            <linearGradient id="bowGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" :stop-color="isFever ? '#fde047' : '#a7f3d0'" />
              <stop offset="50%" :stop-color="isFever ? '#f59e0b' : '#34d399'" />
              <stop offset="100%" :stop-color="isFever ? '#fde047' : '#a7f3d0'" />
            </linearGradient>
          </defs>

          <ellipse cx="82" cy="144" rx="34" ry="5" fill="rgba(2, 6, 23, 0.5)" />

          <!-- Flowing Long Silver Hair (Layered Back Strands) -->
          <path
            class="scarf-tail"
            d="M78 24 C54 26, 30 48, 16 78 C32 76, 48 68, 62 56 C48 76, 38 96, 36 114 C54 100, 68 78, 78 52 Z"
            fill="url(#elfHair)"
          />
          <path
            class="scarf-tail"
            d="M72 34 C52 44, 38 68, 30 92 C44 82, 58 68, 70 50 Z"
            fill="#cbd5e1"
            opacity="0.55"
          />

          <!-- Graceful Flowing Emerald Mantle -->
          <path
            class="scarf-tail-2"
            d="M72 58 C46 70, 26 98, 18 128 C40 124, 58 106, 76 84 Z"
            fill="url(#elfCloak)"
            stroke="#10b981"
            stroke-width="1.2"
          />

          <!-- Slender Quiver -->
          <polygon points="56,50 64,47 72,82 64,85" fill="#1e293b" stroke="#fbbf24" stroke-width="1.2" />
          <line x1="58" y1="48" x2="54" y2="38" stroke="#6ee7b7" stroke-width="1.8" stroke-linecap="round" />
          <line x1="62" y1="47" x2="60" y2="36" stroke="#fde047" stroke-width="1.8" stroke-linecap="round" />

          <!-- Poised Slender Legs & Tall Ranger Boots -->
          <path d="M77 98 L62 140 L70 140 L84 102 Z" fill="#0f172a" stroke="#334155" stroke-width="1.2" />
          <path d="M88 96 L104 140 L112 140 L96 96 Z" fill="#1e293b" stroke="#10b981" stroke-width="1.2" />
          <path d="M67 124 L75 124 M97 124 L106 124" stroke="#cbd5e1" stroke-width="1.8" stroke-linecap="round" />

          <!-- Asymmetrical High-Slit Tunic -->
          <path
            d="M73 56 L95 56 L92 84 L104 114 L84 102 L64 118 L73 84 Z"
            fill="url(#elfCloak)"
            stroke="#34d399"
            stroke-width="1.4"
            stroke-linejoin="round"
          />
          <!-- Gold Collar & Waist Sash -->
          <path d="M73 57 L84 63 L95 57" fill="none" stroke="#fbbf24" stroke-width="1.6" stroke-linecap="round" />
          <path d="M72 78 L93 78" stroke="#fbbf24" stroke-width="2.4" stroke-linecap="round" />
          <polygon points="83,65 87,70 83,75 79,70" :fill="isFever ? '#fde047' : '#6ee7b7'" />

          <!-- Graceful Neck + Chin Shadow -->
          <path d="M79 48 L86 48 L87 58 L78 58 Z" fill="url(#elfSkin)" />
          <path d="M79 48 Q83 53 86 49 L86 52 Q82 54 79 51 Z" fill="#f59e0b" opacity="0.22" />

          <!-- Smooth 3/4 Profile Face (Forehead -> Nose -> Lips -> Soft Chin) -->
          <path
            d="M74 30 C74 21, 95 20, 98 30 C98 33, 98 35, 100 38 C101 39.5, 99 40.5, 98 41 C98 43, 98 45, 96 47 C94 50, 88 52, 82 51 C77 50, 74 45, 74 39 Z"
            fill="url(#elfSkin)"
          />

          <!-- Cool Composed Anime Eye & Brow -->
          <path d="M87 33 Q92 31.5 96 33.5" fill="none" stroke="#475569" stroke-width="1.2" stroke-linecap="round" />
          <!-- Upper Eyelash -->
          <path d="M87 36.5 Q92 34.5 96.5 36.5" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" />
          <!-- Emerald Iris & Catchlight -->
          <ellipse cx="92" cy="38" rx="2.4" ry="2.2" fill="#065f46" />
          <circle cx="92.2" cy="38" r="1.2" :fill="isFever ? '#fde047' : '#34d399'" />
          <circle cx="93.2" cy="37" r="0.8" fill="#ffffff" />
          <!-- Subtle Lip Line -->
          <path d="M94 45.5 Q96 46 97.5 45.2" fill="none" stroke="#c2410c" stroke-width="1" stroke-linecap="round" opacity="0.65" />

          <!-- Curved Elf Ear -->
          <path
            d="M76 35 L58 27 C62 34, 67 39, 75 41 Z"
            fill="url(#elfSkin)"
            stroke="#fed7aa"
            stroke-width="0.8"
          />

          <!-- Layered Hair Crown, Swept Bangs & Side Lock -->
          <path
            d="M71 34 C71 19, 95 18, 99 29 C93 24, 85 26, 79 34 Z"
            fill="url(#elfHair)"
          />
          <!-- Delicate Temple Lock Framing Cheek -->
          <path
            d="M78 28 C76 36, 76 44, 79 50 C81 44, 81 36, 81 29 Z"
            fill="url(#elfHair)"
          />

          <!-- Silver & Emerald Elven Circlet -->
          <path d="M74 28 Q87 22 98 28" fill="none" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round" />
          <polygon points="94,24 96.5,27 94,30 91.5,27" :fill="isFever ? '#fde047' : '#34d399'" />

          <!-- Ornate Recurve Longbow Arm -->
          <g class="weapon-rig bow-rig">
            <!-- Shoulder Pauldron -->
            <path d="M72 56 L84 55 L86 64 L72 64 Z" fill="#047857" stroke="#34d399" stroke-width="1.2" stroke-linejoin="round" />
            <!-- Slender Arm -->
            <path d="M84 61 L118 66 L117 70 L83 67 Z" fill="#0f766e" stroke="#34d399" stroke-width="1.1" />
            <!-- Graceful Recurve Bow -->
            <path
              d="M114 22 C126 30, 122 44, 130 68 C122 92, 126 106, 114 114"
              fill="none"
              stroke="url(#bowGlow)"
              stroke-width="3.4"
              stroke-linecap="round"
            />
            <polygon points="114,19 118,24 112,26" fill="#e2e8f0" />
            <polygon points="114,117 118,112 112,110" fill="#e2e8f0" />
            <!-- Energy Bowstring -->
            <line
              x1="114"
              y1="23"
              :x2="attackState !== 'idle' ? 102 : 114"
              y2="68"
              stroke="#e2e8f0"
              stroke-width="1.2"
              opacity="0.85"
            />
            <line
              :x1="attackState !== 'idle' ? 102 : 114"
              y1="68"
              x2="114"
              y2="113"
              stroke="#e2e8f0"
              stroke-width="1.2"
              opacity="0.85"
            />
            <!-- Sleek Starlight Arrow -->
            <line
              x1="104"
              y1="68"
              x2="152"
              y2="68"
              :stroke="isFever ? '#fde047' : '#6ee7b7'"
              stroke-width="2.2"
              stroke-linecap="round"
            />
            <polygon
              points="149,64 162,68 149,72"
              :fill="isFever ? '#fde047' : '#a7f3d0'"
            />
          </g>
        </svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fighter-root {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.fighter-idle-bob {
  display: inline-flex;
  animation: ronin-breathe 1.6s ease-in-out infinite;
}

.fighter-rig {
  position: relative;
  display: inline-flex;
  will-change: transform;
  transition: transform 44ms cubic-bezier(0.08, 0.96, 0.2, 1);
  z-index: 5;
}

.weapon-rig {
  transform-origin: 96px 80px;
  transition: transform 48ms cubic-bezier(0.08, 0.96, 0.2, 1);
}

.katana-smear {
  pointer-events: none;
  animation: smear-fade 115ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.ronin-svg,
.gunslinger-svg {
  overflow: visible;
}

.gun-core {
  filter: drop-shadow(0 0 4px rgba(251, 113, 133, 0.75));
}

.katana-edge {
  filter: drop-shadow(0 0 4px rgba(56, 189, 248, 0.75));
}

.is-fever .katana-edge {
  filter: drop-shadow(0 0 6px rgba(250, 204, 21, 0.9));
}

.ronin-upper {
  transform-origin: 84px 104px;
  transition: transform 75ms cubic-bezier(0.16, 1, 0.3, 1);
}

.ronin-head {
  transform-origin: 84px 54px;
  transition: transform 75ms cubic-bezier(0.16, 1, 0.3, 1);
}

.ronin-leg-back {
  transform-origin: 78px 104px;
  transition: transform 75ms cubic-bezier(0.16, 1, 0.3, 1);
}

.ronin-leg-front {
  transform-origin: 94px 100px;
  transition: transform 75ms cubic-bezier(0.16, 1, 0.3, 1);
}

.ronin-shadow {
  transform-origin: 86px 142px;
  transition: transform 75ms ease-out, opacity 75ms ease-out;
}

/* === RONIN POSES (Fast Grounded Samurai Stances + Snappy Swing Arcs) === */
/* 0: Low Forward Lunge + Downward Cleave */
.pose-slash-0 {
  transform: translate3d(clamp(165px, 27vw, 355px), 3px, 0);
}
.pose-slash-0 .ronin-upper {
  transform: rotate(15deg) translate(5px, 4px);
}
.pose-slash-0 .ronin-head {
  transform: rotate(-10deg);
}
.pose-slash-0 .ronin-leg-back {
  transform: rotate(14deg) translate(-3px, 2px);
}
.pose-slash-0 .ronin-leg-front {
  transform: rotate(-11deg) translate(5px, 2px);
}
.pose-slash-0 .weapon-rig {
  animation: swing-down 95ms cubic-bezier(0.08, 0.96, 0.2, 1) forwards;
}

/* 1: Rising Uppercut Slash */
.pose-slash-1 {
  transform: translate3d(clamp(170px, 28vw, 365px), 0px, 0);
}
.pose-slash-1 .ronin-upper {
  transform: rotate(-9deg) translateY(-2px);
}
.pose-slash-1 .ronin-head {
  transform: rotate(7deg);
}
.pose-slash-1 .ronin-leg-back {
  transform: rotate(6deg) translateY(1px);
}
.pose-slash-1 .ronin-leg-front {
  transform: rotate(-7deg) translate(2px, 1px);
}
.pose-slash-1 .weapon-rig {
  animation: swing-up 95ms cubic-bezier(0.08, 0.96, 0.2, 1) forwards;
}

/* 2: Sweeping Iai Horizontal Cut */
.pose-slash-2 {
  transform: translate3d(clamp(172px, 28.5vw, 370px), 3px, 0);
}
.pose-slash-2 .ronin-upper {
  transform: rotate(17deg) translate(6px, 3px);
}
.pose-slash-2 .ronin-head {
  transform: rotate(-12deg);
}
.pose-slash-2 .ronin-leg-back {
  transform: rotate(15deg) translate(-2px, 2px);
}
.pose-slash-2 .ronin-leg-front {
  transform: rotate(-12deg) translate(5px, 2px);
}
.pose-slash-2 .weapon-rig {
  animation: swing-reverse 95ms cubic-bezier(0.08, 0.96, 0.2, 1) forwards;
}

/* 3: Deep Piercing Thrust */
.pose-slash-3 {
  transform: translate3d(clamp(180px, 29.5vw, 382px), 3px, 0);
}
.pose-slash-3 .ronin-upper {
  transform: rotate(19deg) translate(9px, 4px);
}
.pose-slash-3 .ronin-head {
  transform: rotate(-14deg);
}
.pose-slash-3 .ronin-leg-back {
  transform: rotate(18deg) translate(-4px, 2px);
}
.pose-slash-3 .ronin-leg-front {
  transform: rotate(-15deg) translate(7px, 2px);
}
.pose-slash-3 .weapon-rig {
  animation: swing-thrust 92ms cubic-bezier(0.08, 0.98, 0.2, 1) forwards;
}

/* 4: Aerial Leap Drop-Cleave */
.pose-slash-4 {
  transform: translate3d(clamp(168px, 27.5vw, 360px), -20px, 0);
}
.pose-slash-4 .ronin-shadow {
  transform: translateY(20px) scale(0.72);
  opacity: 0.45;
}
.pose-slash-4 .ronin-upper {
  transform: rotate(-10deg);
}
.pose-slash-4 .ronin-head {
  transform: rotate(9deg);
}
.pose-slash-4 .ronin-leg-back {
  transform: rotate(16deg) translateY(-4px);
}
.pose-slash-4 .ronin-leg-front {
  transform: rotate(-18deg) translateY(-6px);
}
.pose-slash-4 .weapon-rig {
  animation: swing-aerial 100ms cubic-bezier(0.08, 0.96, 0.2, 1) forwards;
}

/* 5: Low Sweeping Cross-Cut */
.pose-slash-5 {
  transform: translate3d(clamp(176px, 29vw, 375px), 3px, 0);
}
.pose-slash-5 .ronin-upper {
  transform: rotate(12deg) translate(4px, 3px);
}
.pose-slash-5 .ronin-head {
  transform: rotate(-8deg);
}
.pose-slash-5 .ronin-leg-back {
  transform: rotate(12deg) translateY(2px);
}
.pose-slash-5 .ronin-leg-front {
  transform: rotate(-12deg) translate(4px, 2px);
}
.pose-slash-5 .weapon-rig {
  animation: swing-down 95ms cubic-bezier(0.08, 0.96, 0.2, 1) forwards;
}

/* Heavy Starburst Finisher Blitz */
.pose-finisher {
  transform: translate3d(clamp(188px, 31vw, 398px), 2px, 0);
}
.pose-finisher .ronin-shadow {
  transform: translateY(-2px) scale(1.12);
}
.pose-finisher .ronin-upper {
  transform: rotate(22deg) translate(9px, 4px);
}
.pose-finisher .ronin-head {
  transform: rotate(-16deg);
}
.pose-finisher .ronin-leg-back {
  transform: rotate(20deg) translate(-5px, 2px);
}
.pose-finisher .ronin-leg-front {
  transform: rotate(-16deg) translate(8px, 2px);
}
.pose-finisher .weapon-rig {
  animation: swing-heavy 155ms cubic-bezier(0.08, 0.96, 0.2, 1) forwards;
}

.gun-upper {
  transform-origin: 84px 104px;
  transition: transform 70ms cubic-bezier(0.16, 1, 0.3, 1);
}

.gun-head {
  transform-origin: 84px 54px;
  transition: transform 70ms cubic-bezier(0.16, 1, 0.3, 1);
}

.gun-leg-back {
  transform-origin: 78px 104px;
  transition: transform 70ms cubic-bezier(0.16, 1, 0.3, 1);
}

.gun-leg-front {
  transform-origin: 94px 100px;
  transition: transform 70ms cubic-bezier(0.16, 1, 0.3, 1);
}

.gun-shadow {
  transform-origin: 86px 142px;
  transition: transform 70ms ease-out, opacity 70ms ease-out;
}

.shell-casing {
  transform-origin: 119px 67px;
  animation: shell-eject 240ms cubic-bezier(0.2, 0.8, 0.4, 1) forwards;
}

.muzzle-ring {
  transform-origin: 178px 71px;
  animation: muzzle-shock 140ms ease-out forwards;
}

/* === GUNSLINGER POSES (6-Style Outlaw Quickdraw & Recoil Choreography) === */
/* 0: Quickdraw Hip-Snap */
.pose-gun-0 {
  transform: translate3d(-12px, 3px, 0);
}
.pose-gun-0 .gun-upper {
  transform: rotate(-8deg) translate(-2px, 2px);
}
.pose-gun-0 .gun-head {
  transform: rotate(7deg);
}
.pose-gun-0 .gun-leg-back {
  transform: rotate(12deg);
}
.pose-gun-0 .gun-leg-front {
  transform: rotate(-10deg) translateX(3px);
}
.pose-gun-0 .gun-rig {
  animation: gun-kick-snap 110ms cubic-bezier(0.14, 0.92, 0.3, 1) forwards;
}

/* 1: Aggressive Forward Stride Shot */
.pose-gun-1 {
  transform: translate3d(10px, 1px, 0);
}
.pose-gun-1 .gun-upper {
  transform: rotate(8deg) translateX(3px);
}
.pose-gun-1 .gun-head {
  transform: rotate(-6deg);
}
.pose-gun-1 .gun-leg-back {
  transform: rotate(14deg) translateX(-3px);
}
.pose-gun-1 .gun-leg-front {
  transform: rotate(-14deg) translateX(5px);
}
.pose-gun-1 .gun-rig {
  animation: gun-kick-level 110ms cubic-bezier(0.14, 0.92, 0.3, 1) forwards;
}

/* 2: Backstep Dodge-Shot */
.pose-gun-2 {
  transform: translate3d(-16px, 0, 0);
}
.pose-gun-2 .gun-upper {
  transform: rotate(-12deg) translateX(-4px);
}
.pose-gun-2 .gun-head {
  transform: rotate(10deg);
}
.pose-gun-2 .gun-leg-back {
  transform: rotate(18deg) translateX(-4px);
}
.pose-gun-2 .gun-leg-front {
  transform: rotate(-6deg);
}
.pose-gun-2 .gun-rig {
  animation: gun-kick-snap 110ms cubic-bezier(0.14, 0.92, 0.3, 1) forwards;
}

/* 3: Aerial Outlaw Jump-Shot */
.pose-gun-3 {
  transform: translate3d(-4px, -18px, 0);
}
.pose-gun-3 .gun-shadow {
  transform: translateY(18px) scale(0.72);
  opacity: 0.45;
}
.pose-gun-3 .gun-upper {
  transform: rotate(-6deg);
}
.pose-gun-3 .gun-head {
  transform: rotate(6deg);
}
.pose-gun-3 .gun-leg-back {
  transform: rotate(22deg) translateY(-6px);
}
.pose-gun-3 .gun-leg-front {
  transform: rotate(-20deg) translateY(-8px);
}
.pose-gun-3 .gun-rig {
  animation: gun-kick-down 115ms cubic-bezier(0.14, 0.92, 0.3, 1) forwards;
}

/* 4: Low Crouch Fan-the-Hammer */
.pose-gun-4 {
  transform: translate3d(-6px, 6px, 0);
}
.pose-gun-4 .gun-upper {
  transform: rotate(4deg) translateY(3px);
}
.pose-gun-4 .gun-head {
  transform: rotate(-4deg);
}
.pose-gun-4 .gun-leg-back {
  transform: rotate(16deg);
}
.pose-gun-4 .gun-leg-front {
  transform: rotate(-16deg) translateX(4px);
}
.pose-gun-4 .gun-rig {
  animation: gun-kick-fan 105ms cubic-bezier(0.14, 0.92, 0.3, 1) forwards;
}

/* 5: Stylish High-Kick Snap */
.pose-gun-5 {
  transform: translate3d(4px, -4px, 0);
}
.pose-gun-5 .gun-shadow {
  transform: translateY(4px) scale(0.92);
}
.pose-gun-5 .gun-upper {
  transform: rotate(-10deg);
}
.pose-gun-5 .gun-head {
  transform: rotate(9deg);
}
.pose-gun-5 .gun-leg-back {
  transform: rotate(10deg);
}
.pose-gun-5 .gun-leg-front {
  transform: rotate(-12deg) translateY(-3px);
}
.pose-gun-5 .gun-rig {
  animation: gun-kick-snap 110ms cubic-bezier(0.14, 0.92, 0.3, 1) forwards;
}

/* Heavy Railgun Blast Finisher */
.pose-gun-finisher {
  transform: translate3d(-24px, 2px, 0);
}
.pose-gun-finisher .gun-shadow {
  transform: translateY(-2px) scale(1.12);
}
.pose-gun-finisher .gun-upper {
  transform: rotate(-16deg) translate(-5px, 2px);
}
.pose-gun-finisher .gun-head {
  transform: rotate(12deg);
}
.pose-gun-finisher .gun-leg-back {
  transform: rotate(22deg) translateX(-6px);
}
.pose-gun-finisher .gun-leg-front {
  transform: rotate(-18deg) translateX(5px);
}
.pose-gun-finisher .gun-rig {
  animation: gun-kick-heavy 170ms cubic-bezier(0.12, 0.94, 0.25, 1) forwards;
}

/* === ARCHER POSES (Agile Step & Bow Release) === */
.pose-arch-0,
.pose-arch-2 {
  transform: translate3d(10px, -4px, 0) rotate(-3deg);
}
.pose-arch-0 .bow-rig,
.pose-arch-2 .bow-rig {
  transform: rotate(-8deg);
}

.pose-arch-1,
.pose-arch-3 {
  transform: translate3d(14px, -10px, 0) scale(0.98, 1.04) rotate(3deg);
}
.pose-arch-1 .bow-rig,
.pose-arch-3 .bow-rig {
  transform: rotate(6deg);
}

.pose-arch-finisher {
  transform: translate3d(20px, -16px, 0) scale(1.08, 0.96) rotate(-5deg);
}
.pose-arch-finisher .bow-rig {
  transform: rotate(-14deg) scale(1.08);
}

.pose-stumble {
  transform: translate3d(-14px, 2px, 0) rotate(-9deg);
}

.scarf-tail {
  transform-origin: 72px 62px;
  animation: scarf-wave 1.1s ease-in-out infinite alternate;
}

.scarf-tail-2 {
  transform-origin: 70px 68px;
  animation: scarf-wave 1.3s ease-in-out infinite alternate-reverse;
}

.coat-sway {
  transform-origin: 70px 92px;
  animation: coat-flutter 1.5s ease-in-out infinite alternate;
}

.pose-idle .weapon-rig {
  animation: weapon-ready 1.8s ease-in-out infinite;
}

.core-pulse,
.visor-pulse {
  animation: visor-glow 1.9s ease-in-out infinite alternate;
}

.afterimage-ghost {
  position: absolute;
  left: -18px;
  top: 0;
  pointer-events: none;
  filter: blur(0.6px);
  animation: ghost-fade 195ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.afterimage-ghost-mid {
  left: 68px;
  animation-duration: 165ms;
  animation-delay: 20ms;
}

.ground-wind {
  position: absolute;
  left: -48px;
  bottom: 14px;
  pointer-events: none;
  filter: drop-shadow(0 0 6px rgba(56, 189, 248, 0.65));
  animation: wind-dash 165ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.ground-wind.archer {
  filter: drop-shadow(0 0 6px rgba(52, 211, 153, 0.65));
}

.is-fever .ground-wind {
  filter: drop-shadow(0 0 8px rgba(250, 204, 21, 0.85));
}

.wind-svg {
  display: block;
}

.fever-aura {
  position: absolute;
  inset: 10px 18px;
  border-radius: 9999px;
  background: radial-gradient(circle, rgba(250, 204, 21, 0.32) 0%, transparent 70%);
  pointer-events: none;
  animation: aura-pulse 0.75s ease-in-out infinite alternate;
}

@keyframes ronin-breathe {
  0%, 100% {
    transform: translate3d(0, 0, 0) scaleY(1);
  }
  50% {
    transform: translate3d(0, -4px, 0) scaleY(1.015);
  }
}

@keyframes weapon-ready {
  0%, 100% {
    transform: rotate(0deg) translateY(0px);
  }
  50% {
    transform: rotate(-3.5deg) translateY(-1.5px);
  }
}

@keyframes coat-flutter {
  0% {
    transform: rotate(0deg) skewX(0deg);
  }
  100% {
    transform: rotate(4deg) skewX(-3deg);
  }
}

@keyframes visor-glow {
  0% {
    opacity: 0.78;
  }
  100% {
    opacity: 1;
  }
}

@keyframes scarf-wave {
  from {
    transform: rotate(-4deg) scaleX(0.95);
  }
  to {
    transform: rotate(7deg) scaleX(1.06);
  }
}

@keyframes ghost-fade {
  from {
    opacity: 0.9;
    transform: translate3d(0, 0, 0) skewX(-7deg);
  }
  to {
    opacity: 0;
    transform: translate3d(28px, 0, 0) skewX(-14deg) scaleX(1.06);
  }
}

@keyframes wind-dash {
  from {
    opacity: 0.95;
    transform: translate3d(-16px, 0, 0) scaleX(0.55);
  }
  to {
    opacity: 0;
    transform: translate3d(44px, 0, 0) scaleX(1.22);
  }
}

@keyframes aura-pulse {
  from {
    transform: scale(0.94);
    opacity: 0.7;
  }
  to {
    transform: scale(1.12);
    opacity: 1;
  }
}

/* Lightning-Fast Anime Sword-Swing: 22ms Snap Strike + Follow-Through Settle */
@keyframes swing-down {
  0% {
    transform: rotate(-72deg) translate(-4px, -6px);
  }
  26% {
    transform: rotate(56deg) translate(11px, 4px);
  }
  100% {
    transform: rotate(46deg) translate(8px, 3px);
  }
}

@keyframes swing-up {
  0% {
    transform: rotate(58deg) translate(-2px, 6px);
  }
  26% {
    transform: rotate(-70deg) translate(9px, -6px);
  }
  100% {
    transform: rotate(-58deg) translate(6px, -4px);
  }
}

@keyframes swing-reverse {
  0% {
    transform: rotate(62deg) translateX(-4px);
  }
  26% {
    transform: rotate(-58deg) translateX(11px);
  }
  100% {
    transform: rotate(-46deg) translateX(8px);
  }
}

@keyframes smear-fade {
  0% {
    opacity: 0.95;
    transform: scale(0.95);
  }
  100% {
    opacity: 0;
    transform: scale(1.06);
  }
}

@keyframes swing-thrust {
  0% {
    transform: rotate(-4deg) translateX(-12px);
  }
  25% {
    transform: rotate(3deg) translateX(22px);
  }
  100% {
    transform: rotate(3deg) translateX(17px);
  }
}

@keyframes swing-aerial {
  0% {
    transform: rotate(-84deg) translate(-4px, -8px);
  }
  28% {
    transform: rotate(48deg) translate(8px, 4px);
  }
  100% {
    transform: rotate(38deg) translate(5px, 2px);
  }
}

@keyframes swing-heavy {
  0% {
    transform: rotate(-74deg) scale(1.06);
  }
  22% {
    transform: rotate(60deg) scale(1.16) translateX(10px);
  }
  52% {
    transform: rotate(-52deg) scale(1.15) translateX(7px);
  }
  78% {
    transform: rotate(52deg) scale(1.14) translateX(9px);
  }
  100% {
    transform: rotate(46deg) scale(1.12) translateX(8px);
  }
}
@keyframes gun-kick-snap {
  0% {
    transform: rotate(4deg) translateX(2px);
  }
  35% {
    transform: rotate(-20deg) translateX(-6px);
  }
  100% {
    transform: rotate(-8deg) translateX(-2px);
  }
}

@keyframes gun-kick-level {
  0% {
    transform: rotate(0deg) translateX(4px);
  }
  40% {
    transform: rotate(-10deg) translateX(-5px);
  }
  100% {
    transform: rotate(-3deg) translateX(0px);
  }
}

@keyframes gun-kick-down {
  0% {
    transform: rotate(16deg) translateY(2px);
  }
  45% {
    transform: rotate(-4deg) translate(-4px, -2px);
  }
  100% {
    transform: rotate(8deg);
  }
}

@keyframes gun-kick-fan {
  0% {
    transform: rotate(10deg);
  }
  35% {
    transform: rotate(-18deg) translateX(-4px);
  }
  70% {
    transform: rotate(6deg);
  }
  100% {
    transform: rotate(-10deg);
  }
}

@keyframes gun-kick-heavy {
  0% {
    transform: rotate(6deg) scale(1.05);
  }
  35% {
    transform: rotate(-26deg) translateX(-10px) scale(1.1);
  }
  100% {
    transform: rotate(-14deg) translateX(-4px) scale(1.06);
  }
}

@keyframes shell-eject {
  0% {
    opacity: 1;
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  40% {
    opacity: 1;
    transform: translate3d(-16px, -22px, 0) rotate(-140deg);
  }
  100% {
    opacity: 0;
    transform: translate3d(-34px, 14px, 0) rotate(-320deg);
  }
}

@keyframes muzzle-shock {
  0% {
    opacity: 0.95;
    transform: scale(0.5);
  }
  100% {
    opacity: 0;
    transform: scale(1.9, 1.5);
  }
}
</style>
