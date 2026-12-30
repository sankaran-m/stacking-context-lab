import { Select as BaseSelect } from '@base-ui/react/select'
import { FieldLabel, type FieldLabelProps } from '../Field/FieldLabel.tsx'
import { Icon } from '../Icon/Icon.tsx'
import field from '../Field/Field.module.scss'
import styles from './Select.module.scss'

export interface SelectOption<T extends string> {
  value: T
  label: string
  /** "no" for CSS values and box names. */
  translate?: 'no'
}

type SelectProps<T extends string> = FieldLabelProps & {
  value: T
  options: SelectOption<T>[]
  disabled?: boolean
  /** The part that takes keyboard focus. */
  ref?: React.Ref<HTMLButtonElement>
  onChange: (value: T) => void
}

export function Select<T extends string>({
  value,
  options,
  disabled,
  ref,
  onChange,
  ...label
}: SelectProps<T>) {
  const selected = options.find((option) => option.value === value)
  return (
    <BaseSelect.Root
      value={value}
      items={options}
      disabled={disabled}
      modal={false}
      onValueChange={(next) => next !== null && onChange(next)}
    >
      <div className={field.field} data-disabled={disabled ? '' : undefined}>
        <BaseSelect.Label className={field.label}>
          <FieldLabel {...label} />
        </BaseSelect.Label>
        <BaseSelect.Trigger
          ref={ref}
          className={`${field.control} ${styles.trigger}`}
        >
          <BaseSelect.Value className={styles.value}>
            <span translate={selected?.translate}>{selected?.label}</span>
          </BaseSelect.Value>
          <Icon name="chevron" />
        </BaseSelect.Trigger>
      </div>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          alignItemWithTrigger={false}
          align="end"
          sideOffset={4}
        >
          <BaseSelect.Popup className={styles.menu}>
            <BaseSelect.List>
              {options.map((option) => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  className={styles.item}
                >
                  <BaseSelect.ItemText translate={option.translate}>
                    {option.label}
                  </BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator>
                    <Icon name="check" />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  )
}
