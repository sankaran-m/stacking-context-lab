import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { moveBox } from '../engine/move.ts'
import { hiddenRibbon } from '../scenes/hidden-ribbon.ts'
import {
  beginGesture,
  endGesture,
  probe,
  readGeometry,
  select,
} from '../state/commands.ts'
import { setZIndex } from '../state/property-commands.ts'
import { openScene } from '../state/scene-commands.ts'
import { store } from '../state/store.ts'
import { renderApp } from '../test/render-app.tsx'

const status = page.getByRole('status').first()

/** Card, moved up far enough for Header to cover part of it. */
const moveCardUp = () =>
  moveBox(store.get().scene, 'card', { x: 0, y: -60 }, readGeometry())

describe('Announcer', () => {
  beforeEach(() => renderApp({ view: { selected: 'card' } }))

  it('names the boxes that cover another one', async () => {
    await expect.element(status).toHaveTextContent('Nothing covers Card')
    select('modal')
    await expect.element(status).toHaveTextContent('Modal is covered by Header')
  })

  it('says nothing when no box is selected', async () => {
    select(null)
    await expect.element(status).toBeEmptyDOMElement()
  })

  it('waits for the end of a drag', async () => {
    const moved = moveCardUp()
    beginGesture('move', () => {})
    probe(moved)
    const title = 'Card is covered by Header'
    await expect
      .element(page.getByRole('heading', { name: title }))
      .toBeVisible()
    expect(status.element().textContent).toBe('Nothing covers Card')
    endGesture(moved)
    await expect.element(status).toHaveTextContent(title)
  })

  it('tells once that a scene is solved, and what to remember', async () => {
    const solved = page.getByRole('status').nth(1)
    expect(solved.element().textContent).toBe('')
    setZIndex('card', null)
    const text =
      'Solved. A z-index only counts inside the stacking context that the box is in. To bring Modal to the front, change Card or move Modal out of it.'
    await expect.poll(() => solved.element().textContent).toBe(text)
    const changes: MutationRecord[] = []
    const observer = new MutationObserver((list) => changes.push(...list))
    const all = { childList: true, characterData: true, subtree: true }
    observer.observe(solved.element(), all)
    setZIndex('modal', 9998)
    await expect.element(page.getByText('fixed 9998')).toBeVisible()
    expect(changes).toEqual([])
    openScene(hiddenRibbon)
    await expect.poll(() => solved.element().textContent).toBe('')
  })

  it('is not visible', () => {
    const { width, height } = status.element().getBoundingClientRect()
    expect([width, height]).toEqual([1, 1])
  })
})
