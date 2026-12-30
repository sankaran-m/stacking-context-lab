import { NumberField as BaseNumberField } from '@base-ui/react/number-field'
import { useId } from 'react'
import { FieldLabel, type FieldLabelProps } from '../Field/FieldLabel.tsx'
import styles from '../Field/Field.module.scss'

type NumberFieldProps = FieldLabelProps & {
  value: number | null
  min?: number
  max?: number
  disabled?: boolean
  /** Called on every change, with null while the field is empty. */
  onChange?: (value: number | null) => void
  /** Called after Enter, Tab or a step. */
  onCommit?: (value: number | null) => void
}

export function NumberField({
  value,
  min,
  max,
  disabled,
  onChange,
  onCommit,
  ...label
}: NumberFieldProps) {
  const id = useId()
  return (
    <BaseNumberField.Root
      id={id}
      className={styles.field}
      value={value}
      min={min}
      max={max}
      disabled={disabled}
      // CSS values are written the same way in every language.
      locale="en"
      format={{ useGrouping: false, maximumFractionDigits: 0 }}
      onValueChange={onChange}
      onValueCommitted={onCommit}
    >
      <label htmlFor={id} className={styles.label}>
        <FieldLabel {...label} />
      </label>
      <BaseNumberField.Input
        className={styles.control}
        // Base UI sets this to an English text.
        aria-roledescription={undefined}
      />
    </BaseNumberField.Root>
  )
}
