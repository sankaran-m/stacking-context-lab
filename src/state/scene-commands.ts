import { showMessage } from '../ui/Messages/message-manager.ts'
import { commit } from './commands.ts'
import { offerUndo } from './offer-undo.ts'
import { changeView, store } from './store.ts'

/** Goes back to how the scene was when it was opened. */
export function resetScene() {
  const { file, history } = store.get()
  commit(file.scene)
  changeView({ selected: file.selected, folded: [] })
  document
    .querySelector('[data-part="scroller"]')
    ?.scrollTo({ left: 0, top: 0, behavior: 'instant' })
  // Without a change there is no step to take back, and Undo would take back an earlier one.
  if (store.get().history === history)
    showMessage({ key: 'message.sceneReset' })
  else offerUndo({ key: 'message.sceneReset' })
}
