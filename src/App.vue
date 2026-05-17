<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import OrbitalSystem from './components/OrbitalSystem.vue'
import LiveCode from './components/LiveCode.vue'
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
  background: 'bg-[var(--color-ink-850)]',
  border: {
    base: activePreset.value.borderClass,
  },
  glow: {
    primary: config.glowPrimary,
    secondary: config.glowSecondary,
  },
  element: {
    border: 'border border-white/15 hover:border-white/50 transition-colors',
  },
}))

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

const totalElements = computed(() =>
  rings.value.reduce((n, r) => n + r.length, 0)
)

// Mobile drawer
const drawerOpen = ref(false)

function openDrawer() {
  drawerOpen.value = true
}

function closeDrawer() {
  drawerOpen.value = false
}

watch(drawerOpen, (open) => {
  if (typeof document !== 'undefined') {
    document.body.classList.toggle('scroll-locked', open)
  }
})

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') closeDrawer()
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.body.classList.remove('scroll-locked')
})
</script>

<template>
  <main class="relative min-h-screen overflow-x-hidden text-[var(--color-ink-100)]">
    <!-- Layered background -->
    <div class="bg-aurora absolute inset-0 pointer-events-none" aria-hidden="true" />
    <div class="bg-dots absolute inset-0 pointer-events-none" aria-hidden="true" />

    <div
      class="relative max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 pt-8 sm:pt-12 lg:pt-16 pb-32 lg:pb-24"
    >
      <!-- Header -->
      <header class="mb-10 sm:mb-14 lg:mb-16">
        <div class="flex items-center justify-between gap-4 mb-8 sm:mb-10">
          <span class="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[var(--color-ink-300)]">
            <span class="relative flex h-1.5 w-1.5">
              <span class="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
              <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            Open source · Vue 3
          </span>
          <a
            href="https://github.com/hte88/orbit-component"
            target="_blank"
            rel="noopener"
            class="text-[12px] text-[var(--color-ink-300)] hover:text-white transition-colors inline-flex items-center gap-1.5"
          >
            <span>Source</span><span aria-hidden="true">↗</span>
          </a>
        </div>

        <h1 class="font-semibold text-[clamp(2.75rem,8vw,6rem)] leading-[0.95] tracking-[-0.04em]">
          <span class="bg-gradient-to-b from-white to-[var(--color-ink-300)] bg-clip-text text-transparent">
            Orbit
          </span><span class="text-emerald-400">.</span>
        </h1>
        <p class="mt-5 max-w-xl text-[15px] sm:text-[16px] text-[var(--color-ink-200)] leading-relaxed">
          Système d'orbites animées en Vue 3. Ajustez chaque paramètre, ajoutez des
          anneaux, changez de mode — le composant fait le reste.
        </p>

        <ul class="mt-7 flex flex-wrap gap-2">
          <li class="chip">Vue 3.5</li>
          <li class="chip">Vite 6</li>
          <li class="chip">TypeScript</li>
          <li class="chip">Tailwind 4</li>
          <li class="chip">Iconify</li>
        </ul>
      </header>

      <!-- Main layout -->
      <section class="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 lg:gap-12 items-start">
        <!-- Left column: stage + live code -->
        <div class="min-w-0 space-y-5 lg:space-y-6">
        <!-- Stage -->
        <div
          class="bg-stage relative flex justify-center items-center min-h-[440px] sm:min-h-[520px] lg:min-h-[620px] rounded-2xl lg:rounded-3xl border border-white/5 p-6 sm:p-8 lg:p-12 overflow-hidden"
        >
          <div class="stage-grid absolute inset-0 pointer-events-none" aria-hidden="true" />

          <span class="absolute top-3 left-3 text-[10px] font-mono tracking-[0.16em] uppercase text-white/30">
            ◉ orbit/stage
          </span>
          <span class="absolute top-3 right-3 text-[10px] font-mono tracking-[0.16em] uppercase text-white/30">
            {{ activePreset.label }}
          </span>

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

          <div class="absolute bottom-4 left-5 text-[10px] font-mono uppercase tracking-[0.16em] text-white/40 flex gap-3">
            <span>{{ rings.length }} anneaux</span>
            <span class="text-white/15">/</span>
            <span>{{ totalElements }} éléments</span>
          </div>

          <span class="absolute bottom-4 right-5 text-[10px] font-mono tracking-[0.16em] uppercase text-white/30">
            {{ config.rotationSpeed }}s · ×{{ config.speedMultiplier }}
          </span>
        </div>

        <!-- Live code snippet — reflects current config -->
        <LiveCode
          :config="config"
          :mode="mode"
          :rings-count="rings.length"
          :elements-count="totalElements"
        />
        </div>

        <!--
          Controls panel.
          - lg+ : sticky sidebar inside the grid (always visible)
          - <lg : fixed bottom sheet, translated off-screen when closed
        -->
        <aside
          :class="[
            'glass flex flex-col',
            // Mobile: fixed bottom sheet, slides off-screen when closed
            'fixed inset-x-0 bottom-0 z-50 rounded-t-3xl max-h-[88vh] overflow-hidden transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0.2,1)]',
            drawerOpen ? 'translate-y-0' : 'translate-y-full',
            // Desktop (lg+): becomes a regular sticky sidebar in the grid
            'lg:sticky lg:top-8 lg:inset-x-auto lg:bottom-auto lg:z-auto lg:max-h-none lg:overflow-visible lg:rounded-2xl lg:translate-y-0 lg:transition-none',
          ]"
          role="dialog"
          aria-label="Contrôles Orbit"
        >
          <!-- Grabber (mobile only) -->
          <div class="lg:hidden flex justify-center pt-2.5 pb-1.5 shrink-0">
            <span class="h-1 w-10 rounded-full bg-white/15" />
          </div>

          <header class="flex items-center justify-between gap-3 px-5 py-4 shrink-0 border-b border-white/[0.06] lg:border-b-0">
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
                @click="reset"
              >
                Réinitialiser
              </button>
              <button
                type="button"
                aria-label="Fermer le panneau"
                class="lg:hidden grid place-items-center h-7 w-7 rounded-md text-[var(--color-ink-300)] hover:text-white hover:bg-white/5 transition-colors text-lg leading-none"
                @click="closeDrawer"
              >
                ×
              </button>
            </div>
          </header>

          <!-- Scrollable area on mobile, natural flow on desktop -->
          <div class="overflow-y-auto scroll-hidden flex-1 divide-y divide-white/[0.06] lg:overflow-visible">
            <!-- Mode -->
            <section class="px-5 py-5 space-y-3">
              <p class="section-heading">Mode</p>
              <div
                role="radiogroup"
                class="grid grid-cols-3 gap-1 p-1 bg-white/[0.04] rounded-lg border border-white/[0.04]"
              >
                <button
                  v-for="m in modeList"
                  :key="m"
                  type="button"
                  role="radio"
                  :aria-checked="mode === m"
                  class="text-[12px] font-medium py-1.5 rounded-md transition-all"
                  :class="
                    mode === m
                      ? 'bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]'
                      : 'text-[var(--color-ink-300)] hover:text-white'
                  "
                  @click="mode = m"
                >
                  {{ presets[m].label }}
                </button>
              </div>
            </section>

            <!-- Anneaux -->
            <section class="px-5 py-5 space-y-3">
              <div class="flex items-center justify-between">
                <p class="section-heading">Anneaux</p>
                <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">
                  {{ rings.length }} / {{ MAX_RINGS }}
                </span>
              </div>

              <ul class="space-y-2">
                <li
                  v-for="(ring, i) in rings"
                  :key="i"
                  class="flex items-center gap-2.5 p-2 rounded-lg bg-white/[0.025] border border-white/[0.05]"
                >
                  <span class="text-[10px] font-mono tabular-nums text-[var(--color-ink-400)] w-4 text-center">
                    {{ String(i + 1).padStart(2, '0') }}
                  </span>
                  <div class="flex-1">
                    <div class="flex items-baseline justify-between mb-1">
                      <span class="text-[11px] text-[var(--color-ink-300)]">Éléments</span>
                      <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-100)]">{{ ring.length }}</span>
                    </div>
                    <input
                      type="range"
                      :min="1"
                      :max="MAX_ELEMENTS_PER_RING"
                      :step="1"
                      :value="ring.length"
                      @input="(e) => setRingCount(i, Number((e.target as HTMLInputElement).value))"
                    />
                  </div>
                  <button
                    type="button"
                    class="shrink-0 h-7 w-7 grid place-items-center rounded-md text-[var(--color-ink-400)] hover:text-rose-400 hover:bg-rose-500/10 transition-colors text-lg leading-none"
                    :aria-label="`Retirer l'anneau ${i + 1}`"
                    @click="removeRing(i)"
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

            <!-- Centre -->
            <section class="px-5 py-5 space-y-3">
              <p class="section-heading">Centre</p>

              <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)] cursor-pointer">
                <span>Élément central</span>
                <input
                  v-model="config.centerEnabled"
                  type="checkbox"
                  class="h-4 w-4 accent-emerald-500 cursor-pointer"
                />
              </label>

              <template v-if="config.centerEnabled">
                <div>
                  <label for="center-content" class="block text-[11px] text-[var(--color-ink-300)] mb-1">
                    Contenu
                  </label>
                  <input
                    id="center-content"
                    v-model="config.centerContent"
                    type="text"
                    :placeholder="centerPlaceholder"
                    class="w-full text-[13px] font-mono px-2.5 py-1.5 rounded-md border border-white/10 bg-white/[0.03] text-[var(--color-ink-100)] placeholder:text-[var(--color-ink-400)] focus:outline-none focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  />
                </div>

                <div>
                  <div class="flex items-baseline justify-between mb-1.5">
                    <label for="center-size" class="text-[12px] text-[var(--color-ink-200)]">Taille centre</label>
                    <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">{{ config.centerDiameter }}px</span>
                  </div>
                  <input
                    id="center-size"
                    v-model.number="config.centerDiameter"
                    type="range"
                    min="32"
                    max="140"
                    step="2"
                  />
                </div>
              </template>
            </section>

            <!-- Système -->
            <section class="px-5 py-5 space-y-4">
              <p class="section-heading">Système</p>

              <div>
                <div class="flex items-baseline justify-between mb-1.5">
                  <label for="diameter" class="text-[12px] text-[var(--color-ink-200)]">Diamètre</label>
                  <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">{{ config.systemDiameter }}px</span>
                </div>
                <input
                  id="diameter"
                  v-model.number="config.systemDiameter"
                  type="range"
                  min="240"
                  max="560"
                  step="20"
                />
              </div>

              <div>
                <div class="flex items-baseline justify-between mb-1.5">
                  <label for="spacing" class="text-[12px] text-[var(--color-ink-200)]">Espacement anneaux</label>
                  <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">{{ config.ringSpacing }}px</span>
                </div>
                <input
                  id="spacing"
                  v-model.number="config.ringSpacing"
                  type="range"
                  min="30"
                  max="160"
                  step="5"
                />
              </div>

              <div>
                <div class="flex items-baseline justify-between mb-1.5">
                  <label for="element" class="text-[12px] text-[var(--color-ink-200)]">Taille élément</label>
                  <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">{{ config.elementDiameter }}px</span>
                </div>
                <input
                  id="element"
                  v-model.number="config.elementDiameter"
                  type="range"
                  min="20"
                  max="72"
                  step="2"
                />
              </div>
            </section>

            <!-- Animation -->
            <section class="px-5 py-5 space-y-4">
              <p class="section-heading">Animation</p>

              <div>
                <div class="flex items-baseline justify-between mb-1.5">
                  <label for="speed" class="text-[12px] text-[var(--color-ink-200)]">Vitesse rotation</label>
                  <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">{{ config.rotationSpeed }}s</span>
                </div>
                <input
                  id="speed"
                  v-model.number="config.rotationSpeed"
                  type="range"
                  min="5"
                  max="60"
                  step="1"
                />
              </div>

              <div>
                <div class="flex items-baseline justify-between mb-1.5">
                  <label for="multiplier" class="text-[12px] text-[var(--color-ink-200)]">Multiplicateur / anneau</label>
                  <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">{{ config.speedMultiplier }}</span>
                </div>
                <input
                  id="multiplier"
                  v-model.number="config.speedMultiplier"
                  type="range"
                  min="0"
                  max="5"
                  step="0.5"
                />
              </div>

              <div>
                <div class="flex items-baseline justify-between mb-1.5">
                  <label for="glowratio" class="text-[12px] text-[var(--color-ink-200)]">Ratio glow</label>
                  <span class="text-[11px] font-mono tabular-nums text-[var(--color-ink-300)]">{{ config.glowRotationRatio }}</span>
                </div>
                <input
                  id="glowratio"
                  v-model.number="config.glowRotationRatio"
                  type="range"
                  min="0.5"
                  max="5"
                  step="0.5"
                />
              </div>

              <div class="space-y-2.5 pt-1">
                <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)] cursor-pointer">
                  <span>Glow actif</span>
                  <input v-model="config.enableGlow" type="checkbox" class="h-4 w-4 accent-emerald-500 cursor-pointer" />
                </label>
                <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)] cursor-pointer">
                  <span>Rotation inversée</span>
                  <input v-model="config.rotationReversed" type="checkbox" class="h-4 w-4 accent-emerald-500 cursor-pointer" />
                </label>
                <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)] cursor-pointer">
                  <span>Glow inversé</span>
                  <input v-model="config.glowRotationReversed" type="checkbox" class="h-4 w-4 accent-emerald-500 cursor-pointer" />
                </label>
                <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)] cursor-pointer">
                  <span>Alterner un anneau sur deux</span>
                  <input v-model="config.rotationAlternate" type="checkbox" class="h-4 w-4 accent-emerald-500 cursor-pointer" />
                </label>
              </div>
            </section>

            <!-- Glow -->
            <section class="px-5 py-5 space-y-3">
              <p class="section-heading">Glow</p>

              <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)]">
                <span>Primaire</span>
                <span class="flex items-center gap-2">
                  <span class="font-mono text-[11px] text-[var(--color-ink-300)]">{{ config.glowPrimary }}</span>
                  <input
                    v-model="config.glowPrimary"
                    type="color"
                    class="h-7 w-10 rounded-md ring-1 ring-white/10 cursor-pointer"
                    aria-label="Couleur glow primaire"
                  />
                </span>
              </label>
              <label class="flex items-center justify-between gap-3 text-[13px] text-[var(--color-ink-100)]">
                <span>Secondaire</span>
                <span class="flex items-center gap-2">
                  <span class="font-mono text-[11px] text-[var(--color-ink-300)]">{{ config.glowSecondary }}</span>
                  <input
                    v-model="config.glowSecondary"
                    type="color"
                    class="h-7 w-10 rounded-md ring-1 ring-white/10 cursor-pointer"
                    aria-label="Couleur glow secondaire"
                  />
                </span>
              </label>
            </section>
          </div>
        </aside>
      </section>

      <footer class="mt-14 lg:mt-20 flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--color-ink-400)]">
        <p>© Olivier Marion · Orbit component</p>
        <p>Built with Vue · Vite · Tailwind</p>
      </footer>
    </div>

    <!-- Mobile drawer backdrop -->
    <Transition
      enter-active-class="transition-opacity duration-200 ease-out"
      leave-active-class="transition-opacity duration-200 ease-in"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <div
        v-if="drawerOpen"
        class="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        aria-hidden="true"
        @click="closeDrawer"
      />
    </Transition>

    <!-- Mobile floating CTA -->
    <button
      v-show="!drawerOpen"
      type="button"
      class="lg:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[var(--color-ink-900)] text-[13px] font-medium shadow-[0_10px_30px_-10px_rgba(16,185,129,0.5)] ring-1 ring-white/20 active:scale-[0.98] transition-transform"
      aria-haspopup="dialog"
      :aria-expanded="drawerOpen"
      @click="openDrawer"
    >
      <span class="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Contrôles
      <span class="font-mono tabular-nums text-[var(--color-ink-400)] text-[11px] ml-1">
        {{ rings.length }}·{{ totalElements }}
      </span>
    </button>
  </main>
</template>
