import { describe, expect, it } from 'vitest'
import { child, parent, scene } from '../../tests/helpers/build-scene.ts'
import { sceneFiles } from '../scenes/scene-files.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { readSaved } from './saving.ts'
import { createState, type View } from './store.ts'

const view: View = {
  selected: 'C',
  panelsHidden: true,
  inspectorWidth: 336,
  tab: 'layers',
  folded: ['A'],
  explanation: 'css',
  introductionOpen: true,
  showContexts: true,
  zoom: 125,
  angle: { tilt: 48, turn: -62 },
  theme: 'dark',
}
const saved = {
  scene: scene(
    [
      parent('A', {
        zIndex: null,
        extraLeft: 12.5,
        clip: true,
        children: [child('C', { positionBefore: 'fixed' })],
      }),
      parent('B', {
        x: -40,
        zIndex: -2147483647,
        options: ['filter'],
        solid: true,
      }),
    ],
    'flex',
  ),
  view,
}
const read = (data: unknown) => readSaved(JSON.stringify(data))

/** Every value in the data, as a path to it. */
function listPaths(value: unknown, path: string[] = []): string[][] {
  if (typeof value !== 'object' || value === null) return [path]
  return [
    path,
    ...Object.entries(value).flatMap(([key, inner]) =>
      listPaths(inner, [...path, key]),
    ),
  ]
}

/** A copy of the saved data with one value replaced, or removed for undefined. */
function replace(path: string[], value: unknown) {
  if (path.length === 0) return value
  const copy = structuredClone(saved) as Record<string, unknown>
  let target = copy
  for (const key of path.slice(0, -1)) {
    target = target[key] as Record<string, unknown>
  }
  const last = path.at(-1)!
  if (value === undefined) delete target[last]
  else target[last] = value
  return copy
}

describe('readSaved', () => {
  it('returns exactly what was saved', () => {
    expect(read(saved)).toEqual(saved)
  })

  it.each(sceneFiles.map((file) => [file.scene.file, file] as const))(
    'accepts how a scene starts: %s',
    (_, file) => {
      const { scene, view } = createState(file)
      expect(read({ scene, view })).toEqual({ scene, view })
    },
  )

  it('accepts an empty Stage and no selection', () => {
    const empty = { scene: scene([]), view: { ...view, selected: null } }
    expect(read(empty)).toEqual(empty)
  })

  it.each([null, '', '{', JSON.stringify(saved).slice(0, -20), '[]', '7'])(
    'ignores text that is not saved data: %s',
    (text) => {
      expect(readSaved(text)).toBeNull()
    },
  )

  const paths = listPaths(saved)

  it('ignores the data when any value has the wrong type', () => {
    expect(paths.length).toBeGreaterThan(50)
    const accepted = paths.flatMap((path) =>
      [{ wrong: true }, ['wrong'], 1e9]
        .filter((wrong) => read(replace(path, wrong)) !== null)
        .map((wrong) => `${path.join('.')} = ${JSON.stringify(wrong)}`),
    )
    // Levels may be any number up to 2147483647. A view without any known setting is as good as
    // one that was never saved, and an unknown box in the list of folded ones changes nothing.
    expect(accepted).toEqual([
      'scene.boxes.0.zIndex = 1000000000',
      'scene.boxes.0.children.0.zIndex = 1000000000',
      'scene.boxes.1.zIndex = 1000000000',
      'view = {"wrong":true}',
      'view.folded = ["wrong"]',
    ])
  })

  it('ignores a scene with a missing value', () => {
    const inScene = paths.filter(
      ([group, ...rest]) =>
        group === 'scene' &&
        !['solid', 'positionBefore'].includes(rest.at(-1)!),
    )
    const accepted = inScene
      // Removing an item from a list leaves a gap, which JSON writes as null.
      .filter((path) => read(replace(path, undefined)) !== null)
      .map((path) => path.join('.'))
    expect(accepted).toEqual([])
  })

  it.each([
    ['an unknown panel', ['view', 'tab'], 'colors'],
    ['an unknown scene', ['scene', 'file'], 'z-index-maze'],
    ['an unknown position', ['scene', 'boxes', '0', 'position'], 'floating'],
    ['an unknown color', ['scene', 'boxes', '0', 'color'], 'red'],
    ['a level that is not whole', ['scene', 'boxes', '0', 'zIndex'], 1.5],
    ['an unknown top layer', ['scene', 'boxes', '0', 'topLayer'], 'window'],
    ['an absolute dialog', ['scene', 'boxes', '0', 'topLayer'], 'dialog'],
    ['a box with no width', ['scene', 'boxes', '0', 'width'], 0],
    ['a box with no name', ['scene', 'boxes', '0', 'name'], ''],
    ['two boxes with one id', ['scene', 'boxes', '1', 'id'], 'C'],
    ['a selected box that is not there', ['view', 'selected'], 'X'],
    ['a zoom below 50%', ['view', 'zoom'], 49],
    ['a zoom above 200%', ['view', 'zoom'], 201],
    ['a tilt below 0', ['view', 'angle', 'tilt'], -1],
    ['a tilt above 85', ['view', 'angle', 'tilt'], 86],
    ['a portaled top-level box', ['scene', 'boxes', '0', 'portal'], true],
  ])('ignores data with %s', (_, path, value) => {
    expect(read(replace(path, value))).toBeNull()
  })

  it.each([
    'panelsHidden',
    'inspectorWidth',
    'tab',
    'folded',
    'showContexts',
    'zoom',
    'angle',
  ] as const)('uses the default for %s when it was never saved', (setting) => {
    const defaults = createState(zIndexTrap).view
    expect(read(replace(['view', setting], undefined))).toEqual({
      ...saved,
      view: { ...view, [setting]: defaults[setting] },
    })
  })

  it('selects Modal by default', () => {
    const data = { scene: zIndexTrap.scene, view: {} }
    expect(read(data)?.view.selected).toBe('modal')
  })

  it('selects nothing by default when Modal is gone', () => {
    const data = { scene: saved.scene, view: {} }
    expect(read(data)?.view.selected).toBeNull()
  })
})
