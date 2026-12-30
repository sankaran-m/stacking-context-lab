import { describe, expect, it } from 'vitest'
import { geometry, overlapping } from '../../tests/helpers/build-geometry.ts'
import {
  child,
  parent,
  scene,
  startingScene,
} from '../../tests/helpers/build-scene.ts'
import { createRandom, randomScene } from '../../tests/helpers/random-scene.ts'
import { findClippingParent } from './clipping.ts'
import { isTrapped } from './describe-box.ts'
import { explain } from './explanation.ts'
import { applyFix, findCutOffFixes, type Fix } from './fixes.ts'
import { comparePaint, stackBoxes } from './paint-order.ts'
import { findBox, maxZIndex, type Scene } from './scene.ts'

const plain = { position: 'relative', zIndex: null } as const

/** The fixes of a trapped box, and those of each entry, in a scene where all boxes overlap. */
function fixesIn(input: Scene, name: string) {
  const { trappedFixes, entries } = explain(input, overlapping(input), name)
  return { trapped: trappedFixes, entries: entries.map(({ fixes }) => fixes) }
}

const labelsOf = (fixes: Fix[] = []) =>
  fixes.map(({ label: { key, values } }) => [key, values?.name, values?.level])

describe('findFixes', () => {
  it('offers three fixes for a held box, in order', () => {
    const input = scene([
      parent('A', { children: [child('C', { zIndex: 5 })] }),
      parent('B', { zIndex: 2 }),
    ])
    expect(labelsOf(fixesIn(input, 'C').entries[0])).toEqual([
      ['fix.setAuto', 'A', undefined],
      ['fix.moveToStage', 'C', undefined],
      ['fix.setLevel', 'A', 3],
    ])
  })

  it('leaves out a fix that would not bring the box to the front', () => {
    const input = scene([
      parent('A', { children: [child('C', { zIndex: 5 })] }),
      parent('B', { zIndex: 10 }),
    ])
    expect(labelsOf(fixesIn(input, 'C').entries[0])).toEqual([
      ['fix.setLevel', 'A', 11],
    ])
  })

  it('isolates a parent even if another child still covers the box', () => {
    const children = [
      child('C', { zIndex: -1 }),
      child('D', { position: 'static' }),
    ]
    const input = scene([parent('A', { ...plain, children })])
    // With A isolated, C is between A and D. A negative level is meant for that.
    expect(fixesIn(input, 'C').entries.map(labelsOf)).toEqual([
      [
        ['fix.isolate', 'A', undefined],
        ['fix.setLevel', 'C', 1],
      ],
    ])
  })

  it('isolates a parent whose child is behind it', () => {
    const children = [child('C', { zIndex: -1 })]
    const input = scene([parent('A', { ...plain, children })])
    const [fix] = fixesIn(input, 'C').entries[0]!
    expect(fix).toEqual({
      type: 'change',
      id: 'A',
      change: { options: parent('A', { options: ['isolation'] }).options },
      label: { key: 'fix.isolate', values: { name: 'A' } },
    })
  })

  it('takes a box behind normal flow to level 0', () => {
    const input = scene([
      parent('A', { zIndex: -1 }),
      parent('B', { position: 'static' }),
    ])
    expect(labelsOf(fixesIn(input, 'A').entries[0])).toEqual([
      ['fix.setLevel', 'A', 0],
    ])
  })

  it('makes a static box relative without offsets, so it stays in place', () => {
    const input = scene([
      parent('A', { position: 'static', x: 50, y: 60 }),
      parent('B', plain),
    ])
    const [fix] = fixesIn(input, 'A').entries[0]!
    expect(fix).toMatchObject({
      change: { position: 'relative', x: 0, y: 0, zIndex: 1 },
      label: { key: 'fix.setRelativeAndLevel' },
    })
  })

  it('offers no level above the highest that browsers know', () => {
    const input = scene([parent('A'), parent('B', { zIndex: maxZIndex })])
    expect(fixesIn(input, 'A').entries).toEqual([[]])
  })
})

describe('findTrappedFixes', () => {
  it('offers nothing for a box that is not trapped', () => {
    expect(fixesIn(startingScene(), 'Header').trapped).toEqual([])
  })

  it('offers only to move out of a parent that is always a stacking context', () => {
    const children = [child('C', { position: 'fixed' })]
    const input = scene([
      parent('A', { position: 'sticky', options: ['opacity'], children }),
    ])
    expect(labelsOf(fixesIn(input, 'C').trapped)).toEqual([
      ['fix.moveToStage', 'C', undefined],
    ])
  })

  it.each([
    [1, 'fix.removeOptionsAndSetAuto', { zIndex: null }],
    [null, 'fix.removeOptions', {}],
  ])('removes options from a parent with z-index %s', (zIndex, key, change) => {
    const children = [child('C', { position: 'fixed' })]
    const input = scene([
      parent('A', {
        position: 'relative',
        zIndex,
        options: ['opacity', 'filter'],
        children,
      }),
    ])
    const [fix] = fixesIn(input, 'C').trapped
    expect(fix).toEqual({
      type: 'change',
      id: 'A',
      change: { ...change, options: parent('A').options },
      label: { key, values: { name: 'A' }, list: ['opacity', 'filter'] },
    })
  })
})

describe('findCutOffFixes', () => {
  const find = (values: Parameters<typeof parent>[1]) => {
    const input = scene([
      parent('A', { clip: true, children: [child('C')], ...values }),
    ])
    const found = findBox(input, 'C')!
    return labelsOf(findCutOffFixes(input, found, found.parent!))
  }

  it('offers to change the parent, to leave it, or to ignore it', () => {
    expect(find({})).toEqual([
      ['fix.removeOptions', 'A', undefined],
      ['fix.moveToStage', 'C', undefined],
      ['clip.setFixed', 'C', undefined],
    ])
  })

  it('leaves out fixed when the parent would still cut off the box', () => {
    expect(find({ options: ['transform'] })).toEqual([
      ['fix.removeOptions', 'A', undefined],
      ['fix.moveToStage', 'C', undefined],
    ])
  })
})

describe('applyFix', () => {
  it('changes only the box that the fix names', () => {
    const input = startingScene()
    const label = { key: 'fix.setLevel' } as const
    const fixed = applyFix(input, {
      type: 'change',
      id: 'Card',
      change: { zIndex: 11 },
      label,
    })
    expect(findBox(fixed, 'Card')!.box).toEqual({
      ...findBox(input, 'Card')!.box,
      zIndex: 11,
    })
    expect(fixed.boxes.filter(({ id }) => id !== 'Card')).toEqual(
      input.boxes.filter(({ id }) => id !== 'Card'),
    )
  })

  it('moves a box to the end of the Stage', () => {
    const fixed = applyFix(startingScene(), {
      type: 'moveToStage',
      id: 'Modal',
      label: { key: 'fix.moveToStage' },
    })
    expect(fixed.boxes.map(({ name }) => name)).toEqual([
      'Header',
      'Card',
      'Section 1',
      'Section 2',
      'Modal',
    ])
    expect(findBox(fixed, 'Card')!.box).toMatchObject({ children: [] })
    expect(fixed.boxes.at(-1)).toMatchObject({
      position: 'fixed',
      zIndex: 9999,
      children: [],
    })
  })
})

describe('Fixes in random scenes', () => {
  /** Every box of a few hundred scenes, with made-up places that often overlap. */
  function* everyCase() {
    const random = createRandom(7)
    for (let round = 0; round < 400; round++) {
      const input = randomScene(random)
      const boxes = stackBoxes(input)
      const start = () => Math.floor(random() * 300)
      const size = () => 60 + Math.floor(random() * 200)
      const places = geometry(
        Object.fromEntries(
          boxes.map(({ box }) => {
            const [left, top] = [start(), start()]
            return [box.id, [left, top, left + size(), top + size()]]
          }),
        ),
      )
      for (const { box } of boxes) {
        yield { input, id: box.id, explanation: explain(input, places, box.id) }
      }
    }
  }

  /** Stacks the scene with the fix. Names are unique in random scenes, and serve as ids. */
  function stackFixed(input: Scene, fix: Fix) {
    const boxes = stackBoxes(applyFix(input, fix))
    return (id: string) => boxes.find(({ box }) => box.id === id)!
  }

  it('puts the box in front of every box of the entry, or of the isolated one', () => {
    let count = 0
    const failed: string[] = []
    for (const { input, id, explanation } of everyCase()) {
      for (const { title, fixes } of explanation.entries) {
        for (const fix of fixes) {
          count++
          const find = stackFixed(input, fix)
          const rivals =
            fix.label.key === 'fix.isolate' ? [fix.id] : title.list!
          const isBehind = rivals.some(
            (other) => comparePaint(find(id), find(other)) < 0,
          )
          if (isBehind) failed.push(`${id}: ${fix.label.key} on ${fix.id}`)
        }
      }
    }
    expect(count).toBeGreaterThan(1000)
    expect(failed).toEqual([])
  })

  it('frees every trapped box', () => {
    let count = 0
    const failed: string[] = []
    for (const { input, id, explanation } of everyCase()) {
      for (const fix of explanation.trappedFixes) {
        count++
        if (isTrapped(stackFixed(input, fix)(id))) failed.push(fix.label.key)
      }
    }
    expect(count).toBeGreaterThan(100)
    expect(failed).toEqual([])
  })

  it('leaves nothing cut off', () => {
    let count = 0
    const failed: string[] = []
    for (const { input, id, explanation } of everyCase()) {
      const { cutOff, trappedFixes } = explanation
      for (const fix of cutOff?.fixes ?? []) {
        count++
        const found = findBox(applyFix(input, fix), id)!
        if (findClippingParent(found)) failed.push(`${id}: ${fix.label.key}`)
        expect(trappedFixes).not.toContainEqual(fix)
      }
    }
    expect(count).toBeGreaterThan(100)
    expect(failed).toEqual([])
  })

  it('offers at most three fixes for an entry, and none twice', () => {
    for (const { explanation } of everyCase()) {
      const { trappedFixes, entries } = explanation
      for (const { fixes } of entries) {
        const keys = [...trappedFixes, ...fixes].map(({ label }) => label.key)
        expect(fixes.length).toBeLessThanOrEqual(3)
        expect(new Set(keys).size).toBe(keys.length)
      }
    }
  })
})
