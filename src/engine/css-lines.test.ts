import { describe, expect, it } from 'vitest'
import { geometry } from '../../tests/helpers/build-geometry.ts'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import { cssLines, cssText } from './css-lines.ts'
import type { Scene } from './scene.ts'

const textOf = (
  input: Scene,
  place: [number, number, number, number] = [0, 0, 200, 200],
) => cssText(cssLines(input, geometry({ A: place }), 'A')).split('\n')

const section = { position: 'static', x: 0, y: 0 } as const

describe('cssLines', () => {
  it('marks what a static box ignores', () => {
    const input = scene([parent('A', { ...section, zIndex: 5 })])
    expect(textOf(input, [40, 354, 640, 594])).toEqual([
      'position: static;',
      'z-index: 5; /* ignored */',
      'left: 0px;  top: 0px; /* ignored */',
      'width: 600px;  height: 240px;',
    ])
  })

  it('keeps the z-index of a flex item', () => {
    const input = scene([parent('A', { ...section, zIndex: 5 })], 'flex')
    expect(textOf(input)).toContain('z-index: 5;')
  })

  it('writes the overflow after the size, and before the options', () => {
    const input = scene([parent('A', { clip: true, options: ['opacity'] })])
    expect(textOf(input).slice(-3)).toEqual([
      'width: 200px;  height: 200px;',
      'overflow: clip;',
      'opacity: 0.95;',
    ])
  })

  it('does not mark auto', () => {
    const input = scene([parent('A', { ...section, zIndex: null })])
    expect(textOf(input)).toContain('z-index: auto;')
  })

  it('writes the margins and the top of a sticky box, and its options last', () => {
    const input = scene([
      parent('A', {
        position: 'sticky',
        x: 0,
        y: 110,
        options: ['filter'],
      }),
    ])
    expect(textOf(input)).toEqual([
      'position: sticky;',
      'z-index: 1;',
      'top: 0px;',
      'margin: 110px 0px -110px 0px;',
      'width: 200px;  height: 200px;',
      'filter: contrast(1);',
    ])
  })

  it('gives the size the box is drawn at, in whole pixels', () => {
    const input = scene([parent('A', { width: 200, height: 200 })])
    expect(textOf(input, [0, 0, 250.4, 200.6])).toContain(
      'width: 250px;  height: 201px;',
    )
  })

  it('describes a child', () => {
    const input = scene([parent('P', { children: [child('A')] })])
    expect(textOf(input)).toContain('left: 16px;  top: 48px;')
  })

  describe('Box in the top layer', () => {
    const open = { position: 'fixed', topLayer: 'dialog' } as const

    it('resets what browsers do to such a box', () => {
      const input = scene([
        parent('P', { children: [child('A', { ...open, zIndex: 9999 })] }),
      ])
      expect(textOf(input)).toEqual([
        'position: fixed;',
        'z-index: 9999; /* ignored */',
        'left: 16px;  top: 48px;',
        'width: 200px;  height: 200px;',
        'margin: 0;',
        'overflow: visible;',
      ])
    })

    it('keeps the overflow of a box that cuts off its content', () => {
      const values = { ...open, clip: true, options: ['opacity' as const] }
      expect(textOf(scene([parent('A', values)])).slice(-3)).toEqual([
        'margin: 0;',
        'overflow: clip;',
        'opacity: 0.95;',
      ])
    })
  })
})
