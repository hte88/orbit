<script setup lang="ts">
import { computed, type StyleValue } from 'vue'
import type { OrbitalElement } from '../types/orbit'
import { useOrbitalSystem } from '../composables/orbital'

const isHovered = defineModel<boolean>('is-hovered')

const props = defineProps<{
  element: OrbitalElement
  elementCounterRotationStyle: StyleValue
  ringIndex: number
  elementIndex: number
  elementsPerRing: number
}>()

const orbitalSystem = useOrbitalSystem()

const elementPositionStyle = computed(() => {
  const ringRadius =
    (orbitalSystem.systemDiameter - orbitalSystem.ringSpacing * props.ringIndex) / 2
  const angle = (2 * Math.PI * props.elementIndex) / props.elementsPerRing
  const offsetX = ringRadius * Math.cos(angle)
  const offsetY = ringRadius * Math.sin(angle)

  return {
    left: '50%',
    top: '50%',
    transform: `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`,
    height: `${orbitalSystem.elementDiameter}px`,
    width: `${orbitalSystem.elementDiameter}px`,
  }
})

const elementBorderClass = computed(
  () => props.element.style?.border || orbitalSystem.ui.element?.border
)

function invokeElementCallback() {
  props.element.callback?.()
}
</script>

<template>
  <div
    class="absolute flex cursor-pointer items-center justify-center rounded-full transition-all duration-300"
    :class="[orbitalSystem.ui.background, elementBorderClass]"
    :style="elementPositionStyle"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
    @click="invokeElementCallback"
  >
    <div
      class="origin-center h-full w-full flex justify-center items-center"
      :style="elementCounterRotationStyle"
    >
      <slot />
    </div>
  </div>
</template>
