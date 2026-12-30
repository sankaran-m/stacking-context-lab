import { Choice, type ChoiceOption } from '../../ui/Choice/Choice.tsx'
import { FieldLabel } from '../../ui/Field/FieldLabel.tsx'
import styles from './ChoiceField.module.scss'

interface ChoiceFieldProps<T extends string> {
  /** The CSS property it changes, which is then what users see. */
  property?: string
  /** The name of the group for screen readers. */
  label: string
  options: ChoiceOption<T>[]
  value: T
  disabled?: boolean
  onChange: (value: T) => void
}

/** A short choice with its name beside it. */
export function ChoiceField<T extends string>({
  property,
  label,
  ...choice
}: ChoiceFieldProps<T>) {
  return (
    <div className={styles.field}>
      <span className={styles.label} aria-hidden="true">
        {property ? <FieldLabel property={property} /> : label}
      </span>
      <Choice label={label} {...choice} />
    </div>
  )
}
