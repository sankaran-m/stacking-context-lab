import { describe, expect, it } from 'vitest'
import {
  edges,
  geometry,
  overlapping,
} from '../../tests/helpers/build-geometry.ts'
import {
  child,
  parent,
  scene,
  startingScene,
} from '../../tests/helpers/build-scene.ts'
import { explain, type ComparedBox, type Entry } from './explanation.ts'
import { changeBox, type Scene } from './scene.ts'

const explainIn = (input: Scene, name: string) =>
  explain(input, overlapping(input), name)

const namesIn = ({ box, carries, level }: ComparedBox) => [
  box.name,
  carries?.name ?? null,
  level,
]
const summaryOf = ({ isCovered, title, compared }: Entry) => ({
  isCovered,
  names: title.list,
  compared: compared.map(namesIn),
})

describe('explain', () => {
  describe('Summary', () => {
    it('says that nothing covers the box in front', () => {
      const { title, announcement } = explainIn(startingScene(), 'Header')
      expect(title).toEqual({
        key: 'explain.notCovered',
        values: { name: 'Header' },
      })
      expect(announcement).toEqual(title)
    })

    it('lists the covering boxes in DOM order', () => {
      const input = scene([
        parent('A', { zIndex: 9 }),
        parent('B'),
        parent('C', { zIndex: 5 }),
      ])
      expect(explainIn(input, 'B').title).toEqual({
        key: 'explain.covered',
        values: { name: 'B' },
        list: ['A', 'C'],
      })
    })

    it('announces what covers a trapped box, and not that it is trapped', () => {
      const { title, announcement } = explainIn(startingScene(), 'Modal')
      expect(title.key).toBe('explain.trapped')
      expect(announcement).toEqual({
        key: 'explain.covered',
        values: { name: 'Modal' },
        list: ['Header'],
      })
    })

    it('has either checks or an anchor', () => {
      const count = (name: string) => {
        const { checks, anchor } = explainIn(startingScene(), name)
        return [checks.length, anchor.length]
      }
      expect(count('Modal')).toEqual([2, 0])
      expect(count('Header')).toEqual([0, 1])
    })
  })

  describe('Entries', () => {
    it('groups the boxes that are compared as one', () => {
      const input = scene([
        parent('A'),
        parent('B', { zIndex: 2, children: [child('D'), child('E')] }),
        parent('C', { zIndex: 3 }),
      ])
      expect(explainIn(input, 'A').entries.map(summaryOf)).toEqual([
        {
          isCovered: true,
          names: ['B', 'D', 'E'],
          compared: [
            ['B', null, 2],
            ['A', null, 1],
          ],
        },
        {
          isCovered: true,
          names: ['C'],
          compared: [
            ['C', null, 3],
            ['A', null, 1],
          ],
        },
      ])
    })

    it('says which box each compared box carries', () => {
      const input = scene([
        parent('A', { children: [child('C')] }),
        parent('B', { zIndex: 2, children: [child('D')] }),
      ])
      const places = geometry({
        A: [0, 0, 200, 200],
        C: [100, 0, 200, 100],
        B: [300, 0, 500, 200],
        D: [150, 0, 350, 100],
      })
      const { entries } = explain(input, places, 'C')
      expect(entries.map(summaryOf)).toEqual([
        {
          isCovered: true,
          names: ['D'],
          compared: [
            ['B', 'D', 2],
            ['A', 'C', 1],
          ],
        },
      ])
    })

    it('puts covering boxes before covered ones, with the front box first', () => {
      const input = scene([
        parent('A', { position: 'static', zIndex: null }),
        parent('B'),
        parent('C'),
      ])
      expect(explainIn(input, 'B').entries.map(summaryOf)).toEqual([
        {
          isCovered: true,
          names: ['C'],
          compared: [
            ['C', null, 1],
            ['B', null, 1],
          ],
        },
        {
          isCovered: false,
          names: ['A'],
          compared: [
            ['B', null, 1],
            ['A', null, null],
          ],
        },
      ])
    })

    it('says where the boxes are compared', () => {
      const input = scene([
        parent('A', { children: [child('C'), child('D')] }),
        parent('B'),
      ])
      expect(explainIn(input, 'C').entries.map(({ place }) => place)).toEqual([
        { key: 'explain.comparedInside', values: { parent: 'A' } },
        { key: 'explain.comparedOnStage', values: {} },
      ])
    })

    it('leaves out what the checks of a trapped box already say', () => {
      const covered = explainIn(startingScene(), 'Modal').entries[0]
      expect(covered!.reason.map(({ key }) => key)).toEqual([
        'reason.higherLevel',
      ])
    })

    it('offers fixes only for boxes that are covered', () => {
      const { entries } = explainIn(startingScene(), 'Card')
      expect(
        entries.map(({ isCovered, fixes }) => [isCovered, fixes.length > 0]),
      ).toEqual([
        [true, true],
        [false, false],
        [false, false],
      ])
    })
  })

  describe('Box that is cut off', () => {
    const input = scene([
      parent('A', { clip: true, children: [child('C')] }),
      parent('B', { zIndex: 9 }),
    ])
    const place = (left: number) =>
      geometry({
        A: [0, 0, 200, 200],
        C: [left, 50, left + 100, 150],
        B: [150, 0, 400, 200],
      })

    it('names the parent, and keeps covering boxes in their own entries', () => {
      const { title, announcement, cutOff, entries } = explain(
        input,
        place(150),
        'C',
      )
      expect(title).toEqual({
        key: 'clip.title',
        values: { name: 'C', parent: 'A' },
      })
      expect(announcement).toEqual(title)
      expect(cutOff!.missing).toEqual([edges([198, 50, 250, 150])])
      expect(cutOff!.reason.map(({ key }) => key)).toEqual([
        'clip.partly',
        'clip.noLevelHelps',
      ])
      expect(entries.map(({ title }) => title.list)).toEqual([['B']])
    })

    it('hatches and compares only the part that is drawn', () => {
      const { coveredAreas } = explain(input, place(150), 'C')
      expect(coveredAreas.map(({ area }) => area)).toEqual([
        edges([150, 50, 198, 150]),
      ])
    })

    it('says when nothing of the box is drawn, and compares nothing', () => {
      const { cutOff, entries, nothingOverlaps } = explain(
        input,
        place(250),
        'C',
      )
      expect(cutOff!.reason[0]!.key).toBe('clip.completely')
      expect(entries).toEqual([])
      expect(nothingOverlaps).toBeNull()
    })

    it('is not mentioned while all of it is inside, or for the parent', () => {
      expect(explain(input, place(50), 'C').cutOff).toBeNull()
      expect(explain(input, place(150), 'A').cutOff).toBeNull()
    })

    it('does not repeat a fix that the checks of a trapped box offer', () => {
      const fixed = child('C', { position: 'fixed' })
      const trapped = scene([
        parent('A', { clip: true, options: ['transform'], children: [fixed] }),
      ])
      const places = geometry({ A: [0, 0, 200, 200], C: [150, 50, 250, 150] })
      const { title, trappedFixes, cutOff } = explain(trapped, places, 'C')
      expect(title.key).toBe('explain.trapped')
      expect(trappedFixes.map(({ type }) => type)).toContain('moveToStage')
      expect(cutOff!.fixes.map(({ label }) => label.key)).toEqual([
        'fix.removeOptions',
      ])
    })
  })

  describe('Top layer', () => {
    const open = changeBox(startingScene(), 'Modal', { topLayer: 'dialog' })

    it('has no checks, and says where the box is', () => {
      const { title, anchor, checks, trappedFixes } = explainIn(open, 'Modal')
      expect(title.key).toBe('explain.notCovered')
      expect(anchor.map(({ key }) => key)).toEqual([
        'topLayer.childAnchor',
        'positioned.fixed',
      ])
      expect([checks, trappedFixes]).toEqual([[], []])
    })

    it('is compared without a level, and no fix gets in front of it', () => {
      const [first] = explainIn(open, 'Header').entries
      expect(summaryOf(first!)).toEqual({
        isCovered: true,
        names: ['Modal'],
        compared: [
          ['Modal', null, 'topLayer'],
          ['Header', null, 10],
        ],
      })
      expect(first!.reason.map(({ key }) => key)).toEqual(['topLayer.overPage'])
      expect(first!.fixes).toEqual([])
    })
  })

  it('has a text for a box that overlaps nothing', () => {
    const alone = explainIn(scene([parent('A')]), 'A')
    expect(alone).toMatchObject({
      entries: [],
      nothingOverlaps: { key: 'explain.noOverlap', values: { name: 'A' } },
    })
    expect(explainIn(startingScene(), 'Card').nothingOverlaps).toBeNull()
  })

  it('gives the covered areas of the same boxes', () => {
    const { coveredAreas } = explainIn(startingScene(), 'Modal')
    expect(coveredAreas.map(({ id }) => id)).toEqual(['Header'])
  })
})
