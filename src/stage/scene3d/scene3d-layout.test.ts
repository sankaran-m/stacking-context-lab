import { describe, expect, it } from 'vitest'
import { child, parent, scene } from '../../../tests/helpers/build-scene.ts'
import { paintOrder, stackBoxes } from '../../engine/paint-order.ts'
import { zIndexTrap } from '../../scenes/z-index-trap.ts'
import {
  sceneBounds,
  sceneScale,
  sheetGap,
  sheetLevel,
} from './scene3d-layout.ts'

describe('scene3d-layout', () => {
  it('keeps sheet spacing between 34px and 64px', () => {
    expect(sheetGap(3)).toBe(64)
    expect(sheetGap(10)).toBe(42)
    expect(sheetGap(20)).toBe(34)
  })

  it('pads the union of box rectangles and falls back for an empty scene', () => {
    expect(
      sceneBounds(
        {
          a: { left: 40, top: 20, right: 240, bottom: 120 },
          b: { left: 100, top: 80, right: 340, bottom: 420 },
        },
        ['a', 'b'],
      ),
    ).toEqual({ left: 8, top: -12, right: 372, bottom: 452 })
    expect(sceneBounds({}, [])).toEqual({
      left: 0,
      top: 0,
      right: 680,
      bottom: 480,
    })
  })

  it('caps the scale at 1.1', () => {
    const bounds = { left: 0, top: 0, right: 200, bottom: 200 }
    expect(sceneScale(bounds, 64, { width: 1600, height: 1200 })).toBe(1.1)
  })

  it('describes each sheet in the starting scene from back to front', () => {
    const ordered = paintOrder(stackBoxes(zIndexTrap.scene))
    expect(ordered.map((entry) => entry.box.name)).toEqual([
      'Section 1',
      'Section 2',
      'Card',
      'Modal',
      'Header',
    ])
    expect(ordered.map(sheetLevel)).toEqual([
      { key: 'view3d.normalFlow' },
      { key: 'view3d.normalFlow' },
      { key: 'view3d.level', values: { level: 1 } },
      {
        key: 'view3d.trapped',
        values: { value: 9999, parent: 'Card' },
      },
      { key: 'view3d.level', values: { level: 10 } },
    ])
  })

  it('labels a box in the top layer as "top layer"', () => {
    const stacked = stackBoxes(
      scene([
        parent('Card', {
          children: [child('Modal', { position: 'fixed', topLayer: 'dialog' })],
        }),
      ]),
    )
    const modal = stacked.find((entry) => entry.box.name === 'Modal')!
    expect(sheetLevel(modal)).toEqual({ key: 'topLayer.name' })
  })
})
