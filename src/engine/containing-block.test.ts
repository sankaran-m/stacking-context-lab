import { describe, expect, it } from 'vitest'
import { child, parent } from '../../tests/helpers/build-scene.ts'
import { findAnchor, isContained, isPinned } from './containing-block.ts'
import { options, positions, type Option } from './scene.ts'

const fixed = child('C', { position: 'fixed' })
const absolute = child('C', { position: 'absolute' })
const plain = parent('A', { position: 'static' })
const withOption = (option: Option) =>
  parent('A', { position: 'static', options: [option] })

describe('findAnchor', () => {
  it.each(['static', 'relative', 'sticky'] as const)(
    'measures %s boxes from normal flow',
    (position) => {
      expect(findAnchor(parent('A', { position }), null)).toBe('flow')
      expect(findAnchor(child('C', { position }), plain)).toBe('flow')
    },
  )

  it('measures boxes on the Stage from the canvas or the frame', () => {
    const at = (position: 'absolute' | 'fixed') =>
      findAnchor(parent('A', { position }), null)
    expect(at('absolute')).toBe('canvas')
    expect(at('fixed')).toBe('frame')
  })

  it.each(positions)('handles children of a %s parent', (position) => {
    const box = parent('A', { position })
    expect(findAnchor(fixed, box)).toBe('frame')
    expect(findAnchor(absolute, box)).toBe(
      position === 'static' ? 'canvas' : 'parent',
    )
  })

  it.each(options)('handles children of a static parent with %s', (option) => {
    const anchors = option === 'transform' || option === 'filter'
    const box = withOption(option)
    expect(findAnchor(fixed, box)).toBe(anchors ? 'parent' : 'frame')
    expect(findAnchor(absolute, box)).toBe(anchors ? 'parent' : 'canvas')
  })
})

describe('Box in the top layer', () => {
  const open = child('C', { position: 'fixed', topLayer: 'popover' })

  it.each(options)(
    'is positioned from the frame, also in a parent with %s',
    (option) => {
      const box = parent('A', { options: [option], children: [open] })
      expect(findAnchor(open, box)).toBe('frame')
      expect(isContained(open, box)).toBe(false)
      expect(isPinned(open, box)).toBe(true)
    },
  )
})

describe('isPinned', () => {
  const header = parent('A', { position: 'fixed' })

  it('returns true for a fixed box', () => {
    expect(isPinned(header, null)).toBe(true)
  })

  it.each(positions)(
    'returns true for a %s child of a fixed box',
    (position) => {
      expect(isPinned(child('C', { position }), header)).toBe(true)
    },
  )

  it('returns true for a fixed child of a plain parent', () => {
    expect(isPinned(fixed, plain)).toBe(true)
  })

  it('returns false for a fixed child that its parent anchors', () => {
    expect(isPinned(fixed, withOption('transform'))).toBe(false)
  })

  it('returns false for boxes that scroll with the page', () => {
    expect(isPinned(plain, null)).toBe(false)
    expect(isPinned(absolute, plain)).toBe(false)
    expect(isPinned(parent('A', { position: 'sticky' }), null)).toBe(false)
  })
})
