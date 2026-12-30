/**
 * Finds everything that creates a stacking context on the Stage, inside it, and on each of its
 * ancestors. It reads computed styles, so it does not matter where a property came from.
 * Returns the properties for each element, named by its box id, its data-part or its tag.
 * Browser tests send this function to the page, so it cannot use anything from outside.
 */
export function findContexts(stage: Element) {
  const createsUnlessNone = [
    'backdrop-filter',
    'clip-path',
    'filter',
    'mask-image',
    'offset-path',
    'perspective',
    'rotate',
    'scale',
    'transform',
    'translate',
    'view-transition-name',
  ]
  const harmless: Record<string, string> = {
    'container-type': 'normal',
    'content-visibility': 'visible',
    isolation: 'auto',
    'mix-blend-mode': 'normal',
    opacity: '1',
    'transform-style': 'flat',
    'will-change': 'auto',
  }
  for (const property of createsUnlessNone) harmless[property] = 'none'

  function findProperties(element: Element) {
    const style = getComputedStyle(element)
    const read = (property: string) => style.getPropertyValue(property)
    const found = Object.keys(harmless).filter(
      (property) =>
        read(property) !== harmless[property] &&
        // The browser's own name for the root, which is always a stacking context.
        !(property === 'view-transition-name' && read(property) === 'root'),
    )
    if (/layout|paint|strict|content/.test(read('contain'))) {
      found.push('contain')
    }
    if (/fixed|sticky/.test(read('position'))) found.push('position')
    const container = element.parentElement
      ? getComputedStyle(element.parentElement).display
      : ''
    const zIndexApplies =
      read('position') !== 'static' || /flex|grid/.test(container)
    if (zIndexApplies && read('z-index') !== 'auto') found.push('z-index')
    // An animation creates a stacking context even while its value looks harmless.
    for (const animation of element.getAnimations()) {
      const frames =
        animation.effect instanceof KeyframeEffect
          ? animation.effect.getKeyframes()
          : []
      const animated = new Set(frames.flatMap((frame) => Object.keys(frame)))
      for (const property of Object.keys(harmless)) {
        const name = property.replace(/-(.)/g, (_, c: string) =>
          c.toUpperCase(),
        )
        if (animated.has(name)) found.push(`animated ${property}`)
      }
    }
    return found.sort()
  }

  const elements = [...stage.querySelectorAll('*')]
  for (let at: Element | null = stage; at; at = at.parentElement) {
    elements.unshift(at)
  }
  const contexts: Record<string, string[]> = {}
  for (const element of elements) {
    const properties = findProperties(element)
    if (properties.length === 0) continue
    const name =
      element.getAttribute('data-box') ??
      element.getAttribute('data-part') ??
      element.tagName.toLowerCase()
    contexts[name] = [...(contexts[name] ?? []), ...properties]
  }
  return contexts
}
