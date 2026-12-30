import { Button, type ButtonProps } from './Button.tsx'
import type { IconName } from './icons.ts'
import { Tooltip, type TooltipProps } from './Tooltip.tsx'

interface IconButtonProps extends Omit<ButtonProps, 'children' | 'aria-label'> {
  icon: IconName
  /** The name for screen readers, and the tooltip unless `tooltip` says something else. */
  label: string
  tooltip?: React.ReactNode
  shortcut?: TooltipProps['shortcut']
  tooltipSide?: TooltipProps['side']
}

export function IconButton({
  label,
  tooltip = label,
  shortcut,
  tooltipSide,
  ...props
}: IconButtonProps) {
  return (
    <Tooltip text={tooltip} shortcut={shortcut} side={tooltipSide}>
      <Button {...props} aria-label={label} />
    </Tooltip>
  )
}
