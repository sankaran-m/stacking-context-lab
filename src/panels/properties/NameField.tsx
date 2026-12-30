import type { BoxColor } from '../../engine/scene.ts'
import { useText } from '../../i18n/use-text.ts'
import { ColorMarker } from '../../ui/ColorMarker/ColorMarker.tsx'
import { useNameField } from '../use-name-field.ts'
import fieldStyles from '../../ui/Field/Field.module.scss'
import styles from './NameField.module.scss'

interface NameFieldProps {
  id: string
  name: string
  color: BoxColor
}

export function NameField({ id, name, color }: NameFieldProps) {
  const text = useText()
  const { field, showName } = useNameField(id, name)
  return (
    <div className={fieldStyles.field}>
      <ColorMarker color={color} />
      <input
        {...field}
        className={`${fieldStyles.control} ${styles.name}`}
        aria-label={text('properties.name')}
        data-field="name"
        autoComplete="off"
        spellCheck={false}
        onBlur={showName}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing)
            showName()
        }}
      />
    </div>
  )
}
