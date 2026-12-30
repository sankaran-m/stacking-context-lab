import { Button, type ButtonProps } from '../Button/Button.tsx'
import type { IconName } from '../Icon/icons.ts'
import { Tooltip, type TooltipProps } from '../Tooltip/Tooltip.tsx'

interface IconButtonProps extends Omit<ButtonProps, 'children' | 'aria-label'> {
  icon: IconName
  /** The name for screen readers, and the tooltip unless `tooltip` says something else. */
  label: string
  /** Words beside the icon. They make room for the icon alone in smaller windows. */
  text?: string
  tooltip?: React.ReactNode
  shortcut?: TooltipProps['shortcut']
  tooltipSide?: TooltipProps['side']
}

export function IconButton({
  label,
  text,
  tooltip = label,
  shortcut,
  tooltipSide,
  ...props
}: IconButtonProps) {
  return (
    <Tooltip text={tooltip} shortcut={shortcut} side={tooltipSide}>
      <Button {...props} aria-label={label} collapses={Boolean(text)}>
        {text}
      </Button>
    </Tooltip>
  )
}
