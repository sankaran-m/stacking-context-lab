import { i18n } from '../i18n/i18n.ts'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { cancelGesture } from '../state/commands.ts'
import { createState, store } from '../state/store.ts'
import { closeMessage } from '../ui/Messages/message-manager.ts'

/** Puts everything that the app keeps outside its components back to how it starts. */
export async function resetApp() {
  cancelGesture()
  closeMessage()
  delete document.documentElement.dataset.theme
  store.set(createState(zIndexTrap))
  await i18n.changeLanguage('en')
}
