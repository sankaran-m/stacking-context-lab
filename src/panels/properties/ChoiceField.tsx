import { Choice } from '../../ui/Choice/Choice.tsx'
import { FieldLabel } from '../../ui/Field/FieldLabel.tsx'
import styles from './ChoiceField.module.scss'

interface ChoiceFieldProps<T extends string> {
  property: string
  /** The name of the group for screen readers, if it is not the property. */
  label?: string
  values: readonly T[]
  value: T
  onChange: (value: T) => void
}

/** A CSS property with two values to choose from. */
export function ChoiceField<T extends string>({
  property,
  label = property,
  values,
  value,
  onChange,
}: ChoiceFieldProps<T>) {
  return (
    <div className={styles.field}>
      <span className={styles.label} aria-hidden="true">
        <FieldLabel property={property} />
      </span>
      <Choice
        label={label}
        options={values.map((value) => ({
          value,
          label: value,
          translate: 'no',
        }))}
        value={value}
        onChange={onChange}
      />
    </div>
  )
}
