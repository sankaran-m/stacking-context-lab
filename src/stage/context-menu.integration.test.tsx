import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { undo } from '../state/commands.ts'
import { setTopLayer } from '../state/property-commands.ts'
import { store } from '../state/store.ts'
import { set3d } from '../state/view-commands.ts'
import { getBox, getFrame } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'

function dispatchContextMenu(element: Element, x = 20, y = 20) {
  const rect = element.getBoundingClientRect()
  const event = new MouseEvent('contextmenu', {
    bubbles: true,
    cancelable: true,
    button: 2,
    clientX: rect.left + x,
    clientY: rect.top + y,
  })
  element.dispatchEvent(event)
  return event
}

describe('Context menu', () => {
  it('selects a box on right-click, shows its actions, and adds no stacking context', async () => {
    await renderApp()
    const event = dispatchContextMenu(getBox('header'))
    expect(event.defaultPrevented).toBe(true)
    expect(store.get().view.selected).toBe('header')
    await expect.element(page.getByRole('menu')).toBeVisible()
    await expect
      .element(page.getByRole('menuitem', { name: 'Move earlier in the DOM' }))
      .toHaveAttribute('aria-disabled', 'true')
    await expect
      .element(page.getByRole('menuitem', { name: 'Add a child' }))
      .toBeVisible()
    expect(findContexts(getFrame())).toEqual(expectedContexts(zIndexTrap.scene))
  })

  it('opens with Shift+F10 and returns focus on Escape', async () => {
    await renderApp()
    getBox('card').focus()
    await userEvent.keyboard('{Shift>}{F10}{/Shift}')
    await expect.element(page.getByRole('menu')).toBeVisible()
    await expect
      .element(page.getByRole('menuitem', { name: 'Move into' }))
      .toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
    await expect.element(getBox('card')).toHaveFocus()
  })

  it('offers child actions including Move to Stage as one undoable step', async () => {
    await renderApp()
    dispatchContextMenu(getBox('modal'))
    await expect.element(page.getByRole('menu')).toBeVisible()
    await expect
      .element(page.getByRole('menuitemcheckbox', { name: 'Portal' }))
      .toBeVisible()
    await page.getByRole('menuitem', { name: 'Move to Stage' }).click()
    expect(store.get().scene.boxes.some((box) => box.id === 'modal')).toBe(true)
    undo()
    expect(
      store
        .get()
        .scene.boxes.find((box) => box.id === 'card')!
        .children.some((box) => box.id === 'modal'),
    ).toBe(true)
  })

  it('opens the Stage menu on empty space without changing selection and disables outlines in 3D', async () => {
    await renderApp()
    dispatchContextMenu(getFrame(), 650, 250)
    expect(store.get().view.selected).toBe('modal')
    await expect.element(page.getByRole('menu')).toBeVisible()
    await expect
      .element(page.getByRole('menuitem', { name: 'Add a box' }))
      .toBeVisible()
    await expect
      .element(page.getByRole('menuitem', { name: 'Switch to 3D' }))
      .toBeVisible()
    await userEvent.keyboard('{Escape}')

    set3d(true)
    await expect
      .poll(() => document.querySelector('[data-part="view-3d"]'))
      .not.toBeNull()
    dispatchContextMenu(
      document.querySelector('[data-part="view-3d"]')!,
      30,
      30,
    )
    await expect
      .element(
        page.getByRole('menuitemcheckbox', { name: 'Show stacking contexts' }),
      )
      .toHaveAttribute('aria-disabled', 'true')
  })

  it('opens a menu for a box behind a dialog backdrop', async () => {
    await renderApp()
    setTopLayer('modal', 'dialog')
    dispatchContextMenu(getBox('header'))
    expect(store.get().view.selected).toBe('header')
    await expect.element(page.getByRole('menu')).toBeVisible()
  })
})
