import { Toast } from '@base-ui/react/toast'
import type { Message, MessageKey } from '../../i18n/message.ts'

export interface ShownMessage {
  message: Message
  action?: { label: MessageKey; run: () => void }
}

export const messageManager = Toast.createToastManager<ShownMessage>()

let current: string | undefined

/** Shows a short message near the bottom of the window, in place of any earlier one. */
export function showMessage(message: Message, action?: ShownMessage['action']) {
  closeMessage()
  current = messageManager.add({ data: { message, action } })
}

export function closeMessage() {
  if (current) messageManager.close(current)
  current = undefined
}
