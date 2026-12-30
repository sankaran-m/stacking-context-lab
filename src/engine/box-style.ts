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
  padding?: string
  width: number
  height: number
  overflow?: 'clip'
}

/** The CSS that cuts off the content of a box. */
export const clipCss = 'overflow: clip'

export const borderWidth = 2
export const parentPadding = { top: 10, right: 14, bottom: 14, left: 14 }

/**
 * The CSS of a demo box, for its style attribute. Nothing else may set a property on a demo box
 * that can create a stacking context.
 */
export function boxStyle(box: ChildBox | ParentBox): BoxStyle {
  const { position, x, y, width, height } = box
  return {
    position,
    // The browser ignores it in the top layer, but not in the frame, where the lab draws the box.
    zIndex: box.topLayer ? 'auto' : (box.zIndex ?? 'auto'),
    // The opposite margins cancel the move out, so the boxes around a sticky box stay in place.
    ...(position === 'sticky'
      ? { top: box.stickyTop, margin: `${y}px ${-x}px ${-y}px ${x}px` }
      : { left: x, top: y }),
    width,
    height,
    ...('options' in box
      ? {
          padding: paddingOf(box),
          ...(box.clip && { overflow: 'clip' as const }),
          ...optionStyle(box),
        }
      : {}),
  }
}

/** Room added on the left and top is padding, so children in normal flow stay in place. */
function paddingOf({ extraLeft, extraTop }: ParentBox) {
  const { top, right, bottom, left } = parentPadding
  return `${top + extraTop}px ${right}px ${bottom}px ${left + extraLeft}px`
}

function optionStyle(box: ParentBox): Record<string, string> {
  const style: Record<string, string> = {}
  for (const option of options) {
    const [property = '', value = ''] = optionCss[option].split(': ')
    if (box.options[option]) style[property] = value
  }
  return style
}
