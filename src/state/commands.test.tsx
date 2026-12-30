import { beforeEach, describe, expect, it, vi } from 'vitest'
import { findBox } from '../engine/scene.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { getBox } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'
import { commit, makeRelative, nudge, undo } from './commands.ts'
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
