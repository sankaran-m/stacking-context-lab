import { assertDefined } from './assert-defined.ts'
import { boxStyle, clipCss } from './box-style.ts'
import { edgesOf, type Geometry } from './geometry.ts'
import { stackBoxes } from './paint-order.ts'
import { optionCss, options, type Scene } from './scene.ts'

export interface CssLine {
  /** One or two declarations, such as `left: 0px;  top: 110px;`. */
  css: string
  /** The browser does not use these values. */
  isIgnored: boolean
}

/** Stands behind values that have no effect. It is CSS, so it is not translated. */
export const ignoredNote = '/* ignored */'

/** The CSS of a box, with the size it is drawn at. */
export function cssLines(
  scene: Scene,
  { boxes }: Geometry,
  id: string,
): CssLine[] {
  const stacked = stackBoxes(scene).find(({ box }) => box.id === id)
  const { box, zIndexApplies } = assertDefined(stacked, `box ${id}`)
  const { left, top, right, bottom } = edgesOf(boxes, id)
  const zIndex = box.zIndex ?? 'auto'
  const style = boxStyle({
    ...box,
    width: Math.round(right - left),
    height: Math.round(bottom - top),
  })
  const line = (css: string, isIgnored = false) => ({ css, isIgnored })

  return [
    line(`position: ${style.position};`),
    line(`z-index: ${zIndex};`, zIndex !== 'auto' && !zIndexApplies),
    ...(style.margin === undefined
      ? [
          line(
            `left: ${style.left}px;  top: ${style.top}px;`,
            style.position === 'static',
          ),
        ]
      : [line(`top: ${style.top}px;`), line(`margin: ${style.margin};`)]),
    line(`width: ${style.width}px;  height: ${style.height}px;`),
    // Browsers center such a box and give it scrollbars, unless its CSS says otherwise.
    ...(box.topLayer ? [line('margin: 0;')] : []),
    ...(style.overflow
      ? [line(`${clipCss};`)]
      : box.topLayer
        ? [line('overflow: visible;')]
        : []),
    ...options
      .filter((option) => option in style)
      .map((option) => line(`${optionCss[option]};`)),
  ]
}

/** The lines as text, as they are shown and copied. */
export function cssText(lines: CssLine[]) {
  return lines
    .map(({ css, isIgnored }) => (isIgnored ? `${css} ${ignoredNote}` : css))
    .join('\n')
}
