<script setup lang="ts">
import { computed } from 'vue'
import type { GlowStyle } from '../types/orbit'
import { useOrbitalSystem } from '../composables/orbital'

const props = defineProps<{
  glowStyle: GlowStyle
  rotationDuration: number
  ringIndex: number
}>()

const orbitalSystem = useOrbitalSystem()

const glowReversed = computed(() =>
  orbitalSystem.rotationAlternate && props.ringIndex % 2 === 1
    ? !orbitalSystem.glowRotationReversed
    : orbitalSystem.glowRotationReversed
)

const rotationDirection = computed(() =>
  glowReversed.value ? 'leftHandRotation' : 'rightHandRotation'
)

const glowContainerStyle = computed(() => ({
  animation: `${rotationDirection.value} ${props.rotationDuration}s linear infinite normal`,
  background: `
    linear-gradient(45deg,
      transparent 0%,
      transparent 35%,
      ${props.glowStyle.secondary} 40%,
      ${props.glowStyle.primary} 47%,
      ${props.glowStyle.primary} 53%,
      ${props.glowStyle.secondary} 60%,
      transparent 65%,
      transparent 100%
    ) border-box
  `,
  filter: 'drop-shadow(0 0 2px rgba(255, 255, 255, 0.3))',
  WebkitMask: 'linear-gradient(#ffffff 0 0) padding-box, linear-gradient(#ffffff 0 0)',
  WebkitMaskComposite: 'xor',
  mask: 'linear-gradient(#ffffff 0 0) padding-box, linear-gradient(#ffffff 0 0)',
  maskComposite: 'exclude',
}))
</script>

<template>
  <div class="absolute inset-0 rounded-full border-2 border-transparent" :style="glowContainerStyle" />
</template>
