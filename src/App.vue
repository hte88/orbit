<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import OrbitalSystem from './components/OrbitalSystem.vue'
import OrbitalControlsPanel from './components/OrbitalControlsPanel.vue'
import LiveCode from './components/LiveCode.vue'
import type { OrbitalElement, OrbitalUI } from './types/orbit'
import {
  centerDefaults,
  makeCenterElement,
  presets,
  type Mode,
} from './presets'

const activeMode = ref<Mode>('stack')

const defaultConfiguration = {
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

const systemConfiguration = reactive({ ...defaultConfiguration })

const rings = ref<OrbitalElement[][]>(clonePresetRings('stack'))

function clonePresetRings(mode: Mode): OrbitalElement[][] {
  return presets[mode].rings.map(ring => ring.map(element => ({ ...element })))
}

watch(activeMode, (nextMode) => {
  rings.value = clonePresetRings(nextMode)
  systemConfiguration.glowPrimary = presets[nextMode].glowPrimary
  systemConfiguration.glowSecondary = presets[nextMode].glowSecondary
  systemConfiguration.centerContent = centerDefaults[nextMode]
})

function reset() {
  Object.assign(systemConfiguration, defaultConfiguration)
  activeMode.value = 'stack'
  rings.value = clonePresetRings('stack')
}

const activePreset = computed(() => presets[activeMode.value])

const centerElement = computed(() =>
  systemConfiguration.centerEnabled && systemConfiguration.centerContent.trim()
    ? makeCenterElement(activeMode.value, systemConfiguration.centerContent.trim())
    : undefined
)

const centerPlaceholder = computed(() => {
  if (activeMode.value === 'stack') return 'ex: logos:vue, mdi:star'
  if (activeMode.value === 'colors') return 'ex: bg-emerald-500'
  return 'ex: ★, OM, V'
})

const orbitalUI = computed<OrbitalUI>(() => ({
  wrapper: 'relative mx-auto',
  background: 'bg-[var(--color-ink-850)]',
  border: {
    base: activePreset.value.borderClass,
  },
  glow: {
    primary: systemConfiguration.glowPrimary,
    secondary: systemConfiguration.glowSecondary,
  },
  element: {
    border: 'border border-white/15 hover:border-white/50 transition-colors',
  },
}))

const totalElements = computed(() =>
  rings.value.reduce((total, ring) => total + ring.length, 0)
)

const drawerOpen = ref(false)

function openDrawer() {
  drawerOpen.value = true
}

function closeDrawer() {
  drawerOpen.value = false
}

watch(drawerOpen, (open) => {
  document.body.classList.toggle('scroll-locked', open)
})

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeDrawer()
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.classList.remove('scroll-locked')
})
</script>

<template>
  <main class="relative min-h-screen overflow-x-hidden text-[var(--color-ink-100)]">
    <div class="bg-aurora absolute inset-0 pointer-events-none" aria-hidden="true" />
    <div class="bg-dots absolute inset-0 pointer-events-none" aria-hidden="true" />

    <div
      class="relative max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 pt-8 sm:pt-12 lg:pt-16 pb-32 lg:pb-24"
    >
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
            href="https://github.com/hte88/orbit"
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
          <li class="chip">Vite 8</li>
          <li class="chip">TypeScript</li>
          <li class="chip">Tailwind 4</li>
          <li class="chip">Iconify</li>
        </ul>
      </header>

      <section class="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 lg:gap-12 items-start">
        <div class="min-w-0 space-y-5 lg:space-y-6">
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
              :rings="rings"
              :system-diameter="systemConfiguration.systemDiameter"
              :ring-spacing="systemConfiguration.ringSpacing"
              :element-diameter="systemConfiguration.elementDiameter"
              :rotation-speed="systemConfiguration.rotationSpeed"
              :rotation-reversed="systemConfiguration.rotationReversed"
              :glow-rotation-reversed="systemConfiguration.glowRotationReversed"
              :speed-multiplier="systemConfiguration.speedMultiplier"
              :glow-rotation-ratio="systemConfiguration.glowRotationRatio"
              :enable-glow="systemConfiguration.enableGlow"
              :rotation-alternate="systemConfiguration.rotationAlternate"
              :ui="orbitalUI"
              :center-element="centerElement"
              :center-diameter="systemConfiguration.centerDiameter"
            />

            <div class="absolute bottom-4 left-5 text-[10px] font-mono uppercase tracking-[0.16em] text-white/40 flex gap-3">
              <span>{{ rings.length }} anneaux</span>
              <span class="text-white/15">/</span>
              <span>{{ totalElements }} éléments</span>
            </div>

            <span class="absolute bottom-4 right-5 text-[10px] font-mono tracking-[0.16em] uppercase text-white/30">
              {{ systemConfiguration.rotationSpeed }}s · ×{{ systemConfiguration.speedMultiplier }}
            </span>
          </div>

          <LiveCode
            :config="systemConfiguration"
            :mode="activeMode"
            :rings-count="rings.length"
            :elements-count="totalElements"
          />
        </div>

        <aside
          class="hidden lg:flex lg:sticky lg:top-8 lg:flex-col glass rounded-2xl divide-y divide-white/[0.06] overflow-hidden"
        >
          <OrbitalControlsPanel
            v-model:mode="activeMode"
            :system-configuration="systemConfiguration"
            :rings="rings"
            :center-placeholder="centerPlaceholder"
            @reset="reset"
          />
        </aside>
      </section>

      <footer class="mt-14 lg:mt-20 flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between text-[11px] font-mono uppercase tracking-[0.16em] text-[var(--color-ink-400)]">
        <p>© Olivier Marion · Orbit component</p>
        <p>Built with Vue · Vite · Tailwind</p>
      </footer>
    </div>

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

    <Transition
      enter-active-class="transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0.2,1)]"
      leave-active-class="transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0.2,1)]"
      enter-from-class="translate-y-full"
      leave-to-class="translate-y-full"
    >
      <aside
        v-if="drawerOpen"
        class="lg:hidden fixed inset-x-0 bottom-0 z-50 glass flex flex-col rounded-t-3xl max-h-[88vh] overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Contrôles Orbit"
      >
        <div class="flex justify-center pt-2.5 pb-1.5 shrink-0">
          <span class="h-1 w-10 rounded-full bg-white/15" />
        </div>
        <OrbitalControlsPanel
          v-model:mode="activeMode"
          :system-configuration="systemConfiguration"
          :rings="rings"
          :center-placeholder="centerPlaceholder"
          closable
          @reset="reset"
          @close="closeDrawer"
        />
      </aside>
    </Transition>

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
