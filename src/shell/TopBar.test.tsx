import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { renderApp } from '../__tests__/render-app.tsx'
import { findBox } from '../engine/scene.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { commit, makeRelative, undo as undoStep } from '../state/commands.ts'
import { store } from '../state/store.ts'
import { isMac } from './shortcuts.ts'

const undo = page.getByRole('button', { name: 'Undo' })
const redo = page.getByRole('button', { name: 'Redo' })
const ctrl = isMac ? 'Meta' : 'Control'
const press = (keys: string) =>
  userEvent.keyboard(`{${ctrl}>}${keys}{/${ctrl}}`)
const card = () => findBox(store.get().scene, 'card')!.box
const focusBox = (id: string) =>
  document.querySelector<HTMLElement>(`[data-box="${id}"]`)!.focus()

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

beforeEach(async () => {
  await renderApp()
})
afterEach(() => vi.restoreAllMocks())

it('enables undo and redo as the history changes', async () => {
  await expectButtons(false, false)
  focusBox('card')
  await userEvent.keyboard('{ArrowRight}')
  await expectButtons(true, false)
  await press('z')
  await expectButtons(false, true)
  expect(store.get().scene).toBe(zIndexTrap.scene)
  await press('{Shift>}z{/Shift}')
  await expectButtons(true, false)
  expect(card().x).toBe(4)
  await undo.click()
  await expectButtons(false, true)
  await press('y')
  expect(card().x).toBe(4)
})

it('keeps focus on a button that has just been disabled', async () => {
  focusBox('card')
  await userEvent.keyboard('{ArrowRight}')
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

it('takes no step for selecting boxes or changing the view', async () => {
  for (const id of ['header', 'card', 'section-1']) focusBox(id)
  await page.getByRole('button', { name: 'Hide panels' }).click()
  await expectButtons(false, false)
})

it('takes no step for a change that changes nothing', async () => {
  const { scene } = store.get()
  commit({ ...scene, boxes: scene.boxes.map((box) => ({ ...box })) })
  await expectButtons(false, false)
  expect(store.get().scene).toBe(scene)
})

it('undoes quick nudges of one box together', async () => {
  const now = vi.spyOn(performance, 'now')
  const nudge = async (id: string, time: number) => {
    now.mockReturnValue(time)
    focusBox(id)
    await userEvent.keyboard('{ArrowRight}')
  }
  for (let i = 1; i <= 5; i++) await nudge('card', i * 900)
  expect(card().x).toBe(20)
  expect(store.get().history.past).toHaveLength(1)
  // Another box, and a pause, each start a new step.
  await nudge('header', 4600)
  await nudge('card', 4700)
  await nudge('card', 5701)
  expect(store.get().history.past).toHaveLength(4)
})

it('undoes "Make it relative" as one step', () => {
  makeRelative('section-1')
  expect(findBox(store.get().scene, 'section-1')!.box.position).toBe('relative')
  undoStep()
  expect(store.get().scene).toBe(zIndexTrap.scene)
})

it('clears the selection when undo takes the selected box away', () => {
  const { scene } = store.get()
  const added = { ...scene.boxes[0]!, id: 'added', children: [] }
  commit({ ...scene, boxes: [...scene.boxes, added] })
  focusBox('added')
  expect(store.get().view.selected).toBe('added')
  undoStep()
  expect(store.get().view.selected).toBeNull()
})
