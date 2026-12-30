import { describe, expect, it } from 'vitest'
import { findBox, type Scene } from '../engine/scene.ts'
import { fileOf, nextFile, sceneFiles } from './scene-files.ts'

const named = sceneFiles.map((file) => [file.scene.file, file] as const)

const idsIn = ({ boxes }: Scene) =>
  boxes.flatMap(({ id, children }) => [id, ...children.map(({ id }) => id)])

describe('sceneFiles', () => {
  it('lists the scenes in the order of the menu', () => {
    expect(named.map(([name]) => name)).toEqual([
      'z-index-trap',
      'photo-and-caption',
      'banner-behind-photo',
      'sticky-toolbar',
      'gallery-arrow',
      'hidden-ribbon',
      'date-picker-in-row',
      'fixed-video-player',
      'drawer-and-alert',
      'cut-off-menu',
      'modal-and-menu',
      'portaled-tooltip',
    ])
  })

  it('has no id twice, so no box turns into one of another scene', () => {
    const ids = sceneFiles.flatMap(({ scene }) => idsIn(scene))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(named)('starts with an unsolved scene: %s', (_, file) => {
    expect(file.isSolved(file.scene)).toBe(false)
  })

  it.each(named)('selects a box that exists: %s', (_, file) => {
    expect(findBox(file.scene, file.selected)).toBeDefined()
  })

  it.each(named)('needs the boxes of the scene: %s', (_, file) => {
    expect(file.isSolved({ ...file.scene, boxes: [] })).toBe(false)
  })
})

describe('fileOf', () => {
  it.each(named)('finds the file of a scene: %s', (name, file) => {
    expect(fileOf({ file: name })).toBe(file)
  })

  it('fails for a scene that does not exist', () => {
    expect(() => fileOf({ file: 'gone' })).toThrow('scene file gone')
  })
})

describe('nextFile', () => {
  it('returns the scene below in the menu, and nothing after the last', () => {
    expect(sceneFiles.map(nextFile)).toEqual([
      ...sceneFiles.slice(1),
      undefined,
    ])
  })
})
