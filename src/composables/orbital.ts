import { ref } from 'vue'
import type { OrbitalSystem } from '../types/orbit'

const defaultOptions: OrbitalSystem = {
  rings: [],
  systemDiameter: 300,
  ringSpacing: 100,
  rotationSpeed: 30,
  rotationReversed: false,
  glowRotationReversed: false,
  rotationAlternate: false,
  speedMultiplier: 1,
  glowRotationRatio: 2.5,
  elementDiameter: 30,
  enableGlow: true,
  ui: {
    wrapper: 'relative mx-auto my-12',
    background: 'bg-white',
    border: {
      base: 'border-2 border-gray-100/50',
    },
    glow: {
      primary: '#ff00ff',
      secondary: '#E9E9E9FF',
    },
    element: {
      border: 'border border-gray-400 hover:border-white',
    },
  },
}

const sharedConfig = ref<OrbitalSystem>({ ...defaultOptions })

export function useOrbitalSystem(
  options: Partial<OrbitalSystem> = {},
  useSharedState = true
) {
  if (useSharedState && Object.keys(options).length) {
    sharedConfig.value = {
      ...defaultOptions,
      ...options,
      ui: {
        ...defaultOptions.ui,
        ...(options.ui ?? {}),
        border: {
          ...defaultOptions.ui.border,
          ...(options.ui?.border ?? {}),
        },
        glow: {
          ...defaultOptions.ui.glow,
          ...(options.ui?.glow ?? {}),
        },
        element: {
          ...defaultOptions.ui.element,
          ...(options.ui?.element ?? {}),
        },
      },
    }
  }

  return {
    ...sharedConfig.value,
  }
}
