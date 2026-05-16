<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import OrbitalSystem from './components/OrbitalSystem.vue'
import type { OrbitalElement, OrbitalUI } from './types/orbit'
import {
  MAX_ELEMENTS_PER_RING,
  MAX_RINGS,
  centerDefaults,
  makeCenterElement,
  makeElement,
  makeRing,
  modeList,
  presets,
  type Mode,
} from './presets'

const mode = ref<Mode>('stack')

const defaults = {
  systemDiameter: 400,
  ringSpacing: 100,
  elementDiameter: 40,
  rotationSpeed: 15,
  speedMultiplier: 1,
  glowRotationRatio: 2.5,
  enableGlow: true,
  rotationReversed: true,
  glowRotationReversed: true,
  rotationAlternate: false,
  glowPrimary: presets.stack.glowPrimary,
  glowSecondary: presets.stack.glowSecondary,
  centerEnabled: true,
  centerContent: centerDefaults.stack,
  centerDiameter: 64,
}

const config = reactive({ ...defaults })

const rings = ref<OrbitalElement[][]>(clonePresetRings('stack'))

function clonePresetRings(m: Mode): OrbitalElement[][] {
  return presets[m].rings.map(ring => ring.map(el => ({ ...el })))
}

watch(mode, (next) => {
  rings.value = clonePresetRings(next)
  config.glowPrimary = presets[next].glowPrimary
  config.glowSecondary = presets[next].glowSecondary
  config.centerContent = centerDefaults[next]
})

function addRing() {
  if (rings.value.length >= MAX_RINGS) return
  rings.value.push(makeRing(mode.value, 4))
}

function removeRing(index: number) {
  rings.value.splice(index, 1)
}

function setRingCount(index: number, count: number) {
  const ring = rings.value[index]
  const clamped = Math.max(1, Math.min(MAX_ELEMENTS_PER_RING, count))
  if (clamped > ring.length) {
    for (let i = ring.length; i < clamped; i++) {
      ring.push(makeElement(mode.value, i))
    }
  } else if (clamped < ring.length) {
    ring.length = clamped
  }
}

function reset() {
  Object.assign(config, defaults)
  mode.value = 'stack'
  rings.value = clonePresetRings('stack')
}

const activePreset = computed(() => presets[mode.value])

const centerElement = computed(() =>
  config.centerEnabled && config.centerContent.trim()
    ? makeCenterElement(mode.value, config.centerContent.trim())
    : undefined
)

const centerPlaceholder = computed(() => {
  if (mode.value === 'stack') return 'ex: logos:vue, mdi:star'
  if (mode.value === 'colors') return 'ex: bg-emerald-500'
  return 'ex: ★, OM, V'
})

const ui = computed<OrbitalUI>(() => ({
  wrapper: 'relative mx-auto',
  background: 'bg-white',
  border: {
    base: activePreset.value.borderClass,
  },
  glow: {
    primary: config.glowPrimary,
    secondary: config.glowSecondary,
  },
  element: {
    border: 'border border-gray-400 hover:border-white',
  },
}))

// useOrbitalSystem returns non-reactive snapshots; re-key on any structural
// change so the whole system remounts and child rings pick up new values.
const systemKey = computed(() =>
  [
    mode.value,
    rings.value.length,
    rings.value.map(r => r.length).join(','),
    config.systemDiameter,
    config.ringSpacing,
    config.elementDiameter,
    config.rotationSpeed,
    config.speedMultiplier,
    config.glowRotationRatio,
    config.enableGlow,
    config.rotationReversed,
    config.glowRotationReversed,
    config.rotationAlternate,
    config.glowPrimary,
    config.glowSecondary,
    config.centerEnabled,
    config.centerContent,
    config.centerDiameter,
  ].join('|')
)
</script>

<template>
  <main class="min-h-screen bg-neutral-50 text-neutral-900 px-6 py-10 lg:px-12 lg:py-14">
    <header class="max-w-6xl mx-auto mb-10 lg:mb-14">
      <p class="text-xs uppercase tracking-[0.18em] text-neutral-400 mb-3">Démo</p>
      <h1 class="font-semibold text-3xl lg:text-5xl tracking-tight">
        Orbit<span class="text-emerald-500">.</span>
      </h1>
      <p class="mt-4 max-w-2xl text-neutral-600 leading-relaxed">
        Système d'orbites animées en Vue 3. Ajustez les paramètres, ajoutez ou retirez
        des anneaux et des éléments.
      </p>
    </header>

    <section class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10 lg:gap-14 items-start">
      <div class="flex justify-center items-center min-h-[440px] rounded-2xl bg-white border border-neutral-200 p-6 lg:p-10">
        <OrbitalSystem
          :key="systemKey"
          :rings="rings"
          :system-diameter="config.systemDiameter"
          :ring-spacing="config.ringSpacing"
          :element-diameter="config.elementDiameter"
          :rotation-speed="config.rotationSpeed"
          :rotation-reversed="config.rotationReversed"
          :glow-rotation-reversed="config.glowRotationReversed"
          :speed-multiplier="config.speedMultiplier"
          :glow-rotation-ratio="config.glowRotationRatio"
          :enable-glow="config.enableGlow"
          :rotation-alternate="config.rotationAlternate"
          :ui="ui"
          :center-element="centerElement"
          :center-diameter="config.centerDiameter"
        />
      </div>

      <aside class="rounded-2xl bg-white border border-neutral-200 p-6 space-y-6">
        <header class="flex items-center justify-between gap-3">
          <p class="text-xs uppercase tracking-[0.18em] text-neutral-400">Contrôles</p>
          <button
            type="button"
            class="text-xs text-neutral-500 hover:text-neutral-900 transition-colors rounded px-2 py-1 border border-transparent hover:border-neutral-200"
            @click="reset"
          >
            Réinitialiser
          </button>
        </header>

        <fieldset>
          <legend class="text-[13px] text-neutral-700 mb-2">Mode</legend>
          <div role="radiogroup" class="grid grid-cols-3 gap-1 p-1 bg-neutral-100 rounded-lg">
            <button
              v-for="m in modeList"
              :key="m"
              type="button"
              role="radio"
              :aria-checked="mode === m"
              class="text-[13px] py-1.5 rounded-md transition-colors"
              :class="
                mode === m
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-900'
              "
              @click="mode = m"
            >
              {{ presets[m].label }}
            </button>
          </div>
        </fieldset>

        <div class="border-t border-neutral-200" />

        <fieldset class="space-y-3">
          <div class="flex items-center justify-between">
            <legend class="text-[13px] text-neutral-700">Anneaux</legend>
            <span class="text-xs tabular-nums text-neutral-500">
              {{ rings.length }} / {{ MAX_RINGS }}
            </span>
          </div>

          <ul class="space-y-2.5">
            <li
              v-for="(ring, i) in rings"
              :key="i"
              class="flex items-center gap-2 p-2 rounded-lg border border-neutral-200"
            >
              <span class="text-xs tabular-nums text-neutral-500 w-6 text-center">
                {{ i + 1 }}
              </span>
              <div class="flex-1">
                <div class="flex items-baseline justify-between mb-1">
                  <span class="text-[12px] text-neutral-600">Éléments</span>
                  <span class="text-xs tabular-nums text-neutral-500">{{ ring.length }}</span>
                </div>
                <input
                  type="range"
                  :min="1"
                  :max="MAX_ELEMENTS_PER_RING"
                  :step="1"
                  :value="ring.length"
                  class="w-full accent-emerald-500"
                  @input="(e) => setRingCount(i, Number((e.target as HTMLInputElement).value))"
                />
              </div>
              <button
                type="button"
                class="shrink-0 h-7 w-7 grid place-items-center rounded text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                :aria-label="`Retirer l'anneau ${i + 1}`"
                @click="removeRing(i)"
              >
                ×
              </button>
            </li>
          </ul>

          <button
            type="button"
            class="w-full text-[13px] py-2 rounded-lg border border-dashed border-neutral-300 text-neutral-600 hover:text-neutral-900 hover:border-neutral-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            :disabled="rings.length >= MAX_RINGS"
            @click="addRing"
          >
            + Ajouter un anneau
          </button>
        </fieldset>

        <div class="border-t border-neutral-200" />

        <fieldset class="space-y-3">
          <label class="flex items-center justify-between gap-3 text-[13px] text-neutral-700 cursor-pointer">
            <span>Élément central</span>
            <input
              v-model="config.centerEnabled"
              type="checkbox"
              class="h-4 w-4 accent-emerald-500"
            />
          </label>

          <template v-if="config.centerEnabled">
            <div>
              <label for="center-content" class="block text-[12px] text-neutral-600 mb-1">
                Contenu
              </label>
              <input
                id="center-content"
                v-model="config.centerContent"
                type="text"
                :placeholder="centerPlaceholder"
                class="w-full text-[13px] font-mono px-2.5 py-1.5 rounded-md border border-neutral-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div>
              <div class="flex items-baseline justify-between mb-1.5">
                <label for="center-size" class="text-[13px] text-neutral-700">Taille centre</label>
                <span class="text-xs tabular-nums text-neutral-500">{{ config.centerDiameter }}px</span>
              </div>
              <input
                id="center-size"
                v-model.number="config.centerDiameter"
                type="range"
                min="32"
                max="140"
                step="2"
                class="w-full accent-emerald-500"
              />
            </div>
          </template>
        </fieldset>

        <div class="border-t border-neutral-200" />

        <fieldset class="space-y-4">
          <div>
            <div class="flex items-baseline justify-between mb-1.5">
              <label for="diameter" class="text-[13px] text-neutral-700">Diamètre</label>
              <span class="text-xs tabular-nums text-neutral-500">{{ config.systemDiameter }}px</span>
            </div>
            <input
              id="diameter"
              v-model.number="config.systemDiameter"
              type="range"
              min="240"
              max="560"
              step="20"
              class="w-full accent-emerald-500"
            />
          </div>

          <div>
            <div class="flex items-baseline justify-between mb-1.5">
              <label for="spacing" class="text-[13px] text-neutral-700">Espacement anneaux</label>
              <span class="text-xs tabular-nums text-neutral-500">{{ config.ringSpacing }}px</span>
            </div>
            <input
              id="spacing"
              v-model.number="config.ringSpacing"
              type="range"
              min="30"
              max="160"
              step="5"
              class="w-full accent-emerald-500"
            />
          </div>

          <div>
            <div class="flex items-baseline justify-between mb-1.5">
              <label for="element" class="text-[13px] text-neutral-700">Taille élément</label>
              <span class="text-xs tabular-nums text-neutral-500">{{ config.elementDiameter }}px</span>
            </div>
            <input
              id="element"
              v-model.number="config.elementDiameter"
              type="range"
              min="20"
              max="72"
              step="2"
              class="w-full accent-emerald-500"
            />
          </div>
        </fieldset>

        <div class="border-t border-neutral-200" />

        <fieldset class="space-y-4">
          <div>
            <div class="flex items-baseline justify-between mb-1.5">
              <label for="speed" class="text-[13px] text-neutral-700">Vitesse rotation</label>
              <span class="text-xs tabular-nums text-neutral-500">{{ config.rotationSpeed }}s</span>
            </div>
            <input
              id="speed"
              v-model.number="config.rotationSpeed"
              type="range"
              min="5"
              max="60"
              step="1"
              class="w-full accent-emerald-500"
            />
          </div>

          <div>
            <div class="flex items-baseline justify-between mb-1.5">
              <label for="multiplier" class="text-[13px] text-neutral-700">Multiplicateur / anneau</label>
              <span class="text-xs tabular-nums text-neutral-500">{{ config.speedMultiplier }}</span>
            </div>
            <input
              id="multiplier"
              v-model.number="config.speedMultiplier"
              type="range"
              min="0"
              max="5"
              step="0.5"
              class="w-full accent-emerald-500"
            />
          </div>

          <div>
            <div class="flex items-baseline justify-between mb-1.5">
              <label for="glowratio" class="text-[13px] text-neutral-700">Ratio glow</label>
              <span class="text-xs tabular-nums text-neutral-500">{{ config.glowRotationRatio }}</span>
            </div>
            <input
              id="glowratio"
              v-model.number="config.glowRotationRatio"
              type="range"
              min="0.5"
              max="5"
              step="0.5"
              class="w-full accent-emerald-500"
            />
          </div>
        </fieldset>

        <div class="border-t border-neutral-200" />

        <fieldset class="space-y-3">
          <label class="flex items-center justify-between gap-3 text-[13px] text-neutral-700 cursor-pointer">
            <span>Glow actif</span>
            <input v-model="config.enableGlow" type="checkbox" class="h-4 w-4 accent-emerald-500" />
          </label>
          <label class="flex items-center justify-between gap-3 text-[13px] text-neutral-700 cursor-pointer">
            <span>Rotation inversée</span>
            <input v-model="config.rotationReversed" type="checkbox" class="h-4 w-4 accent-emerald-500" />
          </label>
          <label class="flex items-center justify-between gap-3 text-[13px] text-neutral-700 cursor-pointer">
            <span>Glow inversé</span>
            <input v-model="config.glowRotationReversed" type="checkbox" class="h-4 w-4 accent-emerald-500" />
          </label>
          <label class="flex items-center justify-between gap-3 text-[13px] text-neutral-700 cursor-pointer">
            <span>Inverser un anneau sur deux</span>
            <input v-model="config.rotationAlternate" type="checkbox" class="h-4 w-4 accent-emerald-500" />
          </label>
        </fieldset>

        <div class="border-t border-neutral-200" />

        <fieldset class="space-y-3">
          <label class="flex items-center justify-between gap-3 text-[13px] text-neutral-700">
            <span>Glow primaire</span>
            <span class="flex items-center gap-2">
              <span class="font-mono text-xs text-neutral-500">{{ config.glowPrimary }}</span>
              <input
                v-model="config.glowPrimary"
                type="color"
                class="h-7 w-10 rounded border border-neutral-200 cursor-pointer bg-transparent"
                aria-label="Couleur glow primaire"
              />
            </span>
          </label>
          <label class="flex items-center justify-between gap-3 text-[13px] text-neutral-700">
            <span>Glow secondaire</span>
            <span class="flex items-center gap-2">
              <span class="font-mono text-xs text-neutral-500">{{ config.glowSecondary }}</span>
              <input
                v-model="config.glowSecondary"
                type="color"
                class="h-7 w-10 rounded border border-neutral-200 cursor-pointer bg-transparent"
                aria-label="Couleur glow secondaire"
              />
            </span>
          </label>
        </fieldset>
      </aside>
    </section>
  </main>
</template>
