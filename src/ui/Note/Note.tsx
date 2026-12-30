import type { Message } from '../../i18n/message.ts'
import { RichText } from '../RichText/RichText.tsx'
import styles from './Note.module.scss'

interface NoteProps {
  message: Message
  id?: string
  /** "ignored" is for values without an effect, and "context" for stacking contexts. */
  kind?: 'plain' | 'ignored' | 'context'
}

export function Note({ message, id, kind = 'plain' }: NoteProps) {
  return (
    <p id={id} className={styles.note} data-kind={kind}>
      <RichText message={message} />
    </p>
  )
}
