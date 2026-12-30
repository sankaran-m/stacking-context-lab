import { describe, expect, it } from 'vitest'
import { startingScene } from '../../tests/helpers/build-scene.ts'
import { createId, findBox } from './scene.ts'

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

describe('createId', () => {
  it('gives a new id every time', () => {
    const ids = Array.from({ length: 1000 }, createId)
    expect(new Set(ids).size).toBe(1000)
  })
})
