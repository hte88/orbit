import type { OrbitalElement } from './types/orbit'

export type Mode = 'stack' | 'colors' | 'letters'

export interface Preset {
  id: Mode
  label: string
  rings: OrbitalElement[][]
  borderClass: string
  glowPrimary: string
  glowSecondary: string
}

const stackPool = [
  'logos:vue',
  'logos:vitejs',
  'logos:typescript-icon-round',
  'logos:tailwindcss-icon',
  'logos:html-5',
  'logos:css-3',
  'logos:pnpm',
  'logos:git-icon',
  'logos:eslint',
  'logos:prettier',
  'logos:iconify',
  'logos:vueuse',
  'logos:vitest',
]

const colorPool = [
  'bg-rose-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-sky-500',
  'bg-indigo-500',
  'bg-fuchsia-500',
  'bg-orange-400',
  'bg-lime-400',
  'bg-teal-400',
  'bg-violet-400',
  'bg-neutral-900',
  'bg-neutral-500',
  'bg-neutral-300',
]

const letterPool = 'VUE·VITE·TYPESCRIPT·TAILWIND·CSS·HTML'.split('·').flatMap(w => w.split(''))

const iconElement = (name: string): OrbitalElement => ({ type: 'icon', content: name })

const colorBlock = (bg: string): OrbitalElement => ({
  type: 'string',
  content: '',
  style: {
    content: `${bg} w-full h-full flex items-center justify-center`,
  },
})

const letterBlock = (text: string): OrbitalElement => ({
  type: 'string',
  content: text,
  style: {
    content: 'font-mono text-sm font-semibold text-neutral-800',
  },
})

export function makeElement(mode: Mode, index: number): OrbitalElement {
  if (mode === 'stack') return iconElement(stackPool[index % stackPool.length])
  if (mode === 'colors') return colorBlock(colorPool[index % colorPool.length])
  return letterBlock(letterPool[index % letterPool.length])
}

export function makeRing(mode: Mode, count: number): OrbitalElement[] {
  return Array.from({ length: count }, (_, i) => makeElement(mode, i))
}

export function makeCenterElement(mode: Mode, content: string): OrbitalElement {
  if (mode === 'stack') {
    return {
      type: 'icon',
      content,
      style: { content: 'h-full w-full p-[12%]' },
    }
  }
  if (mode === 'colors') {
    return {
      type: 'string',
      content: '',
      style: {
        content: `${content} w-full h-full flex items-center justify-center`,
      },
    }
  }
  return {
    type: 'string',
    content,
    style: {
      content: 'font-mono text-lg font-semibold text-neutral-800',
    },
  }
}

export const centerDefaults: Record<Mode, string> = {
  stack: 'logos:vue',
  colors: 'bg-emerald-500',
  letters: '★',
}

export const presets: Record<Mode, Preset> = {
  stack: {
    id: 'stack',
    label: 'Stack',
    rings: [
      [
        iconElement('logos:vitejs'),
        iconElement('logos:pnpm'),
        iconElement('logos:git-icon'),
        iconElement('logos:eslint'),
        iconElement('logos:prettier'),
        iconElement('logos:iconify'),
      ],
      [
        iconElement('logos:typescript-icon-round'),
        iconElement('logos:tailwindcss-icon'),
        iconElement('logos:vueuse'),
        iconElement('logos:vitest'),
      ],
      [iconElement('logos:vue'), iconElement('logos:html-5'), iconElement('logos:css-3')],
    ],
    borderClass: 'border-2 border-blue-100/50',
    glowPrimary: '#4DE904',
    glowSecondary: '#E9E9E9',
  },
  colors: {
    id: 'colors',
    label: 'Couleurs',
    rings: [
      [
        colorBlock('bg-rose-500'),
        colorBlock('bg-amber-500'),
        colorBlock('bg-emerald-500'),
        colorBlock('bg-sky-500'),
        colorBlock('bg-indigo-500'),
        colorBlock('bg-fuchsia-500'),
      ],
      [
        colorBlock('bg-orange-400'),
        colorBlock('bg-lime-400'),
        colorBlock('bg-teal-400'),
        colorBlock('bg-violet-400'),
      ],
      [colorBlock('bg-neutral-900'), colorBlock('bg-neutral-500'), colorBlock('bg-neutral-300')],
    ],
    borderClass: 'border-2 border-pink-100',
    glowPrimary: '#9C0BC9',
    glowSecondary: '#FF7575',
  },
  letters: {
    id: 'letters',
    label: 'Lettres',
    rings: [
      ['V', 'I', 'T', 'E', '.', 'JS'].map(letterBlock),
      ['VUE', 'TS', 'CSS', 'HTML'].map(letterBlock),
      ['1', '2', '3'].map(letterBlock),
    ],
    borderClass: 'border-2 border-amber-100',
    glowPrimary: '#F59E0B',
    glowSecondary: '#FDE68A',
  },
}

export const modeList: Mode[] = ['stack', 'colors', 'letters']

export const MAX_RINGS = 8
export const MAX_ELEMENTS_PER_RING = 14
