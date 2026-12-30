import { describe, expect, it } from 'vitest'
import {
  child,
  parent,
  scene,
  startingScene,
} from '../../tests/helpers/build-scene.ts'
import { listLayers } from './layers.ts'

describe('listLayers', () => {
  it('lists every box in DOM order', () => {
    expect(listLayers(startingScene(), []).map(({ name }) => name)).toEqual([
      'Header',
      'Card',
      'Modal',
      'Section 1',
      'Section 2',
    ])
  })

  it('leaves out the children of a folded box', () => {
    const layers = listLayers(startingScene(), ['Card'])
    expect(layers.map(({ name }) => name)).not.toContain('Modal')
    expect(layers[1]).toMatchObject({ hasChildren: true, isFolded: true })
  })

  it('says where a box is among its siblings', () => {
    const children = [child('C1'), child('C2'), child('C3')]
    const layers = listLayers(
      scene([parent('A'), parent('B', { children })]),
      [],
    )
    expect(layers.map(({ place, siblings }) => `${place}/${siblings}`)).toEqual(
      ['1/2', '2/2', '1/3', '2/3', '3/3'],
    )
  })

  it('marks a fixed child of a stacking context as trapped', () => {
    const modal = child('Modal', { position: 'fixed' })
    const of = (zIndex: number | null) =>
      listLayers(
        scene([
          parent('Card', { position: 'relative', zIndex, children: [modal] }),
        ]),
        [],
      )[1]
    expect(of(1)).toMatchObject({
      isTrapped: true,
      createsContext: true,
      parent: { name: 'Card', createsContext: true },
    })
    expect(of(null)).toMatchObject({
      isTrapped: false,
      createsContext: true,
      parent: { name: 'Card', createsContext: false },
    })
  })

  it('knows which boxes are in the top layer, and keeps them in their parent', () => {
    const modal = child('Modal', { position: 'fixed', topLayer: 'dialog' })
    const layers = listLayers(
      scene([parent('Card', { children: [modal] })]),
      [],
    )
    expect(
      layers.map(({ name, isInTopLayer }) => [name, isInTopLayer]),
    ).toEqual([
      ['Card', false],
      ['Modal', true],
    ])
    expect(layers[1]).toMatchObject({
      isTrapped: false,
      parent: { name: 'Card' },
    })
  })
})
