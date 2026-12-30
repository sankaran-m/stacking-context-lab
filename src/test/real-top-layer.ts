import { cssLines, cssText } from '../engine/css-lines.ts'
import type { ChildBox, Scene } from '../engine/scene.ts'
import { store } from '../state/store.ts'
import { getFrame } from './interact.ts'

/** Adds an empty page as large as the Stage, with the styles of the app, at this distance. */
export async function addRealPage(left: number): Promise<Document> {
  const { top, width, height } = getFrame().getBoundingClientRect()
  const element = document.createElement('iframe')
  Object.assign(element.style, {
    position: 'fixed',
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    border: '0',
  })
  element.srcdoc = `<!doctype html><html lang="en"><body></body></html>`
  const loaded = new Promise((resolve) => (element.onload = resolve))
  getFrame().ownerDocument.getElementById('root')!.append(element)
  await loaded
  const page = element.contentDocument!
  for (const style of document.head.querySelectorAll('style, link')) {
    page.head.append(style.cloneNode(true))
  }
  await page.fonts.ready
  return page
}

/**
 * Copies the Stage into a page of its own, where every box in the top layer goes back to its
 * place in the DOM. Each one gets the CSS that the CSS view shows, and is opened with
 * `showModal()` or `showPopover()`. Returns the boxes by id.
 */
export function openForReal(page: Document, scene: Scene) {
  const copy = getFrame().cloneNode(true) as HTMLElement
  // The page itself stands for the browser window here, and dialogs bring their own backdrop.
  Object.assign(copy.style, { position: 'absolute', inset: 0, contain: 'none' })
  for (const backdrop of copy.querySelectorAll('[data-part="backdrop"]')) {
    backdrop.remove()
  }
  page.body.replaceChildren(copy)
  const find = (id: string) =>
    copy.querySelector<HTMLElement>(`[data-box="${id}"]`)!

  const opened: HTMLElement[] = []
  function putBack(box: ChildBox, siblings: ChildBox[], container: Element) {
    if (!box.topLayer) return
    const element = createReal(page, box, find(box.id))
    const { geometry } = store.get().session
    // Browsers also keep a dialog a little smaller than the window, which the lab does not copy.
    element.style.cssText = `
      padding: ${element.style.padding};
      max-width: none;
      max-height: none;
      ${cssText(cssLines(scene, geometry!, box.id))}`
    const next = siblings
      .slice(siblings.indexOf(box) + 1)
      .find((sibling) => !sibling.topLayer && !sibling.portal)
    container.insertBefore(element, next ? find(next.id) : null)
    opened.push(element)
  }
  for (const parent of scene.boxes) {
    putBack(parent, scene.boxes, copy.querySelector('[data-part="canvas"]')!)
    const slot = find(parent.id).lastElementChild!
    for (const child of parent.children) putBack(child, parent.children, slot)
  }

  for (const element of opened) {
    if ('showModal' in element) (element as HTMLDialogElement).showModal()
    else element.showPopover()
  }
  // The browser moves focus into a dialog, which draws a focus ring.
  // An element that was copied here is no HTMLElement of this page, so the type cannot be checked.
  ;(page.activeElement as HTMLElement | null)?.blur()
  return find
}

function createReal(page: Document, box: ChildBox, element: HTMLElement) {
  element.remove()
  if (box.topLayer === 'popover') {
    element.popover = 'manual'
    return element
  }
  const dialog = page.createElement('dialog')
  for (const { name, value } of element.attributes) {
    dialog.setAttribute(name, value)
  }
  dialog.append(...element.childNodes)
  return dialog
}
