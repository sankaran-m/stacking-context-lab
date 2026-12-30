import type { Message } from '../../i18n/message.ts'
import { RichText } from '../../ui/RichText/RichText.tsx'
import styles from './Title.module.scss'

export function Title({ message }: { message: Message }) {
  return (
    <h2 className={styles.title}>
      <RichText message={message} />
    </h2>
  )
}
