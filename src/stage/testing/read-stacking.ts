/**
 * Everything on an element or its ancestors that can create a stacking context.
 * Browser tests send this function to the page, so it cannot use anything from outside.
 */
export function readStacking(start: Element) {
  const properties = [
    'backdrop-filter',
    'clip-path',
    'contain',
    'container-type',
    'filter',
    'isolation',
    'mask-image',
    'mix-blend-mode',
    'opacity',
    'perspective',
    'position',
    'rotate',
    'scale',
    'transform',
    'transform-style',
    'translate',
    'view-transition-name',
    'will-change',
    'z-index',
  ]
  const found: string[] = []
  for (let at: Element | null = start; at; at = at.parentElement) {
    const style = getComputedStyle(at)
    const name = `${at.tagName.toLowerCase()}${at.id && `#${at.id}`}`
    for (const property of properties) {
      found.push(`${name} ${property}: ${style.getPropertyValue(property)}`)
    }
  }
  return found
}
