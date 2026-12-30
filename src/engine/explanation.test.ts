import { describe, expect, it } from 'vitest'
import { geometry, overlapping } from '../../tests/helpers/build-geometry.ts'
import {
  child,
  parent,
  scene,
  startingScene,
} from '../../tests/helpers/build-scene.ts'
import { explain, type ComparedBox, type Entry } from './explanation.ts'
import type { Scene } from './scene.ts'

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
