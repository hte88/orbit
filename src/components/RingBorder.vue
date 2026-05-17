<script setup lang="ts">
import RingGlow from './RingGlow.vue'
import type { BorderStyle, GlowStyle } from '../types/orbit'

defineProps<{
  borderStyle: BorderStyle
  glowStyle: GlowStyle
  enableGlow: boolean
  rotationDuration: number
  ringIndex: number
}>()
</script>

<template>
  <div>
    <div class="absolute inset-0 rounded-full" :class="borderStyle.base" />
    <RingGlow
      v-if="enableGlow"
      :glow-style="glowStyle"
      :rotation-duration="rotationDuration"
      :ring-index="ringIndex"
    />
  </div>
</template>
