<!-- ========================================================================================= -->
<!--                      TYPING FIGHT // KEYSTROKE COMBAT ARENA HERO                          -->
<!-- ========================================================================================= -->

<div align="center">

  <!-- Self-Hosted High-Resolution Animated Arena Hero Banner -->
  <a href="https://github.com/Cell1991/Typing-fight">
    <img src="./docs/assets/hero-banner.svg" alt="Typing Fight — Keystroke Combat Arena Hero Banner" width="100%" />
  </a>

  <br/><br/>

  <!-- Responsive Keystroke Combat Typing Stream -->
  <a href="https://github.com/Cell1991/Typing-fight">
    <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=700&size=15&pause=1300&color=38BDF8&center=true&vCenter=true&width=760&height=40&lines=%3E+arena.init()+--hero+%22Shadow+Ronin+%7C+Viper+Gunslinger+%7C+Sylvan+Archer%22;%3E+strike.combo(20)+--mode+%22FEVER+2X+OVERDRIVE+%5BSOLAR+GOLD%5D%22;%3E+ws.connect(%22ws%3A%2F%2Flocalhost%3A5101%22)+--flags+%22TCP_NODELAY+%7C+deflate%3Dfalse%22;%3E+synth.audio()+--engine+%22Zero-Asset+Pentatonic+%2B+Bandpass+Gunshot+API%22;%3E+caret.glide()+--smoothing+%22alpha+%3D+1+-+exp(-28*dt)+%40+144Hz%22" width="100%" alt="Typing Fight Live Command Stream" />
  </a>

  <br/>

  <!-- TECHNOLOGY STACK & ARENA STATUS BADGES -->
  <p align="center">
    <a href="https://vuejs.org/"><img src="https://img.shields.io/badge/Vue-3.5-141e30?style=for-the-badge&logo=vuedotjs&logoColor=34d399&labelColor=0f172a" alt="Vue 3.5" /></a>
    <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-6.0-141e30?style=for-the-badge&logo=typescript&logoColor=38bdf8&labelColor=0f172a" alt="TypeScript 6" /></a>
    <a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-8.3-141e30?style=for-the-badge&logo=vite&logoColor=facc15&labelColor=0f172a" alt="Vite 8" /></a>
    <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-WebSocket_ws-141e30?style=for-the-badge&logo=nodedotjs&logoColor=34d399&labelColor=0f172a" alt="Node.js ws" /></a>
    <img src="https://img.shields.io/badge/Latency-TCP__NODELAY_0ms-141e30?style=for-the-badge&logo=speedtest&logoColor=fb923c&labelColor=0f172a" alt="TCP_NODELAY" />
    <img src="https://img.shields.io/badge/Audio-Procedural_WebAudio-141e30?style=for-the-badge&logo=audiomack&logoColor=facc15&labelColor=0f172a" alt="Procedural Web Audio" />
    <img src="https://img.shields.io/badge/Graphics-100%25_Vector_SVG-141e30?style=for-the-badge&logo=svg&logoColor=38bdf8&labelColor=0f172a" alt="100% Vector SVG" />
  </p>

  <br/>

  <strong>A high-precision Keystroke Combat Arena fusing Monkeytype-clean typing ergonomics with articulated anime vector combat, 3 distinct fighter classes, FEVER 2× overdrive combos, procedural zero-asset Web Audio synthesis, live QWERTY keymap &amp; WPM telemetry, and a zero-delay 1v1 WebSocket duel engine.</strong>

  <br/><br/>

  <!-- INTERACTIVE MECHANICAL KEYCAP NAVIGATION MATRIX (8 Clickable SVG Cards) -->
  <p align="center">
    <a href="#core-engine"><img src="./docs/assets/nav-01.svg" alt="01. Core Engine" width="24%" /></a>
    <a href="#fighter-roster"><img src="./docs/assets/nav-02.svg" alt="02. Fighter Roster" width="24%" /></a>
    <a href="#combat-math"><img src="./docs/assets/nav-03.svg" alt="03. Combat &amp; Fever" width="24%" /></a>
    <a href="#game-modes"><img src="./docs/assets/nav-04.svg" alt="04. Game Modes" width="24%" /></a>
  </p>
  <p align="center">
    <a href="#telemetry-audio"><img src="./docs/assets/nav-05.svg" alt="05. Telemetry &amp; Audio" width="24%" /></a>
    <a href="#architecture"><img src="./docs/assets/nav-06.svg" alt="06. System Architecture" width="24%" /></a>
    <a href="#protocol-tree"><img src="./docs/assets/nav-07.svg" alt="07. Protocol &amp; Tree" width="24%" /></a>
    <a href="#quick-start"><img src="./docs/assets/nav-08.svg" alt="08. Quick Start" width="24%" /></a>
  </p>

</div>

---

<!-- ========================================================================================= -->
<!--                         01. ARENA ENGINE & CORE HIGHLIGHTS                                -->
<!-- ========================================================================================= -->

<a id="core-engine"></a>

<div align="center">
  <img src="./docs/assets/sec-01.svg" width="100%" alt="01 // Arena Engine &amp; Core Highlights" />
  <br/><br/>
  <img src="./docs/assets/bento-highlights.svg" width="100%" alt="Typing Fight 6 Core Engineering Pillars" />
</div>

<br/>

### What Makes Typing Fight Distinct

- **Monkeytype-Clean Ergonomics × Combat Juice**  
  Combines a distraction-free twilight slate-navy workspace (`#162033` radial arena) that dims side rails while typing (`is-typing-focus`) with reactive slash flurries, supersonic plasma tracers, floating crit callouts, and `140ms` impact screen-shake on every word finisher.
- **Frame-Rate Independent Smooth Glide Caret (`60–144Hz`)**  
  Driven by a dedicated `requestAnimationFrame` exponential smoothing loop ($\alpha = 1 - e^{-28\Delta t}$) with `translate3d` GPU compositing and Vue `v-memo` word virtualization so high-WPM bursts stay zero-jank.
- **Zero-Asset 100% Vector & Procedural Stack**  
  Every fighter rig, slash arc, Mach-cone tracer, wind arrow, enemy sprite, WPM chart, mechanical keycap, and sound effect is rendered or synthesized natively in code—zero external spritesheets, chart libraries, or `.mp3` files.
- **Bilingual Smart Input Protection**  
  Actively inspects `navigator.keyboard.getLayoutMap()` alongside Unicode range checks (`\u0E00–\u0E7F`) to surface an instant **`Thai Layout Active — Switch keyboard to EN`** guard plus a live **`Caps Lock is ON`** indicator before typos ruin a combo.
- **Persistent Workspace State**  
  Hero selection, typing mode, custom time/word limits, punctuation/number toggles, custom practice text, sound/keymap visibility, and Solo/Online preference automatically persist to `localStorage` (`typing-fight:settings:v1`).

<br/>

---

<!-- ========================================================================================= -->
<!--                       02. VECTOR FIGHTER ROSTER & ENEMY TARGETS                           -->
<!-- ========================================================================================= -->

<a id="fighter-roster"></a>

<div align="center">
  <img src="./docs/assets/sec-02.svg" width="100%" alt="02 // Vector Fighter Roster &amp; Enemy Targets" />
  <br/><br/>
  <img src="./docs/assets/fighter-roster.svg" width="100%" alt="Shadow Ronin, Viper Gunslinger, and Sylvan Archer Vector Dossier" />
</div>

<br/>

### Playable Fighter Classes (`FighterCharacter.vue`)

| Fighter Class | Archetype &amp; Accent | Light Hit Visuals | Word Finisher Visuals | Attack Hold | Audio Signature |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **Shadow Ronin**<br/>`id: 'ronin'` | **Melee • Iai Cross-Slash**<br/>Sky Cyan `#38bdf8` | 6 directional katana poses (`pose-slash-0..5`), motion-blur smear, dual afterimage dash ghosts, blade-wind echo | 7-strike **Starburst Flurry** (1 piercing thrust + 6 directional slash arcs) + double shockwave ring | `135ms` / `215ms` | C-Major Pentatonic triangle chimes (`×1.25` in Fever) |
| **Viper Gunslinger**<br/>`id: 'gunslinger'` | **Ranged • Railgun Burst**<br/>Blaze Orange `#fb923c` | 6 recoil poses (`pose-gun-0..5`), ejecting brass shell casings, multi-layered muzzle flash, supersonic plasma tracers | 3-round angled **Railgun Spread** (`-4.2°`, `+0.4°`, `+4.5°`) + horizontal piercing flare + double shockwave | `115ms` / `185ms` | 3-layer procedural gunshot (triangle thump + bandpass &amp; highpass noise) |
| **Sylvan Archer**<br/>`id: 'archer'` | **Ranged • Triple Volley**<br/>Emerald Mint `#34d399` | 4 bow-draw poses (`pose-arch-0..3`), dynamic bowstring tension draw, wind-slipstream starlight arrows | 3-arrow fanned **Triple Volley** (`-7.5°`, `-0.5°`, `+6.8°`) + emerald star-burst shockwave | `95ms` / `160ms` | C-Major Pentatonic triangle chimes (`×1.25` in Fever) |

### Handcrafted Enemy Target Sprites (`EnemyTarget.vue`)

In **Solo Arena**, players spar continuously against the **Iron Sparring Automaton (`Straw Dummy`, `∞` HP)** for uninterrupted WPM &amp; combo flow, while `EnemyTarget.vue` also ships **4 additional geometric SVG boss/enemy archetypes** ready for stage progression:

| Sprite ID | Target Archetype | Visual Palette &amp; Design |
| :--- | :--- | :--- |
| `dummy` *(Active Solo)* | **Iron Sparring Automaton** | Armored steel crossbar torso, glowing orange-gold rune core, visor slit |
| `slime` | **Abyssal Crystal Slime** | Faceted emerald-jade crystal body with suspended floating crystal core |
| `chest` | **Runic Vault Chest** | Slate-iron vault reinforced with burnished gold bands &amp; diamond lock crest |
| `mushroom` | **Crimson Spore Knight** | Armored stalk warrior crowned with a razor-edged crimson cap &amp; glowing eyes |
| `dragon` | **Obsidian Wyrm (Boss)** | Winged violet-obsidian armored wyrm with golden horns &amp; luminous core |

<br/>

---

<!-- ========================================================================================= -->
<!--                        03. COMBAT FORMULA & FEVER 2X OVERDRIVE                            -->
<!-- ========================================================================================= -->

<a id="combat-math"></a>

<div align="center">
  <img src="./docs/assets/sec-03.svg" width="100%" alt="03 // Combat Formula &amp; FEVER 2X Overdrive" />
  <br/><br/>
  <img src="./docs/assets/combat-fever-loop.svg" width="100%" alt="Keystroke-to-Combat Flow and FEVER 2X Multiplier Pipeline" />
</div>

<br/>

### Authoritative Damage &amp; Combo Equations (`App.vue`)

Every keystroke directly drives fighter animation, audio pitch, and combat output:

$$\text{WPM Bonus} = \left\lfloor \frac{\text{WPM}}{15} \right\rfloor \times \begin{cases} 4 & \text{if Finisher (clean word + Space)} \\ 1 & \text{if Light Hit (correct character)} \end{cases}$$

$$\text{Combo Multiplier} = \begin{cases} 2.0 & \text{if Combo} \ge 20 \;\; (\textbf{FEVER 2X}) \\ 1 + \min\!\left(0.5,\; \text{Combo} \times 0.02\right) & \text{if Combo} < 20 \end{cases}$$

$$\text{Damage} = \max\!\Big(1,\; \operatorname{round}\!\big((\text{Base} + \text{WPM Bonus}) \times \text{Combo Multiplier}\big)\Big)$$

| Combat Trigger | Base DMG | Combo Effect | Visual &amp; Audio Feedback |
| :--- | :---: | :--- | :--- |
| **Correct Character** *(Light Hit)* | `8` | `Combo + 1` | Hero pose cycle, 3 impact sparks, floating `-DMG`, hit SFX |
| **Exact Word + `Space`** *(Finisher)* | `24` | `Combo + 1`, `Words + 1` | Class burst (7-hit Starburst / 3-round Railgun / 3-arrow Volley), 7 sparks, `140ms` arena shake, floating `-DMG!`, finisher SFX |
| **20+ Consecutive Hits** *(FEVER 2×)* | `2.0×` | Active until miss | Fighter aura, weapons, keymap hits, projectiles &amp; live graph shift to **Solar Gold (`#facc15`)**, floating `-DMG CRIT!` |
| **Typo / Wrong Space** *(Miss)* | `0` | `Combo → 0` | Hero `pose-stumble` (`200ms`), crimson keycap flash, floating `MISS`, sawtooth buzz, error marker logged on WPM charts |

> **Typing Flow Ergonomics:** Supports up to `word.length + 6` overtype characters cleanly in-line, plus intelligent `Backspace` that edits the current word or seamlessly steps back into a mistyped previous word without breaking layout alignment.

<br/>

---

<!-- ========================================================================================= -->
<!--                     04. SOLO MODES, MODIFIERS & 1V1 ONLINE DUEL                           -->
<!-- ========================================================================================= -->

<a id="game-modes"></a>

<div align="center">
  <img src="./docs/assets/sec-04.svg" width="100%" alt="04 // Solo Modes, Modifiers &amp; 1v1 Online Duel" />
  <br/><br/>
  <img src="./docs/assets/game-modes.svg" width="100%" alt="Solo Practice Modes and 1v1 Online PvP Arena Overview" />
</div>

<br/>

### Solo Practice Modes &amp; Adaptive Lexicon (`words.ts`)

| Mode | Configuration Presets | Behavior &amp; Completion Rule |
| :--- | :--- | :--- |
| **`endless`** | Continuous Run | Automatically streams fresh 18-word batches whenever fewer than 20 words remain in the queue. |
| **`time`** | `15s` • `30s` • `60s` • `120s` • Custom (`5–3600s`) | Countdown starts on first keystroke; triggers the full Monkeytype-style post-run summary at `0s`. |
| **`words`** | `10` • `25` • `50` • `100` • Custom (`3–500`) | Fixed-length sprint with auto-completion on the final character of the last word. |
| **`quote`** | 12 Curated Quotes | Cycles through handcrafted discipline, swordplay, and software craftsmanship quotes without immediate repeats. |
| **`custom`** | Inline Text Editor | Paste or author any custom passage; tokenized and persisted locally for focused drills. |

- **Adaptive 3-Tier Word Bank (`500+` Curated Words):** Draws from `EASY_WORDS`, `MEDIUM_WORDS`, and `CHALLENGE_WORDS` with a 16-word sliding de-duplication window so words never feel repetitive.
- **Live Modifiers (for `endless`, `time`, `words`):**
  - **`@ Punctuation`:** Smart sentence capitalization plus `,`, `.`, `;`, `!`, `?` tails (`18%` roll) that auto-capitalize the next word after terminal punctuation.
  - **`# Numbers`:** Injects random 2-, 3-, and 4-digit numeric tokens (`14%` roll) to train top-row precision.

### 1v1 Online PvP Arena (`useOnlineMatch.ts` &amp; `apps/server/index.mjs`)

1. Switch the top pill from **`Solo`** to **`Online`**.
2. Click **`Create Room`** to generate a unique **4-digit room code** (with 1-click Copy) or enter a friend's code and click **`Join`**.
3. Pick or switch fighters freely in the lobby—both clients see live mirrored hero updates (`opp_hero`).
4. Click **`Start Duel`**: both players receive the **exact same 180-word deck** and **1,500 HP** each. Every correct keystroke and word finisher deals live damage across the arena until one fighter reaches `0 HP`, displaying the **`VICTORY` / `DEFEAT`** analytics summary with opponent WPM and a 1-click **`Rematch`** button.

<br/>

---

<!-- ========================================================================================= -->
<!--                   05. LIVE TELEMETRY, KEYMAP & PROCEDURAL AUDIO                           -->
<!-- ========================================================================================= -->

<a id="telemetry-audio"></a>

<div align="center">
  <img src="./docs/assets/sec-05.svg" width="100%" alt="05 // Live Telemetry, Keymap &amp; Procedural Audio" />
  <br/><br/>
  <img src="./docs/assets/telemetry-showcase.svg" width="100%" alt="Live WPM Chart, Post-Run Analytics, Mechanical QWERTY Keymap, and Web Audio Engine" />
</div>

<br/>

### Real-Time Analytics, Keymap &amp; Audio Breakdown

| Subsystem | Module | Engineering Implementation |
| :--- | :--- | :--- |
| **Live WPM Sparkline** | `LiveTypingGraph.vue` | Samples a 2.5-second sliding timestamp window every `500ms` (up to 36 smoothed points via `0.22 / 0.56 / 0.22` kernel + cubic Bézier path), dashed average WPM guide, peak tracker, and rose error pips along the top edge. |
| **Post-Run Result Screen** | `RunResultScreen.vue` | Wide Monkeytype-style dual-curve SVG chart plotting **Net WPM** (`#facc15`), **Raw Burst WPM** (`#64748b`), and `×` miss markers, alongside Big KPIs (`wpm`, `acc`), **Pace Consistency** ($100 \times (1 - \sigma / \mu)$), character counts, total damage, best combo, and online verdict. |
| **Interactive Mechanical Keymap** | `LiveKeymap.vue` | Staggered 4-row QWERTY layout with home-row ridges on `F` &amp; `J`, shifted-symbol normalization (`? → /`, `" → '`, `: → ;`), instant cyan/gold hit glow, and crimson error flash (`130ms` pulse). |
| **Procedural Web Audio Engine** | `utils/sound.ts` | Lazily initializes `AudioContext` + cached white-noise `AudioBuffer`. Synthesizes ascending **C-Major Pentatonic** (`523.25 → 1046.5 Hz`) chimes for Ronin &amp; Archer, **3-layer bandpass/highpass gunshots** + lowpass railgun booms for Gunslinger, sawtooth miss buzzes, and 4-note arpeggio stage-clear fanfares. |

<br/>

---

<!-- ========================================================================================= -->
<!--                  06. MONOREPO & REAL-TIME WEBSOCKET ARCHITECTURE                          -->
<!-- ========================================================================================= -->

<a id="architecture"></a>

<div align="center">
  <img src="./docs/assets/sec-06.svg" width="100%" alt="06 // Monorepo &amp; Real-Time WebSocket Architecture" />
  <br/><br/>
  <img src="./docs/assets/architecture-flow.svg" width="100%" alt="Typing Fight Monorepo and Low-Latency WebSocket Data Flow" />
</div>

<br/>

### Zero-Delay Multiplayer Engineering

- **Nagle's Algorithm Disabled (`TCP_NODELAY`):** Every incoming WebSocket connection immediately invokes `req.socket?.setNoDelay?.(true)` in `apps/server/index.mjs` so tiny keystroke JSON packets flush onto the wire immediately without TCP buffering stalls.
- **Compression Bypass (`perMessageDeflate: false`):** Eliminates per-frame zlib compression CPU &amp; latency overhead for small real-time strike frames (`~60 bytes`).
- **Optimistic Client Prediction (`0ms` Perceived Latency):** `useOnlineMatch.ts` decrements the opponent's displayed HP bar locally on keystroke dispatch while streaming `hit` to the authoritative server, which clamps damage to `[1..180]`, tracks canonical HP, relays `opp_hit`, and declares `match_over` at `0 HP`.
- **Unified Single-Command Dev Orchestrator (`dev.mjs`):** Spawns both the Node.js WebSocket server (`:5101`, hot-reloaded via `node --watch`) and the Vite 8 frontend (`:5001`, `strictPort: true`) concurrently with clean `SIGINT`/`SIGTERM` teardown.

<br/>

---

<!-- ========================================================================================= -->
<!--                  07. WEBSOCKET PROTOCOL & PROJECT DIRECTORY TREE                          -->
<!-- ========================================================================================= -->

<a id="protocol-tree"></a>

<div align="center">
  <img src="./docs/assets/sec-07.svg" width="100%" alt="07 // WebSocket Protocol &amp; Project Directory Tree" />
</div>

<br/>

### WebSocket JSON Event Specification (`ws://localhost:5101`)

| Direction | Event `t` | Payload Fields | Purpose |
| :---: | :--- | :--- | :--- |
| **Client → Server** | `create` | `{ t: 'create', heroId }` | Creates a new 4-digit room (`1000–9999`) and assigns sender to Slot 1 |
| **Client → Server** | `join` | `{ t: 'join', code, heroId }` | Joins an existing room by 4-digit code (max 2 players) |
| **Client → Server** | `hero` | `{ t: 'hero', heroId }` | Updates fighter class in lobby &amp; notifies opponent (`opp_hero`) |
| **Client → Server** | `start` / `rematch` | `{ t: 'start' }` | Resets both fighters to `1500 HP` and deals a shared 180-word duel deck |
| **Client → Server** | `hit` | `{ t: 'hit', d, h, f, w, c }` | Sends damage (`d`, clamped `1..180`), heavy (`h`), fever (`f`), WPM (`w`), combo (`c`) |
| **Client → Server** | `leave` | `{ t: 'leave' }` | Leaves current room cleanly and notifies opponent |
| **Server → Client** | `room_state` | `{ t, code, status, maxHp, mySlot, p1, p2 }` | Authoritative lobby &amp; slot synchronization snapshot |
| **Server → Client** | `match_start` | `{ t, words, maxHp, mySlot, p1Hero, p2Hero }` | Starts duel with identical 180-word array for both fighters |
| **Server → Client** | `opp_hit` | `{ t, d, h, f, w, c, myHp, oppHp }` | Zero-delay strike relay triggering mirrored opponent attack &amp; floating damage |
| **Server → Client** | `match_over` | `{ t, winnerSlot, myHp, oppHp, oppWpm }` | Finalizes duel when a player hits `0 HP` and opens the result/rematch screen |
| **Server → Client** | `opp_hero` / `opp_left` / `error` | `{ t, heroId \| message }` | Real-time hero swap, disconnect fallback to lobby, or room validation errors |

### Monorepo Directory Tree

```text
Typing-fight/
├── docs/
│   └── assets/                         # 24 Custom Self-Hosted Animated SVG Visuals
│       ├── hero-banner.svg             # Twilight Slate-Navy Arena Hero (Ronin vs Gunslinger)
│       ├── nav-01.svg ... nav-08.svg   # Interactive Mechanical Keycap Navigation Cards
│       ├── sec-01.svg ... sec-08.svg   # Numbered Keycap Section Header Dividers
│       ├── bento-highlights.svg        # 6-Pillar Arena Engine Bento Matrix
│       ├── fighter-roster.svg          # 3 Articulated Vector Hero Dossiers
│       ├── combat-fever-loop.svg       # Keystroke-to-Damage & FEVER 2X State Pipeline
│       ├── game-modes.svg              # 5 Solo Modes, Modifiers & 1v1 PvP Overview
│       ├── telemetry-showcase.svg      # WPM Analytics Chart, QWERTY Keymap & Synth Audio
│       ├── architecture-flow.svg       # Monorepo & TCP_NODELAY WebSocket Flow Diagram
│       └── footer.svg                  # Signature Typing Fight Footer Banner
├── apps/
│   ├── server/                         # Real-Time 1v1 WebSocket Relay Server (Port 5101)
│   │   ├── index.mjs                   # ws Server, TCP_NODELAY, Room Map, 180-Word Deck & KO Judge
│   │   └── package.json                # Node.js ESM & ws ^8.18.0
│   └── web/                            # Vue 3.5 + TypeScript 6 + Vite 8 Client (Port 5001)
│       ├── public/
│       │   ├── favicon.svg             # Signature Mechanical Keycap + Katana Slash Icon
│       │   └── icons.svg               # App Icon Assets
│       ├── src/
│       │   ├── components/
│       │   │   ├── FighterCharacter.vue  # 3 Articulated SVG Fighters & Attack Pose Rigs (1,382 lines)
│       │   │   ├── EnemyTarget.vue       # 5 Geometric Vector Enemy Targets (Dummy to Dragon)
│       │   │   ├── LiveKeymap.vue        # Staggered QWERTY Mechanical Keycap Visualizer
│       │   │   ├── LiveTypingGraph.vue   # 500ms Sliding-Window Smoothed WPM Sparkline
│       │   │   └── RunResultScreen.vue   # Monkeytype-Style Dual WPM/Raw Analytics & Rematch
│       │   ├── composables/
│       │   │   └── useOnlineMatch.ts     # WebSocket Lifecycle, Room Sync & Optimistic HP
│       │   ├── data/
│       │   │   ├── words.ts              # 500+ Curated 3-Tier Words, 12 Quotes & Generators
│       │   │   └── enemies.ts            # Stage Enemy Templates & Scaling Definitions
│       │   ├── utils/
│       │   │   └── sound.ts              # Zero-Asset Procedural Web Audio Synthesizer
│       │   ├── App.vue                   # Core Typing Engine, Smooth Caret, Combat VFX & HUD
│       │   ├── style.css                 # Twilight Slate-Navy Arena Theme & Combat Keyframes
│       │   └── main.ts                   # Vue 3 Application Bootstrap
│       ├── index.html                    # Entry HTML ("Typing Fight — Keystroke Combat Arena")
│       ├── vite.config.ts                # Vite 8 Dev & Preview Config (Strict Port 5001)
│       └── package.json                  # Vue 3.5, TypeScript 6, Vite 8 & vue-tsc
├── dev.mjs                             # Concurrent Full-Stack Monorepo Dev Orchestrator
├── package.json                        # Root Workspace Scripts (dev, build, preview)
└── README.md                           # Project Documentation
```

<br/>

---

<!-- ========================================================================================= -->
<!--                    08. QUICK START, SCRIPTS & ENVIRONMENT CONFIG                          -->
<!-- ========================================================================================= -->

<a id="quick-start"></a>

<div align="center">
  <img src="./docs/assets/sec-08.svg" width="100%" alt="08 // Quick Start, Scripts &amp; Environment Config" />
</div>

<br/>

### Prerequisites

- **Node.js `20+`** (ESM + `--watch` flag support) and **npm**

### 1. Clone &amp; Install Dependencies

```bash
# 1. Clone the repository
git clone https://github.com/Cell1991/Typing-fight.git
cd Typing-fight

# 2. Install WebSocket relay server dependencies
npm --prefix apps/server install

# 3. Install Vue 3 frontend dependencies
npm --prefix apps/web install
```

### 2. Launch Full Arena (Frontend + 1v1 WebSocket Server)

```bash
# Runs both apps/server (:5101) and apps/web (:5001) concurrently via dev.mjs
npm run dev
```

Open **`http://localhost:5001`** in two browser tabs (or across devices on your LAN) to test **Solo Arena** and **1v1 Online Duel** immediately!

### Available Scripts &amp; Environment Variables

| Command / Variable | Default / Scope | Description |
| :--- | :--- | :--- |
| `npm run dev` | `:5001` + `:5101` | Starts both the Vite frontend and Node.js WebSocket relay server together |
| `npm run dev:web` | `http://localhost:5001` | Launches only the Vue 3 + Vite 8 client (`strictPort: true`) |
| `npm run dev:server` | `ws://localhost:5101` | Launches only the WebSocket relay server with `node --watch` |
| `npm run build` | `apps/web/dist` | Runs strict TypeScript check (`vue-tsc -b`) and Vite production bundle |
| `npm run preview` | `http://localhost:5001` | Serves the production bundle locally for verification |
| `PORT` *(Server Env)* | `5101` | Overrides the listening port of `apps/server/index.mjs` |
| `VITE_WS_URL` *(Web Env)* | `ws://<host>:5101` | Points the frontend client to a custom remote or `wss://` WebSocket endpoint |

<br/>

---

<!-- ========================================================================================= -->
<!--                                        FOOTER                                             -->
<!-- ========================================================================================= -->

<div align="center">
  <a href="https://github.com/Cell1991/Typing-fight">
    <img src="./docs/assets/footer.svg" alt="Typing Fight Footer Banner" width="100%" />
  </a>
</div>
