import type { ComparedBox } from '../../engine/explanation.ts'
import type { Message } from '../../i18n/message.ts'
import { useText } from '../../i18n/use-text.ts'
import { ColorMarker } from '../../ui/ColorMarker/ColorMarker.tsx'
import { RichText } from '../../ui/RichText/RichText.tsx'
import styles from './Comparison.module.scss'

interface ComparisonProps {
  place: Message
  /** The box in front comes first. */
  compared: ComparedBox[]
}

/** The two boxes that are really compared, one above the other as on the Stage. */
export function Comparison({ place, compared }: ComparisonProps) {
  const text = useText()
  return (
    <ul className={styles.comparison} aria-label={text(place)}>
      {compared.map(({ box, carries, level }) => (
        <li key={box.id}>
          <ColorMarker color={box.color} />
          <span className={styles.name}>
            {carries ? (
              <RichText
                message={{
                  key: 'explain.contains',
                  values: { name: box.name, child: carries.name },
                }}
              />
            ) : (
              <strong translate="no">{box.name}</strong>
            )}
          </span>
          <span className={styles.level}>
            {level === 'topLayer'
              ? text('topLayer.name')
              : (level ?? text('explain.normalFlow'))}
          </span>
        </li>
      ))}
    </ul>
  )
}
