import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import styles from './Tooltip.module.scss'

export interface TooltipProps {
  text: React.ReactNode
  /** The keys, already in the user's language. */
  shortcut?: string
  side?: 'top' | 'bottom' | 'left'
  children: React.ReactElement
}

/** Extra help on hover and keyboard focus. The control still needs a name of its own. */
export function Tooltip({
  text,
  shortcut,
  side = 'bottom',
  children,
}: TooltipProps) {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger render={children} delay={350} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          side={side}
          sideOffset={side === 'top' ? 12 : 8}
        >
          <BaseTooltip.Popup className={styles.tooltip}>
            {text}
            {shortcut && <kbd className={styles.keys}>{shortcut}</kbd>}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  )
}
