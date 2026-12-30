import type { Scene } from '../engine/scene.ts'
import type { MessageKey } from '../i18n/message.ts'

/** Everything the app needs to know about a scene. Adding a scene means adding one file. */
export interface SceneFile {
  /** Shown in the menu. Also the title of the page made by "Copy HTML". */
  title: MessageKey
  introduction: SceneText
  /** What to remember. It has to be true for every way to solve the scene. */
  solved: SceneText
  isSolved: (scene: Scene) => boolean
  scene: Scene
  /** The id of the box that is selected at first. */
  selected: string
  /** The part of the Stage that "Zoom to fit" shows, from the top left corner. */
  fit: { width: number; height: number }
}

export interface SceneText {
  /** The first sentence, which is always visible. */
  lead: MessageKey
  detail: MessageKey
}
