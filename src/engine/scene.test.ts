import { describe, expect, it } from 'vitest'
import { startingScene } from './__tests__/build-scene.ts'
import { findBox } from './scene.ts'

describe('findBox', () => {
  const scene = startingScene()

  it('finds a box on the Stage', () => {
    const found = findBox(scene, 'Card')
    expect(found?.box.name).toBe('Card')
    expect(found?.parent).toBeNull()
  })

  it('finds a child with its parent', () => {
    const found = findBox(scene, 'Modal')
    expect(found?.box.name).toBe('Modal')
    expect(found?.parent?.name).toBe('Card')
  })

  it('returns undefined for an unknown id', () => {
    expect(findBox(scene, 'missing')).toBeUndefined()
  })
})
