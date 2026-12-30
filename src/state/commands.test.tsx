import { beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { changeBox, findBox } from '../engine/scene.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { getBox } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'
import {
  bringBack,
  commit,
  fold,
  makeRelative,
  nudge,
  select,
  undo,
} from './commands.ts'
import { store } from './store.ts'

const readBox = (id: string) => findBox(store.get().scene, id)!.box
const countSteps = () => store.get().history.past.length

describe('Commands', () => {
  // The app has to be on screen, because the browser decides where boxes are.
  beforeEach(() => renderApp())

  describe('commit', () => {
    it('takes no step for a change that changes nothing', () => {
      const { scene } = store.get()
      commit({ ...scene, boxes: scene.boxes.map((box) => ({ ...box })) })
      expect(countSteps()).toBe(0)
      expect(store.get().scene).toBe(scene)
    })
  })

  describe('nudge', () => {
    const nudgeAt = (id: string, time: number) => {
      vi.spyOn(performance, 'now').mockReturnValue(time)
      nudge(id, { x: 4, y: 0 })
    }

    it('joins quick nudges of one box in one step', () => {
      for (const time of [900, 1800, 2700, 3600, 4500]) nudgeAt('card', time)
      expect(readBox('card').x).toBe(20)
      expect(countSteps()).toBe(1)
    })

    it('starts a new step for another box', () => {
      nudgeAt('card', 900)
      nudgeAt('header', 1000)
      nudgeAt('card', 1100)
      expect(countSteps()).toBe(3)
    })

    it('starts a new step after a pause', () => {
      nudgeAt('card', 900)
      nudgeAt('card', 1901)
      expect(countSteps()).toBe(2)
    })
  })

  describe('makeRelative', () => {
    it('makes a box relative in one step', () => {
      makeRelative('section-1')
      expect(readBox('section-1').position).toBe('relative')
      undo()
      expect(store.get().scene).toBe(zIndexTrap.scene)
    })
  })

  describe('bringBack', () => {
    const place = (x: number, y: number) => {
      const { scene } = store.get()
      commit(changeBox(scene, 'header', { x, y }))
    }

    // The frame is 880 × 852px and Header 600 × 96px.
    it.each([
      [2000, 24, 280, 24],
      [-700, -500, 0, 0],
      [40, 900, 40, 756],
      [40, 24, 40, 24],
    ])('moves a box from %s, %s to %s, %s', (x, y, left, top) => {
      place(x, y)
      bringBack('header')
      expect(readBox('header')).toMatchObject({ x: left, y: top })
    })

    it('shows the start of a box that is larger than the window', async () => {
      await page.viewport(390, 844)
      place(2000, 24)
      await expect
        .poll(() => store.get().session.geometry!.frame.right)
        .toBe(390)
      bringBack('header')
      expect(readBox('header').x).toBe(0)
    })
  })

  describe('fold', () => {
    const readFolded = () => store.get().view.folded

    it('folds and opens a box', () => {
      fold('card', true)
      expect(readFolded()).toEqual(['card'])
      fold('card', false)
      expect(readFolded()).toEqual([])
    })

    it('opens a folded box when its child is selected', () => {
      fold('card', true)
      select('modal')
      expect(readFolded()).toEqual([])
    })

    it('opens a folded box when undo brings back its selected child', () => {
      const { scene } = store.get()
      select('modal')
      const [, card] = scene.boxes
      commit({ ...scene, boxes: [card!] })
      undo()
      fold('card', true)
      store.set({ view: { ...store.get().view, selected: 'modal' } })
      nudge('card', { x: 4, y: 0 })
      undo()
      expect(readFolded()).toEqual([])
    })
  })

  describe('undo', () => {
    it('clears the selection when it takes the selected box away', () => {
      const { scene } = store.get()
      const added = { ...scene.boxes[0]!, id: 'added', children: [] }
      commit({ ...scene, boxes: [...scene.boxes, added] })
      getBox('added').focus()
      expect(store.get().view.selected).toBe('added')
      undo()
      expect(store.get().view.selected).toBeNull()
    })
  })
})
