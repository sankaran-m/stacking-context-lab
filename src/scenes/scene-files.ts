import { assertDefined } from '../engine/assert-defined.ts'
import type { Scene } from '../engine/scene.ts'
import { bannerBehindPhoto } from './banner-behind-photo.ts'
import { cutOffMenu } from './cut-off-menu.ts'
import { datePickerInRow } from './date-picker-in-row.ts'
import { drawerAndAlert } from './drawer-and-alert.ts'
import { fixedVideoPlayer } from './fixed-video-player.ts'
import { galleryArrow } from './gallery-arrow.ts'
import { hiddenRibbon } from './hidden-ribbon.ts'
import { modalAndMenu } from './modal-and-menu.ts'
import { photoAndCaption } from './photo-and-caption.ts'
import { portaledTooltip } from './portaled-tooltip.ts'
import { stickyToolbar } from './sticky-toolbar.ts'
import type { SceneFile } from './scene-file.ts'
import { zIndexTrap } from './z-index-trap.ts'

/** Every scene the lab can show, in the order of the menu. */
export const sceneFiles: SceneFile[] = [
  zIndexTrap,
  photoAndCaption,
  bannerBehindPhoto,
  stickyToolbar,
  galleryArrow,
  hiddenRibbon,
  datePickerInRow,
  fixedVideoPlayer,
  drawerAndAlert,
  cutOffMenu,
  modalAndMenu,
  portaledTooltip,
]

/** The file that a scene was opened from. */
export function fileOf(scene: Pick<Scene, 'file'>): SceneFile {
  const file = sceneFiles.find((file) => file.scene.file === scene.file)
  return assertDefined(file, `scene file ${scene.file}`)
}

/** The scene after this one in the menu, if there is one. */
export function nextFile(file: SceneFile): SceneFile | undefined {
  return sceneFiles[sceneFiles.indexOf(file) + 1]
}
