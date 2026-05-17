import { inject, provide, type InjectionKey } from 'vue'
import type { OrbitalSystem } from '../types/orbit'

const orbitalSystemKey = Symbol('orbital-system') as InjectionKey<OrbitalSystem>

export function provideOrbitalSystem(orbitalSystem: OrbitalSystem) {
  provide(orbitalSystemKey, orbitalSystem)
}

export function useOrbitalSystem(): OrbitalSystem {
  const orbitalSystem = inject(orbitalSystemKey)
  if (!orbitalSystem) {
    throw new Error('useOrbitalSystem must be called inside an <OrbitalSystem> tree')
  }
  return orbitalSystem
}
