import type { Message } from '../i18n/message.ts'
import { findAnchor } from './containing-block.ts'
import { topLevel, type StackedBox } from './paint-order.ts'
import {
  isPortaled,
  type ChildBox,
  type FoundBox,
  type ParentBox,
} from './scene.ts'

/** What the offsets of a box are measured from, with a message for each sentence. */
export function describeAnchor({ box, parent }: FoundBox): Message[] {
  const { name, topLayer } = box
  if (topLayer) {
    const key = parent ? 'topLayer.childAnchor' : 'topLayer.boxAnchor'
    return [{ key, values: { name } }, { key: 'positioned.fixed' }]
  }
  if (isPortaled(box) && parent) {
    return [
      { key: 'portal.anchor', values: { name, parent: parent.name } },
      ...describeAnchor({
        box: { ...box, portal: false },
        parent: null,
      } as FoundBox),
    ]
  }
  switch (box.position) {
    case 'static':
      return [{ key: 'positioned.static' }]
    case 'relative':
      return [{ key: 'positioned.relative' }]
    case 'sticky':
      return [
        box.stickyTop === 0
          ? { key: 'positioned.sticky' }
          : {
              key: 'positioned.stickyDistance',
              values: { distance: box.stickyTop },
            },
        ...(parent ? [{ key: 'positioned.stickyChild' } as const] : []),
      ]
    case 'absolute':
      return parent && findAnchor(box, parent) === 'parent'
        ? [
            {
              key: 'positioned.absoluteInParent',
              values: { parent: parent.name },
            },
          ]
        : [{ key: 'positioned.absoluteOnStage' }]
    case 'fixed':
      return [{ key: 'positioned.fixed' }]
  }
}

/** Something a fixed child should do, and whether its parent lets it. */
export interface Check {
  hasPassed: boolean
  title: Message
  detail: Message
}

/** Whether a fixed child holds still when the Stage scrolls. */
export function checkAnchor(box: ChildBox, parent: ParentBox): Check {
  if (findAnchor(box, parent) === 'frame') {
    return {
      hasPassed: true,
      title: { key: 'check.fixedTitle' },
      detail: { key: 'check.fixedDetail' },
    }
  }
  const property = parent.options.transform ? 'transform' : 'filter'
  return {
    hasPassed: false,
    title: { key: 'check.notFixedTitle' },
    detail: {
      key: 'check.notFixedDetail',
      values: { name: box.name, parent: parent.name, property },
    },
  }
}

/** Whether the z-index of a fixed child counts on the whole Stage. */
export function checkLevel(box: ChildBox, parent: StackedBox): Check {
  const value = box.zIndex ?? 'auto'
  const { name } = parent.box
  if (!parent.createsContext) {
    return {
      hasPassed: true,
      title: { key: 'check.countsTitle', values: { value } },
      detail: { key: 'check.countsDetail', values: { parent: name } },
    }
  }
  return {
    hasPassed: false,
    title: { key: 'check.heldTitle', values: { value, parent: name } },
    detail:
      parent.level === topLevel
        ? {
            key: 'topLayer.heldDetail',
            values: { parent: name },
            list: parent.reasons,
          }
        : {
            key: 'check.heldDetail',
            values: { parent: name, level: parent.level },
            list: parent.reasons,
          },
  }
}
