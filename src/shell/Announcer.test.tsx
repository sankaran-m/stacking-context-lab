import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { moveBox } from '../engine/move.ts'
import {
  beginGesture,
  endGesture,
  probe,
  readGeometry,
  select,
} from '../state/commands.ts'
import { store } from '../state/store.ts'
import { renderApp } from '../test/render-app.tsx'

const status = page.getByRole('status')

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

  it('is not visible', () => {
    const { width, height } = status.element().getBoundingClientRect()
    expect([width, height]).toEqual([1, 1])
  })
})
