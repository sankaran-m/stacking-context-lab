import { describe, expect, it } from 'vitest'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import { describeZIndex } from './describe-z-index.ts'
import { stackBoxes } from './paint-order.ts'
import type { ChildBox, Scene } from './scene.ts'

type Values = Pick<ChildBox, 'position' | 'zIndex'>

function noteOn(input: Scene, name: string) {
  const stacked = stackBoxes(input).find(({ box }) => box.name === name)!
  return describeZIndex(stacked)
}

const onStage = (values: Values, display: 'block' | 'flex' = 'block') =>
  noteOn(scene([parent('A', values)], display), 'A')

const insideP = (
  values: Values,
  zIndex: number | null,
  display: 'block' | 'flex' = 'block',
) => {
  const children = [child('C', values)]
  const P = parent('P', { position: 'relative', zIndex, display, children })
  return noteOn(scene([P]), 'C')
}

describe('describeZIndex', () => {
  describe('Box on the Stage', () => {
    it.each([
      ['absolute', 1, 'note.level', { level: 1 }],
      ['fixed', -1, 'note.level', { level: -1 }],
      ['relative', null, 'note.auto', {}],
      ['absolute', null, 'note.auto', {}],
      ['sticky', null, 'note.autoAlwaysContext', { position: 'sticky' }],
      ['fixed', null, 'note.autoAlwaysContext', { position: 'fixed' }],
    ] as const)(
      'gives the level of %s with %s',
      (position, zIndex, key, values) => {
        const { message } = onStage({ position, zIndex })
        expect(message).toEqual({ key, values })
      },
    )

    it('says that a number works on a flex item', () => {
      const { message } = onStage({ position: 'static', zIndex: 5 }, 'flex')
      expect(message).toEqual({ key: 'note.flexItem', values: { level: 5 } })
    })

    it('says that auto keeps a flex item in the usual order', () => {
      const { message } = onStage({ position: 'static', zIndex: null }, 'flex')
      expect(message).toEqual({ key: 'note.autoFlexItem' })
    })
  })

  describe('Child of a stacking context', () => {
    it.each([
      ['relative', 'note.autoInside', { parent: 'P' }],
      [
        'fixed',
        'note.autoAlwaysContextInside',
        { position: 'fixed', parent: 'P' },
      ],
    ] as const)(
      'gives the level of %s with auto inside the parent',
      (position, key, values) => {
        const { message } = insideP({ position, zIndex: null }, 1)
        expect(message).toEqual({ key, values })
      },
    )

    it.each([
      ['absolute', 'block'],
      ['static', 'flex'],
    ] as const)(
      'says that the parent holds the number of %s in a %s container',
      (position, display) => {
        const { message } = insideP({ position, zIndex: 5 }, 1, display)
        expect(message).toEqual({
          key: 'note.heldByParent',
          values: { parent: 'P', value: 5 },
        })
      },
    )
  })

  describe('Child of any other box', () => {
    it.each([
      ['absolute', 5, 'note.level', { level: 5 }],
      ['relative', null, 'note.auto', {}],
    ] as const)(
      'gives the level of %s with %s on the Stage',
      (position, zIndex, key, values) => {
        const { message } = insideP({ position, zIndex }, null)
        expect(message).toEqual({ key, values })
      },
    )
  })

  describe('Static box in a block container', () => {
    it('warns that a number has no effect', () => {
      expect(onStage({ position: 'static', zIndex: 5 })).toEqual({
        message: { key: 'note.noEffect', values: {} },
        isWarning: true,
      })
    })

    it('names the parent of a child', () => {
      expect(insideP({ position: 'static', zIndex: 5 }, null)).toEqual({
        message: { key: 'note.noEffectInside', values: { parent: 'P' } },
        isWarning: true,
      })
    })

    it('gives no warning for auto', () => {
      expect(onStage({ position: 'static', zIndex: null })).toEqual({
        message: { key: 'note.noEffectAuto' },
        isWarning: false,
      })
    })
  })

  it.each([
    [5, true],
    [null, false],
  ])('says that %s has no effect in the top layer', (zIndex, isWarning) => {
    const open = { position: 'fixed', topLayer: 'dialog' } as const
    expect(noteOn(scene([parent('A', { ...open, zIndex })]), 'A')).toEqual({
      message: { key: 'topLayer.levelNote' },
      isWarning,
    })
  })
})
