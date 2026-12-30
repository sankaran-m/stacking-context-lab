import { beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import {
  child,
  parent,
  scene as buildScene,
} from '../../tests/helpers/build-scene.ts'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { findBox, type Scene } from '../engine/scene.ts'
import { i18n } from '../i18n/i18n.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { getFrame } from '../test/interact.ts'
import { changeScene, renderApp } from '../test/render-app.tsx'
import {
  addBox,
  addChild,
  deleteBox,
  duplicateBox,
  moveLayer,
  rename,
  reorderBox,
} from './box-commands.ts'
import { nudge, redo, undo } from './commands.ts'
import { changeView, store } from './store.ts'

const getScene = () => store.get().scene
const countSteps = () => store.get().history.past.length
const readBox = (id: string) => findBox(getScene(), id)!.box
/** Every command that adds a box selects it. */
const readSelected = () => readBox(store.get().view.selected!)
const namesOnStage = () => getScene().boxes.map(({ name }) => name)
const messageFor = (name: string) => page.getByText(`${name} deleted`)
const undoInMessage = page
  .getByRole('region', { name: 'Messages' })
  .getByRole('button', { name: 'Undo' })

/** Edges on the canvas, as the browser drew them. */
function edges(id: string) {
  const { left, top, right, bottom } = store.get().session.geometry!.boxes[id]!
  return [left, top, right, bottom].map(Math.round)
}

const only = (...boxes: Parameters<typeof buildScene>[0]): Scene =>
  buildScene(boxes)

describe('Box commands', () => {
  // The app has to be on screen, because the browser decides where boxes are.
  beforeEach(() => renderApp({ width: 1440, height: 925 }))

  describe('addBox', () => {
    it('adds and selects a box in one step', () => {
      addBox()
      expect(readSelected()).toMatchObject({ name: 'Box A', x: 256, y: 204 })
      expect(countSteps()).toBe(1)
      undo()
      expect(getScene()).toBe(zIndexTrap.scene)
    })

    it('places the box in the part of the Stage that is visible', async () => {
      const scroller = page.getByRole('region', { name: /^Stage/ }).element()
      scroller.scrollTo(100, 300)
      await expect.poll(() => store.get().session.geometry!.frame.top).toBe(300)
      addBox()
      expect(readSelected()).toMatchObject({ x: 356, y: 504 })
    })

    it('stays on the canvas in a corner of a small window', async () => {
      changeView({ zoom: 100 })
      await page.viewport(390, 844)
      const scroller = page.getByRole('region', { name: /^Stage/ }).element()
      scroller.scrollTo(9999, 0)
      const { canvas } = store.get().session.geometry!
      await expect
        .poll(() => store.get().session.geometry!.frame.right)
        .toBeCloseTo(canvas.right)
      addBox()
      expect(readSelected().x).toBe(canvas.right - 200)
    })

    it('names boxes from A to Z and counts on from 27', () => {
      const letters = [...'ABCDEFGHIJKLMNOPQRSTUVWXY']
      changeScene(only(...letters.map((letter) => parent(`Box ${letter}`))))
      addBox()
      expect(readSelected().name).toBe('Box Z')
      addBox()
      expect(readSelected().name).toBe('Box 27')
    })

    it('uses the current language for the name', async () => {
      await i18n.changeLanguage('en-XA')
      addBox()
      expect(readSelected().name).not.toBe('Box A')
    })
  })

  describe('addChild', () => {
    it('adds beside the box when that is a child itself', () => {
      addChild('modal')
      expect(readBox('card')).toHaveProperty('children.length', 2)
      expect(readSelected()).toMatchObject({ name: 'Child 1', x: 52, y: 80 })
    })

    it('makes room in the parent', () => {
      changeScene(only(parent('A', { width: 120, height: 80 })))
      addChild('A')
      // 2px border, 16 or 48px offset, 112px child and 14px of room.
      expect(edges('A')).toEqual([200, 150, 344, 326])
    })

    it('does nothing for a box that is gone', () => {
      addChild('missing')
      expect(getScene()).toBe(zIndexTrap.scene)
    })
  })

  describe('duplicateBox', () => {
    it('shortens a long name, so that "copy" still fits', () => {
      changeScene(only(parent('A', { name: 'x'.repeat(40) })))
      duplicateBox('A')
      expect(readSelected().name).toBe(`${'x'.repeat(35)} copy`)
    })

    it('shortens by whole characters', () => {
      const letter = String.fromCodePoint(0x20000)
      changeScene(only(parent('A', { name: letter.repeat(40) })))
      duplicateBox('A')
      expect(readSelected().name).toBe(`${letter.repeat(35)} copy`)
    })

    it('keeps the copy on the canvas', () => {
      changeScene(only(parent('A', { x: 1395, y: 100 })))
      duplicateBox('A')
      expect(readSelected()).toMatchObject({ x: 1400, y: 124 })
    })

    it('does nothing for a box that is gone', () => {
      expect(duplicateBox('missing')).toBeNull()
      expect(getScene()).toBe(zIndexTrap.scene)
    })
  })

  describe('deleteBox', () => {
    it('gives back the room that a child needed on the left', () => {
      const start = only(parent('A', { children: [child('C')] }))
      changeScene(start)
      const before = edges('A')
      nudge('C', { x: -100, y: -80 })
      expect(edges('A')).not.toEqual(before)
      deleteBox('C')
      expect(edges('A')).toEqual(before)
      expect(readBox('A')).toMatchObject({ x: 200, y: 150, extraLeft: 0 })
    })

    it('clears the selection with the last box', () => {
      changeScene(only(parent('A')))
      deleteBox('A')
      expect(getScene().boxes).toEqual([])
      expect(store.get().view.selected).toBeNull()
    })

    it('does nothing for a box that is gone', () => {
      deleteBox('missing')
      expect(getScene()).toBe(zIndexTrap.scene)
      expect(messageFor('').elements()).toEqual([])
    })
  })

  describe('Undo in the message', () => {
    beforeEach(async () => {
      deleteBox('section-2')
      await expect.element(messageFor('Section 2')).toBeVisible()
    })

    it('brings the box back', async () => {
      await undoInMessage.click()
      expect(getScene()).toBe(zIndexTrap.scene)
      await expect.element(messageFor('Section 2')).not.toBeInTheDocument()
    })

    it.each([
      ['another change', () => nudge('card', { x: 4, y: 0 })],
      ['undo', undo],
    ])('goes away after %s', async (_, act) => {
      act()
      await expect
        .element(messageFor('Section 2'), { timeout: 1000 })
        .not.toBeInTheDocument()
    })

    it('goes away after redo', async () => {
      undo()
      redo()
      await expect
        .element(messageFor('Section 2'), { timeout: 1000 })
        .not.toBeInTheDocument()
      expect(namesOnStage()).not.toContain('Section 2')
    })

    it('stays when only the selection changes', async () => {
      store.set({ view: { ...store.get().view, selected: 'header' } })
      await new Promise((resolve) => setTimeout(resolve, 200))
      await expect.element(messageFor('Section 2')).toBeVisible()
    })

    it('gives way to the message about the next box', async () => {
      deleteBox('section-1')
      await expect.element(messageFor('Section 1')).toBeVisible()
      await expect
        .element(messageFor('Section 2'), { timeout: 1000 })
        .not.toBeInTheDocument()
    })
  })

  describe('reorderBox', () => {
    it('joins quick moves of one box in one step', () => {
      const now = vi.spyOn(performance, 'now')
      for (const time of [900, 1800]) {
        now.mockReturnValue(time)
        reorderBox('header', 1)
      }
      expect(namesOnStage()).toEqual([
        'Card',
        'Section 1',
        'Header',
        'Section 2',
      ])
      expect(countSteps()).toBe(1)
    })

    it('takes no step at the end of the list', () => {
      reorderBox('section-2', 1)
      expect(countSteps()).toBe(0)
    })
  })

  describe('moveLayer', () => {
    it('explains why a box with children cannot go inside another', async () => {
      moveLayer('card', { side: 'inside', target: 'header' })
      const reason =
        'Card has children of its own, so it can’t go inside another box'
      await expect.element(page.getByText(reason)).toBeVisible()
      expect(getScene()).toBe(zIndexTrap.scene)
    })

    it('explains that a child cannot have children', async () => {
      moveLayer('header', { side: 'inside', target: 'modal' })
      const reason = 'Boxes can only be nested one level deep'
      await expect.element(page.getByText(reason)).toBeVisible()
      expect(getScene()).toBe(zIndexTrap.scene)
    })

    it('says nothing when only the order changes', () => {
      moveLayer('header', { side: 'after', target: 'section-2' })
      expect(namesOnStage().at(-1)).toBe('Header')
      expect(countSteps()).toBe(1)
      expect(page.getByText(/ moved /).elements()).toEqual([])
    })

    it.each([
      ['itself', 'header', 'header'],
      ['a box that is gone', 'header', 'missing'],
      ['nothing, as a box that is gone', 'missing', 'header'],
    ])('does nothing for a place beside %s', (_, id, target) => {
      moveLayer(id, { side: 'after', target })
      expect(getScene()).toBe(zIndexTrap.scene)
    })
  })

  describe('rename', () => {
    it.each([
      ['  Nav ', 'Nav'],
      ['', 'Untitled'],
      ['   ', 'Untitled'],
      ['x'.repeat(41), 'x'.repeat(40)],
    ])('turns "%s" into the name "%s"', (typed, name) => {
      rename('header', typed)
      expect(readBox('header').name).toBe(name)
    })
  })

  it.each([
    ['adding a box', addBox],
    ['adding a child', () => addChild('section-1')],
    ['duplicating', () => duplicateBox('card')],
    ['deleting', () => deleteBox('header')],
    ['reordering', () => reorderBox('card', 1)],
    [
      'moving a child out',
      () => moveLayer('modal', { side: 'inside', target: null }),
    ],
  ])('adds no stacking context of its own when %s', (_, act) => {
    act()
    expect(getScene()).not.toBe(zIndexTrap.scene)
    expect(findContexts(getFrame())).toEqual(expectedContexts(getScene()))
  })
})
