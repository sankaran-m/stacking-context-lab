import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'
import { use } from 'react'
import { ToolbarContext } from '../Toolbar/toolbar-context.ts'
import styles from './Choice.module.scss'

export interface ChoiceOption<T extends string> {
  value: T
  label: string
  /** "no" for CSS values. */
  translate?: 'no'
}

interface ChoiceProps<T extends string> {
  /** The name of the choice, for screen readers. */
  label: string
  options: ChoiceOption<T>[]
  value: T
  disabled?: boolean
  onChange: (value: T) => void
}

/** A choice between two or three short options, all visible at once. */
export function Choice<T extends string>({
  label,
  options,
  value,
  disabled,
  onChange,
}: ChoiceProps<T>) {
  const inToolbar = use(ToolbarContext)
  return (
    <ToggleGroup
      aria-label={label}
      className={styles.choice}
      disabled={disabled}
      value={[value]}
      // Pressing the chosen option again gives an empty list. One option always stays chosen.
      onValueChange={([next]) => next && onChange(next)}
    >
      {options.map((option) => {
        const toggle = (
          <Toggle
            key={option.value}
            value={option.value}
            className={styles.option}
            translate={option.translate}
          >
            {option.label}
          </Toggle>
        )
        return inToolbar ? (
          <BaseToolbar.Button key={option.value} render={toggle} />
        ) : (
          toggle
        )
      })}
    </ToggleGroup>
  )
}
