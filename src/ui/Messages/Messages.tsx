import { Toast } from '@base-ui/react/toast'
import { useText } from '../../i18n/use-text.ts'
import {
  closeMessage,
  messageManager,
  type ShownMessage,
} from './message-manager.ts'
import { Icon } from '../Icon/Icon.tsx'
import { RichText } from '../RichText/RichText.tsx'
import styles from './Messages.module.scss'

/** The place where messages appear. The app has one. */
export function Messages() {
  const text = useText()
  return (
    <Toast.Provider toastManager={messageManager} timeout={6000}>
      <Toast.Portal>
        <Toast.Viewport
          className={styles.viewport}
          aria-label={text('shell.messages')}
        >
          <CurrentMessage />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

function CurrentMessage() {
  const text = useText()
  const { toasts } = Toast.useToastManager<ShownMessage>()
  return toasts.map((toast) => {
    if (!toast.data) return null
    const { messages, action } = toast.data
    return (
      <Toast.Root key={toast.id} toast={toast} className={styles.message}>
        <Toast.Title render={<div />} className={styles.text}>
          {messages.map((message, index) => (
            <p key={index}>
              <RichText message={message} />
            </p>
          ))}
        </Toast.Title>
        {action && (
          <Toast.Action
            className={styles.action}
            onClick={() => {
              closeMessage()
              action.run()
            }}
          >
            {text(action.label)}
          </Toast.Action>
        )}
        <Toast.Close
          className={styles.close}
          aria-label={text('shell.dismiss')}
          // Base UI hides this from screen readers until the message has focus.
          aria-hidden={false}
        >
          <Icon name="x" />
        </Toast.Close>
      </Toast.Root>
    )
  })
}
