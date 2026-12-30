import type { Message } from '../i18n/message.ts'
import type { StackedBox } from './paint-order.ts'
import { isPortaled } from './scene.ts'

/** A fixed child whose parent is a stacking context, so its z-index only counts in there. */
export function isTrapped({ box, parent }: StackedBox) {
  return (
    box.position === 'fixed' &&
    !box.topLayer &&
    !isPortaled(box) &&
    parent !== null &&
    parent.createsContext
  )
}

/** What screen readers say for a box, on the Stage and in the layer tree. */
export function spokenName(stacked: StackedBox): Message {
  const { box, parent, createsContext } = stacked
  const values = {
    name: box.name,
    position: box.position,
    value: box.zIndex ?? 'auto',
  }
  if (box.topLayer) return { key: 'topLayer.spoken', values }
  if (isPortaled(box)) {
    return {
      key: createsContext ? 'portal.spokenContext' : 'portal.spoken',
      values: { ...values, parent: parent?.box.name ?? '' },
    }
  }
  if (parent && isTrapped(stacked)) {
    return {
      key: 'box.spokenTrapped',
      values: { ...values, parent: parent.box.name },
    }
  }
  return { key: createsContext ? 'box.spokenContext' : 'box.spoken', values }
}
