import {
  optionCss,
  options,
  type ChildBox,
  type ParentBox,
  type Position,
} from './scene.ts'

export interface BoxStyle {
  position: Position
  zIndex: number | 'auto'
  left?: number
  top: number
  margin?: string
  width: number
  height: number
}

/**
 * The CSS of a demo box, for its style attribute. Nothing else may set a property on a demo box
 * that can create a stacking context.
 */
export function boxStyle(box: ChildBox | ParentBox): BoxStyle {
  const { position, x, y, width, height } = box
  return {
    position,
    zIndex: box.zIndex ?? 'auto',
    // The opposite margins cancel the move out, so the boxes around a sticky box stay in place.
    ...(position === 'sticky'
      ? { top: box.stickyTop, margin: `${y}px ${-x}px ${-y}px ${x}px` }
      : { left: x, top: y }),
    width,
    height,
    ...('options' in box ? optionStyle(box) : {}),
  }
}

function optionStyle(box: ParentBox): Record<string, string> {
  return Object.fromEntries(
    options
      .filter((option) => box.options[option])
      .map((option) => optionCss[option].split(': ')),
  )
}
