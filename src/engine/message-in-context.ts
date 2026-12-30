import type { Message, MessageKey } from '../i18n/message.ts'
import type { StackedBox } from './paint-order.ts'

/** Many texts exist twice: for the Stage, and for the inside of a parent that they name. */
export function messageInContext(
  parent: StackedBox | null,
  onStage: MessageKey,
  inside: MessageKey,
  values: Message['values'] = {},
): Message {
  return parent
    ? { key: inside, values: { ...values, parent: parent.box.name } }
    : { key: onStage, values }
}
