<script setup lang="ts">
import { computed, ref } from 'vue'
import RingBorder from './RingBorder.vue'
import OrbitalElement from './OrbitalElement.vue'
import OrbitalWrapperElement from './OrbitalWrapperElement.vue'
import type { OrbitalElement as OrbitalElementShape } from '../types/orbit'
import { useOrbitalSystem } from '../composables/orbital'

const props = defineProps<{
  ring: OrbitalElementShape[]
  ringIndex: number
}>()

const orbitalSystem = useOrbitalSystem()

const elementsPerRing = computed(() => props.ring.length)

const ringReversed = computed(() =>
  orbitalSystem.rotationAlternate && props.ringIndex % 2 === 1
    ? !orbitalSystem.rotationReversed
    : orbitalSystem.rotationReversed
)

const isHovered = ref(false)
const animationState = computed(() => (isHovered.value ? 'paused' : 'running'))

const rotationDuration = computed(
  () => orbitalSystem.rotationSpeed + props.ringIndex * orbitalSystem.speedMultiplier
)

const elementCounterRotationStyle = computed(() => ({
  animation: `leftHandRotation ${rotationDuration.value}s linear infinite normal none ${animationState.value}`,
}))

const ringRotationStyle = computed(() => ({
  animation: `rightHandRotation ${rotationDuration.value}s linear infinite normal none ${animationState.value}`,
}))

const glowRotationDuration = computed(
  () => rotationDuration.value / orbitalSystem.glowRotationRatio
)

const ringContainerStyle = computed(() => {
  const size = orbitalSystem.systemDiameter - orbitalSystem.ringSpacing * props.ringIndex
  return {
    width: `${size}px`,
    height: `${size}px`,
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
  }
})
</script>

<template>
  <div class="absolute" :style="ringContainerStyle">
    <RingBorder
      :border-style="orbitalSystem.ui.border"
      :glow-style="orbitalSystem.ui.glow"
      :enable-glow="orbitalSystem.enableGlow"
      :rotation-duration="glowRotationDuration"
      :ring-index="ringIndex"
    />
    <div
      class="relative h-full w-full"
      :style="ringReversed ? elementCounterRotationStyle : ringRotationStyle"
    >
      <template v-for="(element, elementIndex) in ring" :key="elementIndex">
        <OrbitalWrapperElement
          v-model:is-hovered="isHovered"
          :element-counter-rotation-style="ringReversed ? ringRotationStyle : elementCounterRotationStyle"
          :element="element"
          :element-index="elementIndex"
          :ring-index="ringIndex"
          :elements-per-ring="elementsPerRing"
        >
          <OrbitalElement v-bind="element" />
        </OrbitalWrapperElement>
      </template>
    </div>
  </div>
</template>
