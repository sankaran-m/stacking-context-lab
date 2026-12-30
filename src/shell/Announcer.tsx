import { use, useState } from 'react'
import { useText } from '../i18n/use-text.ts'
import { ExplanationContext } from '../state/explanation-context.ts'
import { useApp } from '../state/use-app.ts'
import { RichText } from '../ui/RichText/RichText.tsx'
import styles from './Announcer.module.scss'

/** Tells screen readers when a box starts or stops being covered, but not during a drag. */
export function Announcer() {
  const text = useText()
  const current = use(ExplanationContext)?.announcement ?? null
  const isPulling = useApp((state) => state.session.gesture !== null)
  const [spoken, setSpoken] = useState(current)
  const read = (message: typeof current) => message && text(message)
  if (!isPulling && read(spoken) !== read(current)) setSpoken(current)
  return (
    <p className={styles.announcer} role="status">
      {spoken && <RichText message={spoken} />}
    </p>
  )
}
