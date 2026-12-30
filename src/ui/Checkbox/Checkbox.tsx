import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { FieldLabel, type FieldLabelProps } from '../Field/FieldLabel.tsx'
import { Icon } from '../Icon/Icon.tsx'
import styles from './Checkbox.module.scss'

type CheckboxProps = FieldLabelProps & {
  checked: boolean
  disabled?: boolean
  onChange: (checked: boolean) => void
}

export function Checkbox({
  checked,
  disabled,
  onChange,
  ...label
}: CheckboxProps) {
  return (
    <label className={styles.chip}>
      <BaseCheckbox.Root
        className={styles.box}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => onChange(next)}
      >
        <BaseCheckbox.Indicator>
          <Icon name="check" size={10} />
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      <FieldLabel {...label} />
    </label>
  )
}
