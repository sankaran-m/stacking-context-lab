import { expect, it } from 'vitest'
import { sceneCases } from '../../tests/helpers/expected-results.ts'
import { toScene } from '../../tests/helpers/scene-from-case.ts'
import { findBox, type Scene } from '../engine/scene.ts'
import { zIndexTrap } from './z-index-trap.ts'

/** The expected scenes use names as ids. */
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

it('is the first expected scene, with Modal selected', () => {
  expect(withNamesAsIds(zIndexTrap.scene)).toEqual(
    toScene(sceneCases[0]!.scene),
  )
  expect(findBox(zIndexTrap.scene, zIndexTrap.selected!)?.box.name).toBe(
    'Modal',
  )
})
