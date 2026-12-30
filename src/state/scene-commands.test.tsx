import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { findBox } from '../engine/scene.ts'
import { hiddenRibbon } from '../scenes/hidden-ribbon.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { getBox } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'
import { deleteBox } from './box-commands.ts'
import { fold, nudge, redo, select, undo } from './commands.ts'
import { setZIndex } from './property-commands.ts'
import { openScene, resetScene } from './scene-commands.ts'
import { store } from './store.ts'

const ribbon = 'hidden-ribbon.ribbon'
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

  it('goes back to the start of the scene that is open', () => {
    openScene(hiddenRibbon)
    setZIndex(ribbon, 1)
    resetScene()
    expect(store.get().scene).toEqual(hiddenRibbon.scene)
    expect(store.get().view.selected).toBe(ribbon)
  })
})

describe('openScene', () => {
  beforeEach(() => renderApp())

  it('shows the scene from the top, with its first box selected', () => {
    fold('card', true)
    scroller().scrollTo({ top: 300 })
    openScene(hiddenRibbon)
    expect(store.get().scene).toEqual(hiddenRibbon.scene)
    expect(store.get().view).toMatchObject({ selected: ribbon, folded: [] })
    expect(scroller().scrollTop).toBe(0)
  })

  it('is one step, and undo selects the box the scene starts with', () => {
    nudge('card', { x: 20, y: 0 })
    select('header')
    openScene(hiddenRibbon)
    undo()
    expect(readCard().x).toBe(20)
    expect(store.get().view.selected).toBe('modal')
    redo()
    expect(store.get().scene).toEqual(hiddenRibbon.scene)
    expect(store.get().view.selected).toBe(ribbon)
  })

  it('offers to undo it if the scene before had changes', async () => {
    nudge('card', { x: 20, y: 0 })
    openScene(hiddenRibbon)
    await expect
      .element(
        messages.getByText(
          'You opened another scene. Undo brings back your changes.',
        ),
      )
      .toBeVisible()
    await undoInMessage.click()
    expect(readCard().x).toBe(20)
  })

  it('shows no message without changes', async () => {
    openScene(hiddenRibbon)
    await expect.element(page.getByText('Quote').first()).toBeVisible()
    expect(messages.getByRole('button').elements()).toEqual([])
  })

  it('does nothing for the scene that is open', () => {
    nudge('card', { x: 20, y: 0 })
    const before = store.get()
    openScene(zIndexTrap)
    expect(store.get()).toBe(before)
  })
})
