import { beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { findBox } from '../engine/scene.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { store } from '../state/store.ts'
import { getBox, pressWithCtrl } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'
import { isMac } from './shortcuts.ts'

const undo = page.getByRole('button', { name: 'Undo' })
const redo = page.getByRole('button', { name: 'Redo' })
const cardLeft = () => findBox(store.get().scene, 'card')!.box.x

async function nudgeCard() {
  getBox('card').focus()
  await userEvent.keyboard('{ArrowRight}')
}

/** Checks which of the two buttons can be used. */
async function expectButtons(canUndo: boolean, canRedo: boolean) {
  for (const [button, enabled] of [
    [undo, canUndo],
    [redo, canRedo],
  ] as const) {
    if (enabled) await expect.element(button).toBeEnabled()
    else await expect.element(button).toHaveAttribute('aria-disabled', 'true')
  }
}

describe('TopBar', () => {
  beforeEach(() => renderApp())

  it('disables undo and redo at the start', async () => {
    await expectButtons(false, false)
  })

  it('enables undo after a change', async () => {
    await nudgeCard()
    await expectButtons(true, false)
  })

  it('undoes and redoes with the buttons', async () => {
    await nudgeCard()
    await undo.click()
    await expectButtons(false, true)
    expect(store.get().scene).toBe(zIndexTrap.scene)
    await redo.click()
    await expectButtons(true, false)
    expect(cardLeft()).toBe(4)
  })

  it.each([
    ['Ctrl Shift Z', '{Shift>}z{/Shift}'],
    ['Ctrl Y', 'y'],
  ])('undoes with Ctrl Z and redoes with %s', async (_, redoKeys) => {
    await nudgeCard()
    await pressWithCtrl('z')
    expect(cardLeft()).toBe(0)
    await pressWithCtrl(redoKeys)
    expect(cardLeft()).toBe(4)
  })

  it('keeps focus on a button that has just been disabled', async () => {
    await nudgeCard()
    await undo.click()
    await expectButtons(false, true)
    await expect.element(undo).toHaveFocus()
  })

  it('shows the shortcut in the tooltip', async () => {
    await undo.hover()
    await expect
      .element(page.getByText(isMac ? 'Undo⌘ Z' : 'UndoCtrl Z'))
      .toBeVisible()
  })

  it('counts neither selecting nor changing the view as a step', async () => {
    for (const id of ['header', 'card', 'section-1']) getBox(id).focus()
    await page.getByRole('button', { name: 'Hide panels' }).click()
    await expectButtons(false, false)
  })
})
