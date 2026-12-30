import { fileOf } from '../scenes/scene-files.ts'
import type { SceneFile } from '../scenes/scene-file.ts'
import { showMessage } from '../ui/Messages/message-manager.ts'
import { commit } from './commands.ts'
import { isEqual } from './is-equal.ts'
import { offerUndo } from './offer-undo.ts'
import { changeView, store } from './store.ts'

/** Goes back to how the open scene was at the start. */
export function resetScene() {
  const { scene, history } = store.get()
  showStart(fileOf(scene))
  // Without a change there is no step to take back, and Undo would take back an earlier one.
  if (store.get().history === history)
    showMessage({ key: 'message.sceneReset' })
  else offerUndo({ key: 'message.sceneReset' })
}

/** Opens a scene as it is at the start. Changes to the scene before can only be undone. */
export function openScene(file: SceneFile) {
  const { scene } = store.get()
  const before = fileOf(scene)
  if (file === before) return
  const hasChanges = !isEqual(scene, before.scene)
  showStart(file)
  if (hasChanges) offerUndo({ key: 'message.sceneOpened' })
}

function showStart({ scene, selected }: SceneFile) {
  commit(scene)
  changeView({ selected, folded: [], zoom: null })
  document
    .querySelector('[data-part="scroller"]')
    ?.scrollTo({ left: 0, top: 0, behavior: 'instant' })
}
