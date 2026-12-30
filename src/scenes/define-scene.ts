import { askAbout, type Questions } from '../engine/questions.ts'
import {
  options,
  plainParent,
  type ChildBox,
  type Display,
  type Option,
  type ParentBox,
} from '../engine/scene.ts'
import type { SceneFile } from './scene-file.ts'

type ChildInput = Pick<ChildBox, 'name' | 'color' | 'width' | 'height'> &
  Partial<Pick<ChildBox, 'position' | 'zIndex' | 'x' | 'y' | 'stickyTop'>>

type ParentInput = ChildInput & {
  options?: Option[]
  clip?: boolean
  children?: ChildInput[]
}

type SceneInput = Omit<SceneFile, 'scene' | 'isSolved'> & {
  /** Names the scene in saved data, so it can never change. */
  file: string
  /** How the Stage lays out the boxes. The default is `block`. */
  display?: Display
  boxes: ParentInput[]
  /** Boxes have the names they start with here, even if the user has renamed them. */
  isSolved: (questions: Questions) => boolean
}

/** Builds a scene from the values that differ from a plain static box. */
export function defineScene({
  file,
  display = 'block',
  boxes,
  selected,
  isSolved,
  ...texts
}: SceneInput): SceneFile {
  // Unique across all scenes. Otherwise a box would turn into one of the next scene.
  const toId = (name: string) =>
    `${file}.${name.toLowerCase().replaceAll(' ', '-')}`
  const toChild = (input: ChildInput): ChildBox => ({
    id: toId(input.name),
    position: 'static',
    zIndex: null,
    x: 0,
    y: 0,
    stickyTop: 0,
    topLayer: null,
    ...input,
  })
  const toParent = ({
    options: used = [],
    children = [],
    ...input
  }: ParentInput): ParentBox => ({
    ...plainParent,
    ...toChild(input),
    options: {
      isolation: false,
      opacity: false,
      transform: false,
      filter: false,
      ...Object.fromEntries(
        options.map((option) => [option, used.includes(option)]),
      ),
    },
    children: children.map(toChild),
  })
  return {
    ...texts,
    selected: toId(selected),
    isSolved: (scene) => isSolved(askAbout(scene, toId)),
    scene: { file, display, boxes: boxes.map(toParent) },
  }
}
