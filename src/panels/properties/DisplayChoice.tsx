import type { Display } from '../../engine/scene.ts'
import { setDisplay } from '../../state/property-commands.ts'
import { Choice } from '../../ui/Choice/Choice.tsx'
import { FieldLabel } from '../../ui/Field/FieldLabel.tsx'
import styles from './DisplayChoice.module.scss'

interface DisplayChoiceProps {
  /** null is the Stage. */
  id: string | null
  value: Display
  label: string
}

export function DisplayChoice({ id, value, label }: DisplayChoiceProps) {
  return (
    <div className={styles.field}>
      <span className={styles.label} aria-hidden="true">
        <FieldLabel property="display" />
      </span>
      <Choice
        label={label}
        options={[
          { value: 'block', label: 'block', translate: 'no' },
          { value: 'flex', label: 'flex', translate: 'no' },
        ]}
        value={value}
        onChange={(display) => setDisplay(id, display)}
      />
    </div>
  )
}
