# Orbit

Système d'orbites animées en Vue 3 — paramétrable, accessible, sans dépendance d'animation tierce.

🔗 **Démo live :** [orbit-component.vercel.app](https://orbit-component.vercel.app/)

---

## Aperçu

- 1 à 8 anneaux concentriques, 1 à 14 éléments par anneau
- 3 modes de contenu : **icônes** (Iconify), **blocs colorés**, **lettres**
- Glow radial animé, vitesse et sens de rotation par anneau
- Élément central optionnel (logo, lettre, bloc)
- Tout est piloté par props — aucun JS à écrire pour modifier le rendu

## Stack

`Vue 3.5` · `Vite 8` · `TypeScript 6` · `Tailwind 4` · `Iconify` · `Bun`

---

## Lancer la démo localement

Prérequis : **Node ≥ 22** et **[Bun](https://bun.sh) ≥ 1.3**.

```bash
git clone https://github.com/hte88/orbit.git
cd orbit
bun install
bun run dev
```

Le panneau de droite (ou le bottom-sheet sur mobile) expose chaque prop ; le snippet d'usage en bas est mis à jour en temps réel.

### Scripts disponibles

| Commande | Description |
|---|---|
| `bun run dev` | Vite dev server (http://localhost:5173) |
| `bun run build` | Typecheck (`vue-tsc -b`) + build production dans `dist/` |
| `bun run preview` | Sert le build de prod localement |

> `bun run` délègue à Node pour exécuter Vite — c'est pour ça qu'on a besoin de Node 22 dans le PATH même en utilisant Bun. Un `.nvmrc` est fourni.

---

## Utiliser `OrbitalSystem` dans votre projet

Ce repo n'est pas (encore) publié sur npm. Pour l'utiliser, copiez le dossier `src/components/` (et `src/composables/orbital.ts`, `src/types/orbit.ts`) dans votre projet Vue 3 + Tailwind.

### Exemple minimal

```vue
<script setup lang="ts">
import OrbitalSystem from './components/OrbitalSystem.vue'
import type { OrbitalElement, OrbitalUI } from './types/orbit'

const rings: OrbitalElement[][] = [
  [
    { type: 'icon', content: 'logos:vue' },
    { type: 'icon', content: 'logos:vitejs' },
    { type: 'icon', content: 'logos:typescript-icon-round' },
  ],
  [
    { type: 'icon', content: 'logos:tailwindcss-icon' },
    { type: 'icon', content: 'logos:bun' },
  ],
]

const ui: OrbitalUI = {
  wrapper: 'relative mx-auto',
  background: 'bg-zinc-900',
  border: { base: 'border border-white/10' },
  glow: { primary: '#10b981', secondary: '#60a5fa' },
  element: { border: 'border border-white/15 hover:border-white/50' },
}
</script>

<template>
  <OrbitalSystem
    :rings="rings"
    :system-diameter="400"
    :ring-spacing="100"
    :element-diameter="40"
    :rotation-speed="15"
    :speed-multiplier="1"
    :glow-rotation-ratio="2.5"
    :enable-glow="true"
    :rotation-reversed="false"
    :ui="ui"
  />
</template>
```

---

## Props

| Prop | Type | Description |
|---|---|---|
| `rings` | `OrbitalElement[][]` | Tableau d'anneaux, chaque anneau étant un tableau d'éléments à placer en orbite. |
| `systemDiameter` | `number` | Diamètre total du système, en pixels. |
| `ringSpacing` | `number` | Espacement entre deux anneaux successifs, en pixels. |
| `elementDiameter` | `number` | Taille des éléments individuels (cercle), en pixels. |
| `rotationSpeed` | `number` | Durée d'une rotation complète de l'anneau extérieur, en secondes. |
| `speedMultiplier` | `number` | Multiplicateur appliqué à chaque anneau intérieur (0 = tous identiques). |
| `rotationReversed` | `boolean?` | Inverse le sens de rotation. |
| `rotationAlternate` | `boolean?` | Alterne le sens d'un anneau sur deux. |
| `glowRotationRatio` | `number` | Ratio de vitesse appliqué au glow par rapport aux anneaux. |
| `glowRotationReversed` | `boolean?` | Inverse le sens du glow. |
| `enableGlow` | `boolean` | Active le halo radial animé en arrière-plan. |
| `ui` | `OrbitalUI` | Classes Tailwind appliquées au wrapper, fond, bordures, glow, éléments. |
| `centerElement` | `OrbitalElement?` | Élément central optionnel (logo, texte). |
| `centerDiameter` | `number?` | Diamètre de l'élément central, en pixels. |

### `OrbitalElement`

| Champ | Type | Description |
|---|---|---|
| `type` | `'icon' \| 'string' \| 'image'` | Type de contenu rendu. |
| `content` | `string?` | Nom d'icône Iconify, texte, ou URL d'image selon `type`. |
| `style.content` | `string?` | Classes appliquées au contenu (ex: `bg-emerald-500 w-full h-full`). |
| `style.border` | `string?` | Classes de bordure spécifiques à cet élément. |
| `href` | `string?` | Si défini, l'élément devient un lien. |
| `callback` | `() => void` | Handler de clic optionnel. |
| `alt` | `string?` | Texte alternatif pour les images. |

### `OrbitalUI`

| Champ | Description |
|---|---|
| `wrapper` | Classes du conteneur racine du système. |
| `background` | Classes de fond appliquées à l'élément central. |
| `border.base` | Classes de bordure communes aux anneaux. |
| `glow.primary` / `glow.secondary` | Couleurs HEX du dégradé du glow. |
| `element.border` | Classes de bordure communes aux éléments des anneaux. |

---

## Modes de la démo

| Mode | Contenu | Idéal pour |
|---|---|---|
| **Stack** | Logos Iconify | Présenter une stack technique |
| **Couleurs** | Pastilles colorées | Palette ou patterns visuels |
| **Lettres** | Caractères / textes courts | Branding, initiales |

---

## Structure

```
src/
  App.vue                 # Page de démo + panneau de contrôles
  presets.ts              # Modes prédéfinis (stack / colors / letters)
  components/
    OrbitalSystem.vue     # Composant racine — c'est lui qu'on importe
    OrbitalRing.vue       # Un anneau, gère sa rotation
    OrbitalElement.vue    # Un élément placé sur un anneau
    RingBorder.vue        # Bordure circulaire d'un anneau
    RingGlow.vue          # Halo radial animé
    LiveCode.vue          # Snippet d'usage live (démo uniquement)
  composables/
    orbital.ts            # Logique de placement et d'animation
  types/orbit.ts          # Types TypeScript publics
```

---

## Licence

MIT. Forkez, copiez, remixez librement.
