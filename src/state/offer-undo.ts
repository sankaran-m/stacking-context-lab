import type { Message } from '../i18n/message.ts'
import { showMessage } from '../ui/Messages/message-manager.ts'
import { undo } from './commands.ts'
import { store } from './store.ts'

/**
 * Shows a message that can take back the change that was just made. It closes with the next
 * step in the history, so its button can never take back a different change.
 */
export function offerUndo(message: Message) {
  const { history } = store.get()
  const close = showMessage(message, { label: 'shell.undo', run: undo })
  const stop = store.subscribe(() => {
    if (store.get().history === history) return
    stop()
    close()
  })
}
