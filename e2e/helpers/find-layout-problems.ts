/**
 * Finds texts that overlap another text, are cut off without an ellipsis, or are outside the
 * window. Tests send this function to the page, so it cannot use anything from outside.
 */
export function findLayoutProblems() {
  const problems: string[] = []
  const texts = [...document.querySelectorAll('body *')].filter(
    (element) =>
      !element.closest('[data-part="frame"]') &&
      element.checkVisibility() &&
      [...element.childNodes].some(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
      ),
  )
  const controls = [...document.querySelectorAll('button, [role="tab"]')]
  for (const element of [...texts, ...controls]) {
    if (!element.checkVisibility()) continue
    const { left, right, top, bottom } = element.getBoundingClientRect()
    const name = element.getAttribute('aria-label') ?? element.textContent
    const isOutside =
      left < 0 ||
      top < 0 ||
      right > window.innerWidth ||
      bottom > window.innerHeight
    if (isOutside) problems.push(`outside the window: ${name}`)
    const style = getComputedStyle(element)
    const isCut = element.scrollWidth > element.clientWidth + 1
    if (isCut && style.display !== 'inline' && style.textOverflow === 'clip') {
      problems.push(`cut off: ${name}`)
    }
  }
  for (const [index, a] of texts.entries()) {
    for (const b of texts.slice(index + 1)) {
      if (a.contains(b) || b.contains(a)) continue
      const first = a.getBoundingClientRect()
      const second = b.getBoundingClientRect()
      const width =
        Math.min(first.right, second.right) - Math.max(first.left, second.left)
      const height =
        Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top)
      if (width > 1 && height > 1) {
        problems.push(`overlap: ${a.textContent} and ${b.textContent}`)
      }
    }
  }
  return problems
}
