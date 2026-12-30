import type { Scene } from '../engine/scene.ts'
import type { MessageKey } from '../i18n/message.ts'

/** Everything the app needs to know about a scene. Adding a scene means adding one file. */
export interface SceneFile {
  /** The title of the page made by "Copy HTML". */
  title: MessageKey
  introduction: { lead: MessageKey; detail: MessageKey }
  scene: Scene
  /** The id of the box that is selected at first. */
  selected: string | null
  /** The part of the Stage that "Zoom to fit" shows, from the top left corner. */
  fit: { width: number; height: number }
}
