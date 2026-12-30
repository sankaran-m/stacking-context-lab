import { boxStyle } from '../engine/box-style.ts'
import { spokenName } from '../engine/describe-box.ts'
import type { StackedBox } from '../engine/paint-order.ts'
import { isPortaled } from '../engine/scene.ts'
import { useText } from '../i18n/use-text.ts'
import { BoxLabel } from './BoxLabel.tsx'
import styles from './DemoBox.module.scss'

interface DemoBoxProps {
  stacked: StackedBox
  /** Every box in the scene, to find the children. */
  boxes: StackedBox[]
}

/**
 * One box, followed by the gap that separates it from the next one. They are never wrapped in
 * another element, because that would change flex items, sticky boxes and paint order.
 */
export function DemoBox({ stacked, boxes }: DemoBoxProps) {
  const text = useText()
  const { box } = stacked
  const isParent = 'children' in box
  const { width, height, ...style } = boxStyle(box)
  const isInFlow = box.position !== 'absolute' && box.position !== 'fixed'
  return (
    <>
      <div
        className={styles.box}
        // The size of a parent depends on its children, so layOutStage() writes it.
        style={isParent ? style : { ...style, width, height }}
        role="group"
        aria-label={text(spokenName(stacked))}
        tabIndex={0}
        data-box={box.id}
        data-color={box.color}
        data-kind={isParent ? 'parent' : 'child'}
        data-solid={isParent && !box.solid ? undefined : ''}
      >
        <BoxLabel stacked={stacked} />
        {isParent && (
          <div className={styles.slot} data-display={box.display}>
            {boxes
              .filter(
                (child) =>
                  child.parent === stacked &&
                  !child.box.topLayer &&
                  !isPortaled(child.box),
              )
              .map((child) => (
                <DemoBox key={child.box.id} stacked={child} boxes={boxes} />
              ))}
          </div>
        )}
      </div>
      {isInFlow && <div className={styles.gap} />}
    </>
  )
}
