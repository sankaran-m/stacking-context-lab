import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { boxColors, type BoxColor } from '../../engine/scene.ts'
import { useText } from '../../i18n/use-text.ts'
import styles from './ColorChoice.module.scss'

interface ColorChoiceProps {
  value: BoxColor
  onChange: (color: BoxColor) => void
}

export function ColorChoice({ value, onChange }: ColorChoiceProps) {
  const text = useText()
  return (
    <RadioGroup
      aria-label={text('properties.color')}
      className={styles.colors}
      value={value}
      onValueChange={onChange}
    >
      {boxColors.map((color) => (
        <Radio.Root
          key={color}
          value={color}
          aria-label={text(`color.${color}`)}
          className={styles.swatch}
          data-color={color}
        />
      ))}
    </RadioGroup>
  )
}
