import { describe, expect, it } from 'vitest'
import { sceneCases } from '../../tests/helpers/expected-results.ts'
import { toScene } from '../../tests/helpers/scene-from-case.ts'
import { findBox, type Scene } from '../engine/scene.ts'
import { zIndexTrap } from './z-index-trap.ts'

/** The recorded scenes use names as ids. */
function withNamesAsIds(scene: Scene): Scene {
  return {
    ...scene,
    boxes: scene.boxes.map((box) => ({
      ...box,
      id: box.name,
      children: box.children.map((child) => ({ ...child, id: child.name })),
    })),
  }
}

describe('zIndexTrap', () => {
  it('matches the first recorded scene', () => {
    expect(withNamesAsIds(zIndexTrap.scene)).toEqual(
      toScene(sceneCases[0]!.scene),
    )
  })

  it('starts with Modal selected', () => {
    const selected = findBox(zIndexTrap.scene, zIndexTrap.selected!)
    expect(selected?.box.name).toBe('Modal')
  })
})
