import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { parent, scene } from '../../tests/helpers/build-scene.ts'
import { findBox } from '../engine/scene.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { getBox } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'
import { deleteBox } from './box-commands.ts'
import { fold, nudge, undo } from './commands.ts'
import { resetScene } from './scene-commands.ts'
import { store } from './store.ts'

const scroller = () => document.querySelector('[data-part="scroller"]')!
const reset = page.getByRole('button', { name: 'Reset the scene' })
const messages = page.getByRole('region', { name: 'Messages' })
const undoInMessage = messages.getByRole('button', { name: 'Undo' })
const readCard = () => findBox(store.get().scene, 'card')!.box

describe('resetScene', () => {
  beforeEach(() => renderApp())

  it('goes back to the start in one step, and offers to undo it', async () => {
    nudge('card', { x: 20, y: 0 })
    await reset.click()
    expect(store.get().scene).toEqual(zIndexTrap.scene)
    await expect.element(messages.getByText('Scene reset')).toBeVisible()
    await undoInMessage.click()
    expect(readCard().x).toBe(20)
    undo()
    expect(readCard().x).toBe(0)
  })

  it('brings back a deleted box, and selects the first one', () => {
    deleteBox('modal')
    fold('card', true)
    resetScene()
    expect(getBox('modal')).toBeVisible()
    expect(store.get().view).toMatchObject({ selected: 'modal', folded: [] })
  })

  it('scrolls to the top left corner', () => {
    scroller().scrollTo({ left: 100, top: 300 })
    resetScene()
    expect([scroller().scrollLeft, scroller().scrollTop]).toEqual([0, 0])
  })

  it('offers no undo when nothing had changed', async () => {
    resetScene()
    await expect.element(messages.getByText('Scene reset')).toBeVisible()
    await expect.element(undoInMessage).not.toBeInTheDocument()
    expect(store.get().history.past).toEqual([])
  })

  it('goes back to the scene that is open', async () => {
    const other = scene([parent('Other')])
    const file = { ...zIndexTrap, scene: other, selected: null }
    await renderApp({ file })
    nudge('Other', { x: 20, y: 0 })
    resetScene()
    expect(store.get().scene).toEqual(other)
    expect(store.get().view.selected).toBeNull()
  })
})
