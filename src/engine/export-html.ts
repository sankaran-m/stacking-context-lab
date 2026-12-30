import { boxStyle, type BoxStyle } from './box-style.ts'
import { edgesOf, type Geometry } from './geometry.ts'
import { stackBoxes, type StackedBox } from './paint-order.ts'
import { isPortaled, type BoxColor, type Scene } from './scene.ts'

/** Same OKLCH box colors as `src/styles/_tokens.scss`, so the exported page matches the Stage. */
const palette: Record<
  BoxColor,
  { soft: string; solid: string; border: string }
> = {
  gray: {
    soft: 'oklch(92.34% 0 0)',
    solid: 'oklch(73.26% 0 0)',
    border: 'oklch(41.84% 0 0)',
  },
  blue: {
    soft: 'oklch(91.58% 0.0473 245.12)',
    solid: 'oklch(82.75% 0.0979 248.48)',
    border: 'oklch(53.18% 0.2399 256.99)',
  },
  green: {
    soft: 'oklch(91.49% 0.0976 146.24)',
    solid: 'oklch(85.45% 0.1627 146.3)',
    border: 'oklch(51.75% 0.1453 147.65)',
  },
  amber: {
    soft: 'oklch(91.02% 0.1322 88.25)',
    solid: 'oklch(86.55% 0.1583 79.63)',
    border: 'oklch(52.79% 0.1496 54.65)',
  },
  pink: {
    soft: 'oklch(91.12% 0.0573 358.82)',
    solid: 'oklch(84.28% 0.0915 356.99)',
    border: 'oklch(53.5% 0.2058 2.84)',
  },
  purple: {
    soft: 'oklch(91.77% 0.0614 312.82)',
    solid: 'oklch(81.26% 0.1409 310.8)',
    border: 'oklch(47.18% 0.2579 304)',
  },
  teal: {
    soft: 'oklch(92.76% 0.0718 183.78)',
    solid: 'oklch(86.88% 0.1344 182.42)',
    border: 'oklch(52.08% 0.1251 182.93)',
  },
}

const pageStyles = [
  '*{box-sizing:border-box}body{margin:0;font:11px/15px system-ui,sans-serif}',
  '.flow{position:relative;isolation:isolate;min-width:1600px;min-height:1500px;padding:40px}',
  '.flow[data-display=flex]{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start;align-content:flex-start}',
  '.blk{flex:none;border:2px solid;border-radius:6px;color:oklch(20.44% 0 0)}.child{align-content:end;padding:7px 9px}',
  '.slot[data-display=flex]{display:flex;gap:10px;align-items:flex-start}[data-display=flex]>.gap{display:none}',
  '.parent>.tagline{display:flex;gap:7px;height:22px;margin-bottom:8px;white-space:nowrap}.child>.tagline>*{display:block}i{font-style:normal}',
]

const openScript =
  '<script>for(const e of document.querySelectorAll("[data-open]"))e.dataset.open==="modal"?e.showModal():e.showPopover()</script>'

const htmlEscapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

/** Escapes text so user-entered names can never become markup. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => htmlEscapes[character] ?? '')
}

/**
 * Writes the whole scene as one standalone HTML page with fixed, readable class names.
 * Reuses `boxStyle()` and the drawn sizes from `geometry` so it matches the Stage.
 */
export function exportHtml(
  scene: Scene,
  { boxes }: Geometry,
  title: string,
): string {
  const stacked = stackBoxes(scene)
  const byId = new Map(stacked.map((entry) => [entry.box.id, entry]))
  const hasTopLayer = stacked.some(({ box }) => box.topLayer !== null)
  const styles = hasTopLayer
    ? [...pageStyles, 'dialog::backdrop{background:oklch(0% 0 0 / 0.1)}']
    : pageStyles

  function renderBox(entry: StackedBox): string {
    const { box, parent, zIndexApplies } = entry
    const isParent = 'children' in box
    const edges = edgesOf(boxes, box.id)
    const width = roundSize(edges.right - edges.left)
    const height = roundSize(edges.bottom - edges.top)
    const style = boxStyle({ ...box, width, height })
    const colors = palette[box.color]
    const background = isParent && !box.solid ? colors.soft : colors.solid
    const css = formatStyle(
      style,
      background,
      colors.border,
      box.topLayer !== null,
    )
    const levelText = box.topLayer
      ? 'top layer'
      : `z ${box.zIndex ?? 'auto'}${box.zIndex !== null && !zIndexApplies ? ' (no effect)' : ''}`
    const tagline = `<div class="tagline"><b>${escapeHtml(box.name)}</b><i>${escapeHtml(box.position)} · ${escapeHtml(levelText)}</i></div>`
    const classes = `blk ${isParent ? 'parent' : 'child'}`
    const tag = box.topLayer === 'dialog' ? 'dialog' : 'div'
    const openAttrs =
      box.topLayer === 'dialog'
        ? ' data-open="modal"'
        : box.topLayer === 'popover'
          ? ' popover="manual" data-open="popover"'
          : ''
    const inner = isParent
      ? `<div class="slot" data-display="${box.display}" style="min-height: calc(100% - 30px);">${box.children
          .filter((child) => !isPortaled(child))
          .map((child) => byId.get(child.id))
          .filter((item): item is StackedBox => item !== undefined)
          .map(renderBox)
          .join('\n')}</div>`
      : ''
    const element = `<${tag} class="${classes}"${openAttrs} style="${escapeHtml(css)}">${tagline}${inner}</${tag}>`
    const isInFlow =
      box.position !== 'absolute' && box.position !== 'fixed' && !box.topLayer
    const gapHeight = isInFlow ? (parent && !isPortaled(box) ? 10 : 24) : 0
    return `${element}\n<div class="gap" style="height: ${gapHeight}px;"></div>`
  }

  const topLevel = scene.boxes
    .map((box) => byId.get(box.id))
    .filter((item): item is StackedBox => item !== undefined)
  const portaled = scene.boxes
    .flatMap((box) => box.children)
    .filter((child) => isPortaled(child))
    .map((child) => byId.get(child.id))
    .filter((item): item is StackedBox => item !== undefined)
  const body = [...topLevel, ...portaled].map(renderBox).join('\n')

  return [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<meta charset="utf-8">',
    `<title>${escapeHtml(title)}</title>`,
    '<style>',
    ...styles,
    '</style>',
    `<div class="flow" data-display="${scene.display}">`,
    body,
    '</div>',
    ...(hasTopLayer ? [openScript] : []),
    '</html>',
  ].join('\n')
}

function roundSize(value: number): number {
  return Math.round(value * 100) / 100
}

function toKebab(property: string): string {
  return property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
}

function formatStyle(
  style: BoxStyle,
  background: string,
  borderColor: string,
  isTopLayer: boolean,
): string {
  const parts: string[] = [
    `background: ${background}`,
    `border-color: ${borderColor}`,
  ]
  const pixelProperties = new Set(['left', 'top', 'width', 'height'])
  for (const [key, value] of Object.entries(style) as [
    string,
    string | number | undefined,
  ][]) {
    if (value === undefined) continue
    const formatted =
      typeof value === 'number' && pixelProperties.has(key)
        ? `${value}px`
        : String(value)
    parts.push(`${toKebab(key)}: ${formatted}`)
  }
  if (style.margin === undefined) parts.push('margin: 0px')
  if (isTopLayer) {
    if (!style.overflow) parts.push('overflow: visible')
    parts.push('max-width: none', 'max-height: none')
  }
  return `${parts.join('; ')};`
}
