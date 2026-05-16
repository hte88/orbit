<script setup lang="ts">
import { computed } from 'vue'
import OrbitalRing from './OrbitalRing.vue'
import OrbitalElement from './OrbitalElement.vue'
import type { OrbitalSystem } from '../types/orbit'
import { useOrbitalSystem } from '../composables/orbital'

const props = defineProps<OrbitalSystem>()

const containerStyle = computed(() => ({
  width: `${props.systemDiameter}px`,
  height: `${props.systemDiameter}px`,
}))

const centerSize = computed(() => props.centerDiameter ?? 60)

const centerStyle = computed(() => ({
  width: `${centerSize.value}px`,
  height: `${centerSize.value}px`,
  left: '50%',
  top: '50%',
  transform: 'translate(-50%, -50%)',
}))

useOrbitalSystem({
  rings: props.rings,
  rotationSpeed: props.rotationSpeed,
  rotationReversed: props.rotationReversed,
  glowRotationReversed: props.rotationReversed,
  rotationAlternate: props.rotationAlternate,
  speedMultiplier: props.speedMultiplier,
  glowRotationRatio: props.glowRotationRatio,
  systemDiameter: props.systemDiameter,
  ringSpacing: props.ringSpacing,
  enableGlow: props.enableGlow,
  elementDiameter: props.elementDiameter,
  ui: props.ui,
})
</script>

<template>
  <div :class="ui.wrapper" :style="containerStyle">
    <template v-for="(ring, ringIndex) in rings" :key="ringIndex">
      <OrbitalRing :rings="ring" :ring-index="ringIndex" />
    </template>
    <div
      v-if="centerElement"
      class="absolute flex items-center justify-center rounded-full overflow-hidden"
      :class="[ui.background, centerElement.style?.border || ui.element?.border]"
      :style="centerStyle"
    >
      <OrbitalElement v-bind="centerElement" no-round />
    </div>
  </div>
</template>

<style>
@keyframes rightHandRotation {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes leftHandRotation {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(-360deg);
  }
}
</style>
