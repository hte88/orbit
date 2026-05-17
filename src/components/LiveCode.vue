<script setup lang="ts">
import { computed, ref } from 'vue'

interface LiveConfig {
  systemDiameter: number
  ringSpacing: number
  elementDiameter: number
  rotationSpeed: number
  speedMultiplier: number
  glowRotationRatio: number
  enableGlow: boolean
  rotationReversed: boolean
  glowRotationReversed: boolean
  rotationAlternate: boolean
  glowPrimary: string
  glowSecondary: string
  centerEnabled: boolean
  centerContent: string
  centerDiameter: number
}

const props = defineProps<{
  config: LiveConfig
  mode: string
  ringsCount: number
  elementsCount: number
}>()

type TokenKind = 'tag' | 'attr' | 'str' | 'num' | 'bool' | 'punct' | 'comment' | 'plain'
type Token = { text: string; kind: TokenKind }
type Line = Token[]

const t = (text: string, kind: TokenKind): Token => ({ text, kind })

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function attrLine(indent: string, name: string, value: Token): Line {
  return [
    t(indent, 'plain'),
    t(name, 'attr'),
    t('=', 'punct'),
    t('"', 'punct'),
    value,
    t('"', 'punct'),
  ]
}

function attrShorthand(indent: string, name: string, ref: string): Line {
  return [
    t(indent, 'plain'),
    t(name, 'attr'),
    t('=', 'punct'),
    t('"', 'punct'),
    t(ref, 'plain'),
    t('"', 'punct'),
  ]
}

const lines = computed<Line[]>(() => {
  const c = props.config
  const I = '  '
  const out: Line[] = []

  out.push([t('<', 'punct'), t('OrbitalSystem', 'tag')])

  out.push([
    ...attrShorthand(I, ':rings', 'rings'),
    t('  ', 'plain'),
    t(`// ${props.ringsCount} anneau${props.ringsCount > 1 ? 'x' : ''} · ${props.elementsCount} él.`, 'comment'),
  ])

  out.push(attrLine(I, ':system-diameter', t(String(c.systemDiameter), 'num')))
  out.push(attrLine(I, ':ring-spacing', t(String(c.ringSpacing), 'num')))
  out.push(attrLine(I, ':element-diameter', t(String(c.elementDiameter), 'num')))
  out.push(attrLine(I, ':rotation-speed', t(String(c.rotationSpeed), 'num')))
  out.push(attrLine(I, ':speed-multiplier', t(String(c.speedMultiplier), 'num')))
  out.push(attrLine(I, ':glow-rotation-ratio', t(String(c.glowRotationRatio), 'num')))
  out.push(attrLine(I, ':enable-glow', t(String(c.enableGlow), 'bool')))
  out.push(attrLine(I, ':rotation-reversed', t(String(c.rotationReversed), 'bool')))
  out.push(attrLine(I, ':glow-rotation-reversed', t(String(c.glowRotationReversed), 'bool')))
  out.push(attrLine(I, ':rotation-alternate', t(String(c.rotationAlternate), 'bool')))
  out.push(attrShorthand(I, ':ui', 'ui'))

  if (c.centerEnabled) {
    out.push(attrShorthand(I, ':center-element', 'centerElement'))
    out.push(attrLine(I, ':center-diameter', t(String(c.centerDiameter), 'num')))
  }

  out.push([t('/>', 'punct')])

  // Blank line + companion `ui` constant snippet so the snippet is self-contained
  out.push([])
  out.push([t('// dans <script setup>', 'comment')])
  out.push([
    t('const', 'attr'),
    t(' ui ', 'plain'),
    t('=', 'punct'),
    t(' {', 'punct'),
  ])
  out.push([
    t(I, 'plain'),
    t('glow', 'attr'),
    t(': { ', 'punct'),
    t('primary', 'attr'),
    t(': ', 'punct'),
    t(`'${c.glowPrimary}'`, 'str'),
    t(', ', 'punct'),
    t('secondary', 'attr'),
    t(': ', 'punct'),
    t(`'${c.glowSecondary}'`, 'str'),
    t(' },', 'punct'),
  ])
  out.push([t('}', 'punct')])

  return out
})

const html = computed(() =>
  lines.value
    .map(line =>
      line.length === 0
        ? ''
        : line
            .map(tok =>
              tok.kind === 'plain'
                ? escapeHtml(tok.text)
                : `<span class="tk-${tok.kind}">${escapeHtml(tok.text)}</span>`
            )
            .join('')
    )
    .join('\n')
)

const plain = computed(() =>
  lines.value.map(line => line.map(tok => tok.text).join('')).join('\n')
)

const copied = ref(false)
const copyError = ref(false)

async function copy() {
  copyError.value = false
  try {
    await navigator.clipboard.writeText(plain.value)
    copied.value = true
    setTimeout(() => (copied.value = false), 1400)
  } catch {
    copyError.value = true
    setTimeout(() => (copyError.value = false), 1400)
  }
}
</script>

<template>
  <div class="glass rounded-2xl overflow-hidden">
    <header class="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-white/[0.06]">
      <div class="flex items-center gap-3 min-w-0">
        <div class="flex gap-1.5 shrink-0">
          <span class="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span class="h-2.5 w-2.5 rounded-full bg-white/10" />
          <span class="h-2.5 w-2.5 rounded-full bg-emerald-400/70 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
        </div>
        <span class="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[var(--color-ink-300)] truncate">
          OrbitalSystem.vue · usage
        </span>
        <span class="ml-1 inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.14em] text-emerald-300/90 shrink-0">
          <span class="relative flex h-1.5 w-1.5">
            <span class="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70 animate-ping" />
            <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
          live
        </span>
      </div>
      <button
        type="button"
        class="text-[11px] font-mono text-[var(--color-ink-300)] hover:text-white transition-colors px-2.5 py-1 rounded-md border border-white/5 hover:border-white/10 hover:bg-white/5 shrink-0"
        @click="copy"
      >
        {{ copied ? '✓ Copié' : copyError ? '✕ Erreur' : 'Copier' }}
      </button>
    </header>
    <pre
      class="overflow-x-auto scroll-hidden p-5 text-[12.5px] leading-[1.7] font-mono text-[var(--color-ink-200)]"
      v-html="html"
    />
  </div>
</template>
