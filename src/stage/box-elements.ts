/** The innermost demo box at an element, or null. */
export function findBoxId(target: EventTarget | null) {
  if (!(target instanceof Element)) return null
  return target.closest('[data-box]')?.getAttribute('data-box') ?? null
}

/** Moves keyboard focus to a box on the Stage, which also brings it into view by default. */
export function focusBox(id: string, options?: FocusOptions) {
  document
    .querySelector<HTMLElement>(`[data-box="${CSS.escape(id)}"]`)
    ?.focus(options)
}
