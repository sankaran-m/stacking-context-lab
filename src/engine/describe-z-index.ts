import type { Message } from '../i18n/message.ts'
import { messageInContext } from './message-in-context.ts'
import type { StackedBox } from './paint-order.ts'
import { isPortaled } from './scene.ts'

export interface ZIndexNote {
  message: Message
  /** Whether the box has a number that the browser ignores. */
  isWarning: boolean
}

/** What the z-index of a box does at the moment, for the note below its field. */
export function describeZIndex(stacked: StackedBox): ZIndexNote {
  const { topLayer, zIndex } = stacked.box
  if (topLayer) {
    return {
      message: { key: 'topLayer.levelNote' },
      isWarning: zIndex !== null,
    }
  }
  const isIgnored = zIndex !== null && !stacked.zIndexApplies
  return {
    message: isIgnored
      ? messageInContext(
          isPortaled(stacked.box) ? null : stacked.parent,
          'note.noEffect',
          'note.noEffectInside',
        )
      : describeEffect(stacked),
    isWarning: isIgnored,
  }
}

function describeEffect({ box, parent, zIndexApplies }: StackedBox): Message {
  const { position, zIndex } = box
  const context = !isPortaled(box) && parent?.createsContext ? parent : null
  if (!zIndexApplies) return { key: 'note.noEffectAuto' }
  if (zIndex === null) {
    // Of the static boxes, z-index applies only to flex items.
    if (position === 'static') return { key: 'note.autoFlexItem' }
    if (position === 'fixed' || position === 'sticky') {
      return messageInContext(
        context,
        'note.autoAlwaysContext',
        'note.autoAlwaysContextInside',
        { position },
      )
    }
    return messageInContext(context, 'note.auto', 'note.autoInside')
  }
  if (context) {
    return {
      key: 'note.heldByParent',
      values: { parent: context.box.name, value: zIndex },
    }
  }
  return {
    key: position === 'static' ? 'note.flexItem' : 'note.level',
    values: { level: zIndex },
  }
}
