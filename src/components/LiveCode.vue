<script setup lang="ts">
import { computed, ref } from 'vue'

interface LiveConfiguration {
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
  config: LiveConfiguration
  mode: string
  ringsCount: number
  elementsCount: number
}>()

type TokenKind = 'tag' | 'attr' | 'str' | 'num' | 'bool' | 'punct' | 'comment' | 'plain'
type Token = { text: string; kind: TokenKind }
type CodeLine = Token[]

const token = (text: string, kind: TokenKind): Token => ({ text, kind })

function escapeHtml(source: string): string {
  return source
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function attributeLine(indentation: string, attributeName: string, attributeValue: Token): CodeLine {
  return [
    token(indentation, 'plain'),
    token(attributeName, 'attr'),
    token('=', 'punct'),
    token('"', 'punct'),
    attributeValue,
    token('"', 'punct'),
  ]
}

function attributeReferenceLine(indentation: string, attributeName: string, referenceName: string): CodeLine {
  return [
    token(indentation, 'plain'),
    token(attributeName, 'attr'),
    token('=', 'punct'),
    token('"', 'punct'),
    token(referenceName, 'plain'),
    token('"', 'punct'),
  ]
}

const codeLines = computed<CodeLine[]>(() => {
  const configuration = props.config
  const indentation = '  '
  const lines: CodeLine[] = []

  lines.push([token('<', 'punct'), token('OrbitalSystem', 'tag')])

  lines.push([
    ...attributeReferenceLine(indentation, ':rings', 'rings'),
    token('  ', 'plain'),
    token(
      `// ${props.ringsCount} anneau${props.ringsCount > 1 ? 'x' : ''} · ${props.elementsCount} él.`,
      'comment'
    ),
  ])

  lines.push(attributeLine(indentation, ':system-diameter', token(String(configuration.systemDiameter), 'num')))
  lines.push(attributeLine(indentation, ':ring-spacing', token(String(configuration.ringSpacing), 'num')))
  lines.push(attributeLine(indentation, ':element-diameter', token(String(configuration.elementDiameter), 'num')))
  lines.push(attributeLine(indentation, ':rotation-speed', token(String(configuration.rotationSpeed), 'num')))
  lines.push(attributeLine(indentation, ':speed-multiplier', token(String(configuration.speedMultiplier), 'num')))
  lines.push(attributeLine(indentation, ':glow-rotation-ratio', token(String(configuration.glowRotationRatio), 'num')))
  lines.push(attributeLine(indentation, ':enable-glow', token(String(configuration.enableGlow), 'bool')))
  lines.push(attributeLine(indentation, ':rotation-reversed', token(String(configuration.rotationReversed), 'bool')))
  lines.push(attributeLine(indentation, ':glow-rotation-reversed', token(String(configuration.glowRotationReversed), 'bool')))
  lines.push(attributeLine(indentation, ':rotation-alternate', token(String(configuration.rotationAlternate), 'bool')))
  lines.push(attributeReferenceLine(indentation, ':ui', 'ui'))

  if (configuration.centerEnabled) {
    lines.push(attributeReferenceLine(indentation, ':center-element', 'centerElement'))
    lines.push(attributeLine(indentation, ':center-diameter', token(String(configuration.centerDiameter), 'num')))
  }

  lines.push([token('/>', 'punct')])

  lines.push([])
  lines.push([token('// dans <script setup>', 'comment')])
  lines.push([
    token('const', 'attr'),
    token(' ui ', 'plain'),
    token('=', 'punct'),
    token(' {', 'punct'),
  ])
  lines.push([
    token(indentation, 'plain'),
    token('glow', 'attr'),
    token(': { ', 'punct'),
    token('primary', 'attr'),
    token(': ', 'punct'),
    token(`'${configuration.glowPrimary}'`, 'str'),
    token(', ', 'punct'),
    token('secondary', 'attr'),
    token(': ', 'punct'),
    token(`'${configuration.glowSecondary}'`, 'str'),
    token(' },', 'punct'),
  ])
  lines.push([token('}', 'punct')])

  return lines
})

const highlightedHtml = computed(() =>
  codeLines.value
    .map(line =>
      line.length === 0
        ? ''
        : line
            .map(currentToken =>
              currentToken.kind === 'plain'
                ? escapeHtml(currentToken.text)
                : `<span class="tk-${currentToken.kind}">${escapeHtml(currentToken.text)}</span>`
            )
            .join('')
    )
    .join('\n')
)

const plainText = computed(() =>
  codeLines.value.map(line => line.map(currentToken => currentToken.text).join('')).join('\n')
)

const copied = ref(false)
const copyError = ref(false)

async function copyToClipboard() {
  copyError.value = false
  try {
    await navigator.clipboard.writeText(plainText.value)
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
        @click="copyToClipboard"
      >
        {{ copied ? '✓ Copié' : copyError ? '✕ Erreur' : 'Copier' }}
      </button>
    </header>
    <pre
      class="overflow-x-auto scroll-hidden p-5 text-[12.5px] leading-[1.7] font-mono text-[var(--color-ink-200)]"
      v-html="highlightedHtml"
    />
  </div>
</template>
