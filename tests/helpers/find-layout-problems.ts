/**
 * Finds texts that overlap another text, are cut off without an ellipsis, or are outside the
 * window. Text that can be scrolled into view is not a problem. Tests send this function to the
 * page, so it cannot use anything from outside.
 */
export function findLayoutProblems() {
  type Area = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>
  const problems: string[] = []

  const isShown = (element: Element) =>
    !element.closest('[data-part="frame"]') &&
    // Only for screen readers.
    !element.closest('[role="status"]') &&
    element.checkVisibility({ visibilityProperty: true })
  const hasText = (node: Node) =>
    node.nodeType === Node.TEXT_NODE && Boolean(node.textContent?.trim())

  /** The part of an area that is not scrolled away, or null if nothing is left of it. */
  function clip(element: Element, area: Area): Area | null {
    let { left, top, right, bottom } = area
    for (let at = element.parentElement; at; at = at.parentElement) {
      const { overflowX, overflowY } = getComputedStyle(at)
      const edges = at.getBoundingClientRect()
      if (/auto|scroll/.test(overflowX)) {
        left = Math.max(left, edges.left)
        right = Math.min(right, edges.right)
      }
      if (/auto|scroll/.test(overflowY)) {
        top = Math.max(top, edges.top)
        bottom = Math.min(bottom, edges.bottom)
      }
    }
    return right > left && bottom > top ? { left, top, right, bottom } : null
  }
  const isOutside = ({ left, top, right, bottom }: Area) =>
    left < 0 ||
    top < 0 ||
    right > window.innerWidth ||
    bottom > window.innerHeight

  /** Every line of the text directly in an element, because a paragraph is not one rectangle. */
  const texts = [...document.querySelectorAll('body *')]
    .filter((element) => isShown(element))
    .flatMap((element) =>
      [...element.childNodes].filter(hasText).map((node) => {
        const range = document.createRange()
        range.selectNodeContents(node)
        const lines = [...range.getClientRects()].flatMap(
          (line) => clip(element, line) ?? [],
        )
        return { element, text: node.textContent?.trim() ?? '', lines }
      }),
    )
  const controls = [
    ...document.querySelectorAll('button, [role="tab"]'),
  ].filter((element) => isShown(element))

  for (const { text, lines } of texts) {
    if (lines.some(isOutside)) problems.push(`outside the window: ${text}`)
  }
  for (const element of controls) {
    const area = clip(element, element.getBoundingClientRect())
    const name = element.getAttribute('aria-label') ?? element.textContent
    if (area && isOutside(area)) problems.push(`outside the window: ${name}`)
  }
  for (const element of new Set([
    ...texts.map(({ element }) => element),
    ...controls,
  ])) {
    const { display, textOverflow } = getComputedStyle(element)
    const isCut = element.scrollWidth > element.clientWidth + 1
    if (isCut && display !== 'inline' && textOverflow === 'clip') {
      problems.push(`cut off: ${element.textContent}`)
    }
  }
  for (const [index, a] of texts.entries()) {
    for (const b of texts.slice(index + 1)) {
      const isCovered = a.lines.some((first) =>
        b.lines.some(
          (second) =>
            Math.min(first.right, second.right) -
              Math.max(first.left, second.left) >
              1 &&
            Math.min(first.bottom, second.bottom) -
              Math.max(first.top, second.top) >
              1,
        ),
      )
      if (isCovered) problems.push(`overlap: ${a.text} and ${b.text}`)
    }
  }
  return problems
}
