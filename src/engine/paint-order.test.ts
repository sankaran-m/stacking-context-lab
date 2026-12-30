import { describe, expect, it } from 'vitest'
import {
  child,
  parent,
  scene,
  startingScene,
} from '../../tests/helpers/build-scene.ts'
import {
  comparePaint,
  findComparison,
  normalFlow,
  paintOrder,
  stackBoxes,
  topLevel,
} from './paint-order.ts'
import { changeBox, maxZIndex, type Scene } from './scene.ts'
import { runCases, sceneCases } from '../../tests/helpers/expected-results.ts'
import { toScene } from '../../tests/helpers/scene-from-case.ts'

const withDialog = changeBox(startingScene(), 'Modal', { topLayer: 'dialog' })

function stack(input: Scene) {
  const boxes = stackBoxes(input)
  const get = (name: string) => {
    const found = boxes.find(({ box }) => box.name === name)
    if (!found) throw new Error(`No box named ${name}`)
    return found
  }
  return {
    get,
    order: paintOrder(boxes).map(({ box }) => box.name),
    isInFront: (a: string, b: string) => comparePaint(get(a), get(b)) > 0,
  }
}

const plain = { zIndex: null, position: 'relative' } as const

describe('stackBoxes', () => {
  describe('Effect of z-index', () => {
    const section = parent('Section 1', { position: 'static', zIndex: 5 })

    it('ignores the z-index of a static box in a block container, but keeps it', () => {
      const box = stack(scene([section])).get('Section 1')
      expect(box.zIndexApplies).toBe(false)
      expect(box.createsContext).toBe(false)
      expect(box.level).toBe(normalFlow)
      expect(box.box.zIndex).toBe(5)
    })

    it('applies to a static flex item', () => {
      const box = stack(scene([section], 'flex')).get('Section 1')
      expect(box.level).toBe(5)
      expect(box.reasons).toEqual(['z-index: 5'])
    })

    it("follows a child's own container, not the Stage", () => {
      const inner = child('C', { position: 'static', zIndex: 5 })
      const inBlock = scene([parent('A', { children: [inner] })], 'flex')
      const inFlex = scene([
        parent('A', { display: 'flex', children: [inner] }),
      ])
      expect(stack(inBlock).get('C').zIndexApplies).toBe(false)
      expect(stack(inFlex).get('C').zIndexApplies).toBe(true)
    })
  })

  describe('Stacking contexts', () => {
    it.each(['fixed', 'sticky'] as const)(
      'starts at a %s box, even with auto',
      (position) => {
        const box = stack(scene([parent('A', { position, zIndex: null })])).get(
          'A',
        )
        expect(box.level).toBe(0)
        expect(box.reasons).toEqual([`position: ${position}`])
      },
    )

    it('gives only the position as the reason for a fixed box with a z-index', () => {
      const header = stack(startingScene()).get('Header')
      expect(header.level).toBe(10)
      expect(header.reasons).toEqual(['position: fixed'])
    })

    it('needs more than a relative position with auto', () => {
      const box = stack(scene([parent('A', plain)])).get('A')
      expect(box.createsContext).toBe(false)
      expect(box.level).toBe(0)
    })

    it('starts at a box with z-index: 0', () => {
      const box = stack(scene([parent('A', { zIndex: 0 })])).get('A')
      expect(box.reasons).toEqual(['z-index: 0'])
    })

    it('gives every reason', () => {
      const card = parent('Card', {
        position: 'relative',
        options: ['transform'],
      })
      expect(stack(scene([card])).get('Card').reasons).toEqual([
        'z-index: 1',
        'transform: translateZ(0)',
      ])
    })
  })
})

describe('paintOrder', () => {
  it('puts the later box in front on the same level', () => {
    expect(stack(scene([parent('A'), parent('B')])).order).toEqual(['A', 'B'])
  })

  it('puts a positioned box with auto in front of later normal flow', () => {
    const flow = parent('B', { position: 'static', zIndex: null })
    expect(stack(scene([parent('A', plain), flow])).order).toEqual(['B', 'A'])
  })

  it('orders negative levels, normal flow, level 0 and positive levels', () => {
    const boxes = [
      parent('positive'),
      parent('zero', plain),
      parent('flow', { position: 'static', zIndex: null }),
      parent('negative', { zIndex: -1 }),
    ]
    expect(stack(scene(boxes)).order).toEqual([
      'negative',
      'flow',
      'zero',
      'positive',
    ])
  })

  describe('Parent and child order', () => {
    const behind = child('C', { zIndex: -1 })

    it('paints a negative child behind a parent that is not a stacking context', () => {
      const boxes = [parent('A', { ...plain, children: [behind] })]
      expect(stack(scene(boxes)).order).toEqual(['C', 'A'])
    })

    it('paints a negative child in front of a parent with isolation', () => {
      const isolated = parent('A', {
        ...plain,
        options: ['isolation'],
        children: [behind],
      })
      expect(stack(scene([isolated])).order).toEqual(['A', 'C'])
    })
  })
})

describe('findComparison', () => {
  it('traps Modal behind Header', () => {
    const { get, order, isInFront } = stack(startingScene())
    expect(isInFront('Header', 'Modal')).toBe(true)
    expect(findComparison(get('Modal'), get('Header')).a).toBe(get('Card'))
    expect(order).toEqual(['Section 1', 'Section 2', 'Card', 'Modal', 'Header'])
  })

  it('compares Modal directly when Card is not a stacking context', () => {
    const start = startingScene()
    const boxes = start.boxes.map((box) =>
      box.name === 'Card' ? { ...box, zIndex: null } : box,
    )
    const { get, isInFront } = stack({ ...start, boxes })
    expect(isInFront('Modal', 'Header')).toBe(true)
    expect(findComparison(get('Modal'), get('Header')).a).toBe(get('Modal'))
  })

  it('paints a static child as part of its positioned parent', () => {
    const inner = child('C', { position: 'static', zIndex: null })
    const { get } = stack(
      scene([parent('A', { ...plain, children: [inner] }), parent('B')]),
    )
    expect(findComparison(get('C'), get('B')).a).toBe(get('A'))
  })

  it('names the context two siblings are compared in', () => {
    const { get } = stack(
      scene([parent('A', { children: [child('C'), child('D')] })]),
    )
    expect(findComparison(get('C'), get('D')).context).toBe(get('A'))
  })
})

describe('Recorded scenes', () => {
  it('matches the recorded paint order', () => {
    const found = runCases(
      sceneCases,
      (c) => c.paintOrder,
      (c) =>
        paintOrder(stackBoxes(toScene(c.scene))).map(({ box }) => box.name),
    )
    expect(found).toEqual([])
  })

  describe('Top layer', () => {
    const fixed = { position: 'fixed' } as const

    it('is in front of the largest z-index, also from inside a parent', () => {
      const { order } = stack(
        scene([
          parent('A', {
            zIndex: -1,
            options: ['isolation'],
            children: [child('C', { ...fixed, topLayer: 'popover' })],
          }),
          parent('B', { ...fixed, zIndex: maxZIndex }),
        ]),
      )
      expect(order).toEqual(['A', 'B', 'C'])
    })

    it('leaves the parent of the box where it was', () => {
      const { isInFront } = stack(withDialog)
      expect(isInFront('Modal', 'Header')).toBe(true)
      expect(isInFront('Header', 'Card')).toBe(true)
    })

    it('puts the later of two boxes in front, whatever their z-index', () => {
      const { isInFront } = stack(
        scene([
          parent('A', {
            children: [
              child('Modal', { ...fixed, zIndex: 9999, topLayer: 'dialog' }),
              child('Menu', { ...fixed, zIndex: null, topLayer: 'popover' }),
            ],
          }),
        ]),
      )
      expect(isInFront('Menu', 'Modal')).toBe(true)
    })

    it('takes the children of the box along', () => {
      const { get, order } = stack(
        scene([
          parent('A', {
            ...fixed,
            topLayer: 'popover',
            children: [child('C', { zIndex: 5 })],
          }),
          parent('B', { zIndex: 99 }),
        ]),
      )
      expect(order).toEqual(['B', 'A', 'C'])
      expect(get('C').path.map(({ box }) => box.name)).toEqual(['A', 'C'])
    })

    it('is the reason for a stacking context, and makes z-index ineffective', () => {
      const box = { ...fixed, zIndex: 10, options: ['opacity' as const] }
      const { get } = stack(
        scene([parent('A', { ...box, topLayer: 'popover' })], 'flex'),
      )
      expect(get('A')).toMatchObject({
        zIndexApplies: false,
        createsContext: true,
        reasons: ['popover', 'opacity: 0.95'],
        level: topLevel,
      })
    })
  })

  it('matches the recorded stacking contexts, reasons and levels', () => {
    const found = runCases(
      sceneCases,
      (c) =>
        c.boxes.map(({ box, createsContext, because, level }) => ({
          box,
          createsContext,
          because,
          level,
        })),
      (c) =>
        stackBoxes(toScene(c.scene)).map((stacked) => ({
          box: stacked.box.name,
          createsContext: stacked.createsContext,
          because: stacked.reasons,
          level: stacked.level === normalFlow ? 'flow' : stacked.level,
        })),
    )
    expect(found).toEqual([])
  })
})
