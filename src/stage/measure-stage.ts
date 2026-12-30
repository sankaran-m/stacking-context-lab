import type { Edges, Geometry } from '../state/store.ts'

/** Reads where the browser put every box. The browser is the only source of positions. */
export function measureStage(scroller: Element, canvas: Element): Geometry {
  const origin = canvas.getBoundingClientRect()
  const read = (element: Element): Edges => {
    const rect = element.getBoundingClientRect()
    return {
      left: rect.left - origin.left,
      top: rect.top - origin.top,
      right: rect.right - origin.left,
      bottom: rect.bottom - origin.top,
    }
  }
  const boxes: Geometry['boxes'] = {}
  for (const element of canvas.querySelectorAll('[data-box]')) {
    boxes[element.getAttribute('data-box')!] = read(element)
  }
  return { boxes, frame: read(scroller) }
}
