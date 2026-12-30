import { useEffect, useRef } from 'react'
import { useText } from '../../i18n/use-text.ts'
import { useNameField } from '../use-name-field.ts'
import styles from './RenameField.module.scss'

interface RenameFieldProps {
  id: string
  name: string
  onClose: () => void
}

/** Takes the place of the name in a row. The name changes with every key, so closing keeps it. */
export function RenameField({ id, name, onClose }: RenameFieldProps) {
  const text = useText()
  const { field } = useNameField(id, name)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => input.current?.select(), [])

  return (
    <input
      {...field}
      ref={input}
      className={styles.field}
      aria-label={text('layers.rename')}
      autoComplete="off"
      spellCheck={false}
      onBlur={onClose}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Enter' || event.key === 'Escape') onClose()
      }}
    />
  )
}
