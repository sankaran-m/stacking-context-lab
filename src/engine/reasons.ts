import type { Message, MessageKey } from '../i18n/message.ts'
import { messageInContext } from './message-in-context.ts'
import { normalFlow, topLevel, type StackedBox } from './paint-order.ts'
import { isPortaled, type ChildBox } from './scene.ts'

/** The two boxes that are really compared, and the stacking context they are compared in. */
export interface Compared {
  front: StackedBox
  back: StackedBox
  context: StackedBox | null
}

/** Why one box covers another, with a message for each sentence. */
export function explainOrder(
  compared: Compared,
  covering: StackedBox,
  covered: StackedBox,
): Message[] {
  const { front, back } = compared
  if (front === back.parent && !isPortaled(back.box)) {
    return [explainBehindParent(front, back)]
  }
  return [
    ...(back === covered ? [] : [explainCoveredChild(covered, back)]),
    ...(front === covering ? [] : [explainCoveringChild(covering, front)]),
    ...explainLevels(compared),
  ]
}

/** The comparison itself, without the sentences on which box stands in for another. */
export function explainLevels({ front, back, context }: Compared): Message[] {
  const say = (onStage: MessageKey, inside: MessageKey, levels = {}) =>
    messageInContext(context, onStage, inside, {
      front: front.box.name,
      back: back.box.name,
      ...levels,
    })

  // Nothing is in front of the top layer, so the box behind is only in it if both are.
  if (front.level === topLevel) {
    const isBoth = back.level === topLevel
    return [
      {
        key: isBoth ? 'topLayer.both' : 'topLayer.overPage',
        values: { front: front.box.name, back: back.box.name },
      },
    ]
  }

  if (front.level === back.level) {
    return front.level === normalFlow
      ? [say('reason.bothInFlow', 'reason.bothInFlowInside')]
      : [
          say('reason.sameLevel', 'reason.sameLevelInside', {
            level: front.level,
          }),
        ]
  }

  const frontLevel = front.level
  const backLevel = back.level
  const zeros = [front, back].flatMap(explainZero)
  if (backLevel === normalFlow) {
    return [
      say('reason.aboveFlow', 'reason.aboveFlowInside', { frontLevel }),
      ...zeros,
    ]
  }
  if (frontLevel === normalFlow) {
    return [say('reason.belowFlow', 'reason.belowFlowInside', { backLevel })]
  }
  return [
    say('reason.higherLevel', 'reason.higherLevelInside', {
      frontLevel,
      backLevel,
    }),
    ...zeros,
  ]
}

/** Says where level 0 comes from, unless the box has it as its z-index. */
function explainZero(stacked: StackedBox): Message[] {
  const { box, level, zIndexApplies, reasons } = stacked
  if (level !== 0 || (zIndexApplies && box.zIndex === 0)) return []
  const { name } = box
  if (box.position !== 'static') {
    return [{ key: 'reason.zeroFromAuto', values: { name } }]
  }
  return reasons
    .slice(0, 1)
    .map((css) => ({ key: 'reason.zeroFromCss', values: { name, css } }))
}

/** Only a negative z-index puts a child behind its own parent. */
function explainBehindParent(parent: StackedBox, child: StackedBox): Message {
  return {
    key: 'reason.behindParent',
    values: {
      parent: parent.box.name,
      name: child.box.name,
      value: child.level,
    },
  }
}

function explainCoveredChild(
  { box, zIndexApplies }: StackedBox,
  parent: StackedBox,
): Message {
  if (!parent.createsContext) return explainStaticChild(box, parent)
  const { name, zIndex } = box
  const values = { parent: parent.box.name, name }
  const list = parent.reasons
  return zIndexApplies && zIndex !== null
    ? {
        key: 'reason.heldByParent',
        values: { ...values, value: zIndex },
        list,
      }
    : { key: 'reason.groupedByParent', values, list }
}

function explainCoveringChild(
  { box }: StackedBox,
  parent: StackedBox,
): Message {
  if (!parent.createsContext) return explainStaticChild(box, parent)
  const values = { name: box.name, parent: parent.box.name }
  return { key: 'reason.parentCounts', values }
}

function explainStaticChild(box: ChildBox, parent: StackedBox): Message {
  const values = { name: box.name, parent: parent.box.name }
  return { key: 'reason.staticChild', values }
}
