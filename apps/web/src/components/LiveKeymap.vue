<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  pressedKey: string
  pressedOk: boolean
  nextKey?: string
  isFever: boolean
}>()

const SHIFTED_MAP: Record<string, string> = {
  '?': '/',
  '"': "'",
  ':': ';',
  '<': ',',
  '>': '.',
  '{': '[',
  '}': ']',
}

function normalizeForMap(k: string): string {
  if (!k) return ''
  return SHIFTED_MAP[k] ?? k.toLowerCase()
}

const normPressed = computed(() => normalizeForMap(props.pressedKey))

const ROW_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'] as const
const ROW_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"] as const
const ROW_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'] as const
</script>

<template>
  <div class="keymap" :class="{ 'keymap-fever': isFever }" aria-hidden="true">
    <div class="km-row">
      <div
        v-for="k in ROW_1"
        :key="k"
        class="km-key"
        :class="{
          'is-hit': normPressed === k && pressedOk,
          'is-err': normPressed === k && !pressedOk,
        }"
      >
        {{ k }}
      </div>
    </div>

    <div class="km-row row-2">
      <div
        v-for="k in ROW_2"
        :key="k"
        class="km-key"
        :class="{
          'is-home': k === 'f' || k === 'j',
          'is-hit': normPressed === k && pressedOk,
          'is-err': normPressed === k && !pressedOk,
        }"
      >
        {{ k }}
      </div>
    </div>

    <div class="km-row row-3">
      <div
        v-for="k in ROW_3"
        :key="k"
        class="km-key"
        :class="{
          'is-hit': normPressed === k && pressedOk,
          'is-err': normPressed === k && !pressedOk,
        }"
      >
        {{ k }}
      </div>
    </div>

    <div class="km-row">
      <div
        class="km-key km-space"
        :class="{
          'is-hit': normPressed === ' ' && pressedOk,
          'is-err': normPressed === ' ' && !pressedOk,
        }"
      >
        space
      </div>
    </div>
  </div>
</template>

<style scoped>
.keymap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 6px 0 2px;
  user-select: none;
}

.km-row {
  display: flex;
  gap: 6px;
}

.row-2 {
  margin-left: 16px;
}

.row-3 {
  margin-left: 34px;
}

.km-key {
  position: relative;
  width: 34px;
  height: 32px;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 0.78rem;
  font-weight: 600;
  color: #64748b;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(148, 163, 184, 0.14);
  box-shadow: 0 2px 0 rgba(2, 6, 23, 0.7);
  transition:
    transform 65ms ease,
    background-color 80ms ease,
    border-color 80ms ease,
    color 80ms ease;
}

.km-key.is-home::after {
  content: '';
  position: absolute;
  bottom: 4px;
  width: 8px;
  height: 1.5px;
  border-radius: 1px;
  background: rgba(148, 163, 184, 0.45);
}

.km-key.is-hit {
  transform: translateY(2px) scale(0.95);
  color: #0f172a;
  background: #38bdf8;
  border-color: #7dd3fc;
  box-shadow: 0 0 12px rgba(56, 189, 248, 0.55);
}

.keymap-fever .km-key.is-hit {
  background: #facc15;
  border-color: #fef08a;
  box-shadow: 0 0 12px rgba(250, 204, 21, 0.65);
}

.km-key.is-err {
  transform: translateY(2px) scale(0.95);
  color: #fff1f2;
  background: #ef4444;
  border-color: #fca5a5;
  box-shadow: 0 0 12px rgba(239, 68, 68, 0.55);
}

.km-space {
  width: 210px;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
}

@media (max-width: 680px) {
  .km-key {
    width: 24px;
    height: 26px;
    font-size: 0.68rem;
  }
  .km-row {
    gap: 4px;
  }
  .row-2 {
    margin-left: 10px;
  }
  .row-3 {
    margin-left: 20px;
  }
  .km-space {
    width: 140px;
  }
}
</style>
