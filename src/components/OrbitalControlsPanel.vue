<script setup lang="ts">
import { computed } from 'vue'
import type { OrbitalElement } from '../types/orbit'
import {
  MAX_ELEMENTS_PER_RING,
  MAX_RINGS,
  makeElement,
  makeRing,
  modeList,
  presets,
  type Mode,
} from '../presets'

interface SystemConfiguration {
  systemDiameter: number
  ringSpacing: number
  elementDiameter: number
  rotationSpeed: number
  speedMultiplier: number
  glowRotationRatio: number
  enableGlow: boolean
  rotationReversed: boolean
  glowRotationReversed: boolean
  rotationAlternate: boolean
  glowPrimary: string
  glowSecondary: string
  centerEnabled: boolean
  centerContent: string
  centerDiameter: number
}

const activeMode = defineModel<Mode>('mode', { required: true })

const props = defineProps<{
  systemConfiguration: SystemConfiguration
  rings: OrbitalElement[][]
  centerPlaceholder: string
  closable?: boolean
}>()

const emit = defineEmits<{
  reset: []
  close: []
}>()

const ringsCount = computed(() => props.rings.length)

function setRingElementCount(ringIndex: number, count: number) {
  const targetRing = props.rings[ringIndex]
  const clampedCount = Math.max(1, Math.min(MAX_ELEMENTS_PER_RING, count))
  if (clampedCount > targetRing.length) {
    for (let elementIndex = targetRing.length; elementIndex < clampedCount; elementIndex++) {
      targetRing.push(makeElement(activeMode.value, elementIndex))
    }
  } else if (clampedCount < targetRing.length) {
    targetRing.length = clampedCount
  }
}

function addRing() {
  if (props.rings.length >= MAX_RINGS) return
  props.rings.push(makeRing(activeMode.value, 4))
}

function removeRing(ringIndex: number) {
  props.rings.splice(ringIndex, 1)
}
</script>

<template>
  <header
    class="flex items-center justify-between gap-3 px-5 py-4 shrink-0 border-b border-white/[0.06] lg:border-b-0"
  >
    <div>
      <p class="text-[11px] font-mono uppercase tracking-[0.18em] text-[var(--color-ink-300)]">
        Panneau
      </p>
      <p class="text-[15px] font-medium tracking-tight text-white">Contrôles</p>
    </div>
    <div class="flex items-center gap-1.5">
      <button
        type="button"
        class="text-[12px] text-[var(--color-ink-300)] hover:text-white transition-colors rounded-md px-2.5 py-1 border border-transparent hover:border-white/10"
        @click="emit('reset')"
      >
        Réinitialiser
      </button>
      <button
        v-if="closable"
        type="button"
        aria-label="Fermer le panneau"
        class="grid place-items-center h-7 w-7 rounded-md text-[var(--color-ink-300)] hover:text-white hover:bg-white/5 transition-colors text-lg leading-none"
        @click="emit('close')"
      >
        ×
      </button>
    </div>
  </header>

  <div
    class="overflow-y-auto scroll-hidden flex-1 divide-y divide-white/[0.06] lg:overflow-visible"
  >
    <section class="px-5 py-5 space-y-3">
      <p class="section-heading">Mode</p>
      <div
        role="radiogroup"
        class="grid grid-cols-3 gap-1 p-1 bg-white/[0.04] rounded-lg border border-white/[0.04]"
      >
        <button
          v-for="modeOption in modeList"
          :key="modeOption"
          type="button"
          role="radio"
          :aria-checked="activeMode === modeOption"
          class="text-[12px] font-medium py-1.5 rounded-md transition-all"
          :class="
            activeMode === modeOption
              ? 'bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]'
              : 'text-[var(--color-ink-300)] hover:text-white'
          "
          @click="activeMode = modeOption"
        >
          {{ presets[modeOption].label }}
        </button>
      </div>
    </section>

    <section class="px-5 py-5 space-y-3">
      <div class="flex items-center justify-between">
        <p class="section-heading">Anneaux</p>
        <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">
          {{ ringsCount }} / {{ MAX_RINGS }}
        </span>
      </div>

      <ul class="space-y-2">
        <li
          v-for="(ring, ringIndex) in rings"
          :key="ringIndex"
          class="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.025] border border-white/[0.05]"
        >
          <span class="text-[10px] font-mono tabular-nums text-[var(--color-ink-400)] w-4 text-center">
            {{ String(ringIndex + 1).padStart(2, '0') }}
          </span>
          <div class="flex-1">
            <div class="flex items-baseline justify-between mb-1">
              <span class="text-[11px] text-[var(--color-ink-300)]">Éléments</span>
              <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-100)]">
                {{ ring.length }}
              </span>
            </div>
            <input
              type="range"
              :min="1"
              :max="MAX_ELEMENTS_PER_RING"
              :step="1"
              :value="ring.length"
              @input="(event) => setRingElementCount(ringIndex, Number((event.target as HTMLInputElement).value))"
            />
          </div>
          <button
            type="button"
            class="shrink-0 h-7 w-7 grid place-items-center rounded-md text-[var(--color-ink-400)] hover:text-rose-400 hover:bg-rose-500/10 transition-colors text-lg leading-none"
            :aria-label="`Retirer l'anneau ${ringIndex + 1}`"
            @click="removeRing(ringIndex)"
          >
            ×
          </button>
        </li>
      </ul>

      <button
        type="button"
        class="w-full text-[12px] font-medium py-2 rounded-lg border border-dashed border-white/15 text-[var(--color-ink-300)] hover:text-white hover:border-white/35 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        :disabled="rings.length >= MAX_RINGS"
        @click="addRing"
      >
        + Ajouter un anneau
      </button>
    </section>

    <section class="px-5 py-5 space-y-3">
      <p class="section-heading">Centre</p>

      <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)] cursor-pointer">
        <span>Élément central</span>
        <input
          v-model="systemConfiguration.centerEnabled"
          type="checkbox"
          class="h-4 w-4 accent-emerald-500 cursor-pointer"
        />
      </label>

      <template v-if="systemConfiguration.centerEnabled">
        <div>
          <label for="center-content" class="block text-[11px] text-[var(--color-ink-300)] mb-1">
            Contenu
          </label>
          <input
            id="center-content"
            v-model="systemConfiguration.centerContent"
            type="text"
            :placeholder="centerPlaceholder"
            class="w-full text-[13px] font-mono px-2.5 py-1.5 rounded-md border border-white/10 bg-white/[0.03] text-[var(--color-ink-100)] placeholder:text-[var(--color-ink-400)] focus:outline-none focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-500/20 transition-all"
          />
        </div>

        <div>
          <div class="flex items-baseline justify-between mb-1.5">
            <label for="center-size" class="text-[12px] text-[var(--color-ink-200)]">
              Taille centre
            </label>
            <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">
              {{ systemConfiguration.centerDiameter }}px
            </span>
          </div>
          <input
            id="center-size"
            v-model.number="systemConfiguration.centerDiameter"
            type="range"
            min="32"
            max="140"
            step="2"
          />
        </div>
      </template>
    </section>

    <section class="px-5 py-5 space-y-4">
      <p class="section-heading">Système</p>

      <div>
        <div class="flex items-baseline justify-between mb-1.5">
          <label for="diameter" class="text-[12px] text-[var(--color-ink-200)]">Diamètre</label>
          <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">
            {{ systemConfiguration.systemDiameter }}px
          </span>
        </div>
        <input
          id="diameter"
          v-model.number="systemConfiguration.systemDiameter"
          type="range"
          min="240"
          max="560"
          step="20"
        />
      </div>

      <div>
        <div class="flex items-baseline justify-between mb-1.5">
          <label for="spacing" class="text-[12px] text-[var(--color-ink-200)]">
            Espacement anneaux
          </label>
          <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">
            {{ systemConfiguration.ringSpacing }}px
          </span>
        </div>
        <input
          id="spacing"
          v-model.number="systemConfiguration.ringSpacing"
          type="range"
          min="30"
          max="160"
          step="5"
        />
      </div>

      <div>
        <div class="flex items-baseline justify-between mb-1.5">
          <label for="element" class="text-[12px] text-[var(--color-ink-200)]">
            Taille élément
          </label>
          <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">
            {{ systemConfiguration.elementDiameter }}px
          </span>
        </div>
        <input
          id="element"
          v-model.number="systemConfiguration.elementDiameter"
          type="range"
          min="20"
          max="72"
          step="2"
        />
      </div>
    </section>

    <section class="px-5 py-5 space-y-4">
      <p class="section-heading">Animation</p>

      <div>
        <div class="flex items-baseline justify-between mb-1.5">
          <label for="speed" class="text-[12px] text-[var(--color-ink-200)]">
            Vitesse rotation
          </label>
          <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">
            {{ systemConfiguration.rotationSpeed }}s
          </span>
        </div>
        <input
          id="speed"
          v-model.number="systemConfiguration.rotationSpeed"
          type="range"
          min="5"
          max="60"
          step="1"
        />
      </div>

      <div>
        <div class="flex items-baseline justify-between mb-1.5">
          <label for="multiplier" class="text-[12px] text-[var(--color-ink-200)]">
            Multiplicateur / anneau
          </label>
          <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">
            {{ systemConfiguration.speedMultiplier }}
          </span>
        </div>
        <input
          id="multiplier"
          v-model.number="systemConfiguration.speedMultiplier"
          type="range"
          min="0"
          max="5"
          step="0.5"
        />
      </div>

      <div>
        <div class="flex items-baseline justify-between mb-1.5">
          <label for="glowratio" class="text-[12px] text-[var(--color-ink-200)]">
            Ratio glow
          </label>
          <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">
            {{ systemConfiguration.glowRotationRatio }}
          </span>
        </div>
        <input
          id="glowratio"
          v-model.number="systemConfiguration.glowRotationRatio"
          type="range"
          min="0.5"
          max="5"
          step="0.5"
        />
      </div>

      <div class="space-y-2.5 pt-1">
        <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)] cursor-pointer">
          <span>Glow actif</span>
          <input
            v-model="systemConfiguration.enableGlow"
            type="checkbox"
            class="h-4 w-4 accent-emerald-500 cursor-pointer"
          />
        </label>
        <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)] cursor-pointer">
          <span>Rotation inversée</span>
          <input
            v-model="systemConfiguration.rotationReversed"
            type="checkbox"
            class="h-4 w-4 accent-emerald-500 cursor-pointer"
          />
        </label>
        <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)] cursor-pointer">
          <span>Glow inversé</span>
          <input
            v-model="systemConfiguration.glowRotationReversed"
            type="checkbox"
            class="h-4 w-4 accent-emerald-500 cursor-pointer"
          />
        </label>
        <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)] cursor-pointer">
          <span>Alterner un anneau sur deux</span>
          <input
            v-model="systemConfiguration.rotationAlternate"
            type="checkbox"
            class="h-4 w-4 accent-emerald-500 cursor-pointer"
          />
        </label>
      </div>
    </section>

    <section class="px-5 py-5 space-y-3">
      <p class="section-heading">Glow</p>

      <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)]">
        <span>Primaire</span>
        <span class="flex items-center gap-2">
          <span class="font-mono text-[11px] text-[var(--color-ink-300)]">
            {{ systemConfiguration.glowPrimary }}
          </span>
          <input
            v-model="systemConfiguration.glowPrimary"
            type="color"
            class="h-7 w-10 rounded-md ring-1 ring-white/10 cursor-pointer"
            aria-label="Couleur glow primaire"
          />
        </span>
      </label>
      <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)]">
        <span>Secondaire</span>
        <span class="flex items-center gap-2">
          <span class="font-mono text-[11px] text-[var(--color-ink-300)]">
            {{ systemConfiguration.glowSecondary }}
          </span>
          <input
            v-model="systemConfiguration.glowSecondary"
            type="color"
            class="h-7 w-10 rounded-md ring-1 ring-white/10 cursor-pointer"
            aria-label="Couleur glow secondaire"
          />
        </span>
      </label>
    </section>
  </div>
</template>
