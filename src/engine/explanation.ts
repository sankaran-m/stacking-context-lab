import type { Message } from '../i18n/message.ts'
import { assertDefined } from './assert-defined.ts'
import {
  explainCutOff,
  findClippingParent,
  findMissingParts,
  visibleBoxes,
} from './clipping.ts'
import { findCoveredAreas, type CoveredArea } from './covered-areas.ts'
import {
  checkAnchor,
  checkLevel,
  describeAnchor,
  type Check,
} from './describe-anchor.ts'
import { isTrapped } from './describe-box.ts'
import {
  findCutOffFixes,
  findFixes,
  findTrappedFixes,
  type Fix,
} from './fixes.ts'
import { edgesOf, type Edges, type Geometry } from './geometry.ts'
import { messageInContext } from './message-in-context.ts'
import { findOverlaps, hasArea } from './overlaps.ts'
import {
  findComparison,
  normalFlow,
  stackBoxes,
  topLevel,
  type StackedBox,
} from './paint-order.ts'
import { explainLevels, explainOrder } from './reasons.ts'
import {
  findBox,
  isPortaled,
  type ChildBox,
  type FoundBox,
  type ParentBox,
  type Scene,
} from './scene.ts'

/** Everything the Explain view shows for a box, and what the Stage hatches. */
export interface Explanation {
  title: Message
  /** Whether the box is cut off or covered. The same as the title, except for a fixed child. */
  announcement: Message
  /** What the offsets are measured from. Empty for a fixed child, which has checks instead. */
  anchor: Message[]
  checks: Check[]
  /** Fixes that release a trapped box. */
  trappedFixes: Fix[]
  cutOff: CutOff | null
  /** What covers the box, and then what it covers. */
  entries: Entry[]
  /** Shown when there are no entries. */
  nothingOverlaps: Message | null
  coveredAreas: CoveredArea[]
}

/** What to know about a box that its parent cuts off. */
export interface CutOff {
  title: Message
  /** One message for each sentence. */
  reason: Message[]
  fixes: Fix[]
  /** Where nothing of the box is drawn. */
  missing: Edges[]
}

/** Boxes that cover the selected one, or that it covers, for the same reason. */
export interface Entry {
  isCovered: boolean
  title: Message
  /** The name of the comparison for screen readers. */
  place: Message
  /** The two boxes that are really compared, with the one in front first. */
  compared: [ComparedBox, ComparedBox]
  /** One message for each sentence. */
  reason: Message[]
  fixes: Fix[]
}

export interface ComparedBox {
  box: ChildBox
  /** The child it stands in for. */
  carries: ChildBox | null
  /** Its level, or null in normal flow. */
  level: number | 'topLayer' | null
}

/** Explains what covers a box, what it covers, and what would bring it to the front. */
export function explain(
  scene: Scene,
  geometry: Geometry,
  id: string,
): Explanation {
  const boxes = stackBoxes(scene)
  const selected = assertDefined(
    boxes.find(({ box }) => box.id === id),
    `box ${id}`,
  )
  const found = assertDefined(findBox(scene, id), `box ${id}`)
  // A part that is cut off neither covers anything nor is covered.
  const visible = {
    ...geometry,
    boxes: visibleBoxes(scene, geometry.boxes),
  }
  const { covering, covered } = findOverlaps(boxes, selected, visible)
  const entries = [
    ...groupByRival(selected, covering).map((group) =>
      explainCovering(scene, selected, group),
    ),
    ...groupByRival(selected, covered).map((group) =>
      explainCovered(selected, group),
    ),
  ]
  const trappedFixes = findTrappedFixes(scene, selected)
  const cutOff = describeCutOff(scene, found, visible, geometry, trappedFixes)
  const { name } = selected.box
  return {
    ...summarize(found, selected, covering, cutOff),
    trappedFixes,
    cutOff,
    entries,
    nothingOverlaps:
      entries.length === 0 && !cutOff
        ? { key: 'explain.noOverlap', values: { name } }
        : null,
    coveredAreas: findCoveredAreas(scene, selected, covering, visible),
  }
}

function describeCutOff(
  scene: Scene,
  found: FoundBox,
  visible: Geometry,
  { boxes }: Geometry,
  trappedFixes: Fix[],
): CutOff | null {
  const { id, name } = found.box
  const parent = findClippingParent(found)
  const missing = findMissingParts(found, boxes)
  if (!parent || missing.length === 0) return null
  const values = { name, parent: parent.name }
  return {
    title: { key: 'clip.entry', values },
    reason: explainCutOff(found, parent, !hasArea(edgesOf(visible.boxes, id))),
    fixes: findCutOffFixes(scene, found, parent).filter(
      ({ type }) =>
        !trappedFixes.some(
          (fix) => fix.type === 'moveToStage' && fix.type === type,
        ),
    ),
    missing,
  }
}

function summarize(
  found: FoundBox,
  selected: StackedBox,
  covering: StackedBox[],
  cutOff: CutOff | null,
): Pick<Explanation, 'title' | 'announcement' | 'anchor' | 'checks'> {
  const { box, parent } = found
  const { name } = box
  const announcement = summarizeCover(name, parent, covering, cutOff)

  const hasChecks =
    box.position === 'fixed' && !box.topLayer && !isPortaled(box)
  if (!hasChecks || !parent || !selected.parent) {
    const anchor = describeAnchor(found)
    return { title: announcement, announcement, anchor, checks: [] }
  }
  return {
    title: {
      key: isTrapped(selected) ? 'explain.trapped' : 'explain.notTrapped',
      values: { name, parent: parent.name },
    },
    announcement,
    anchor: [],
    checks: [checkAnchor(box, parent), checkLevel(box, selected.parent)],
  }
}

function summarizeCover(
  name: string,
  parent: ParentBox | null,
  covering: StackedBox[],
  cutOff: CutOff | null,
): Message {
  if (cutOff && parent) {
    return { key: 'clip.title', values: { name, parent: parent.name } }
  }
  return covering.length > 0
    ? { key: 'explain.covered', values: { name }, list: namesOf(covering) }
    : { key: 'explain.notCovered', values: { name } }
}

/** Boxes that overlap the selected one and are compared with it as one box. */
interface Group {
  members: [StackedBox, ...StackedBox[]]
  /** The box that is compared for them, and the one for the selected box. */
  rival: StackedBox
  own: StackedBox
  context: StackedBox | null
}

function groupByRival(selected: StackedBox, others: StackedBox[]): Group[] {
  const groups = new Map<StackedBox, Group>()
  for (const other of others) {
    const { a: own, b: rival, context } = findComparison(selected, other)
    // Only a child resting on its parent has no rival, and those are left out already.
    if (!own || !rival) continue
    const group = groups.get(rival)
    if (group) group.members.push(other)
    else groups.set(rival, { members: [other], rival, own, context })
  }
  return [...groups.values()]
}

function explainCovering(
  scene: Scene,
  selected: StackedBox,
  { members, rival, own, context }: Group,
): Entry {
  const compared = { front: rival, back: own, context }
  return {
    isCovered: true,
    title: { key: 'explain.coveredBy', list: namesOf(members) },
    place: describePlace(context),
    compared: [describeSide(rival, members), describeSide(own, [selected])],
    // The checks of a trapped box already say what its parent does.
    reason: isTrapped(selected)
      ? explainLevels(compared)
      : explainOrder(compared, members[0], selected),
    fixes: findFixes(scene, selected, compared),
  }
}

function explainCovered(
  selected: StackedBox,
  { members, rival, own, context }: Group,
): Entry {
  return {
    isCovered: false,
    title: { key: 'explain.covers', list: namesOf(members) },
    place: describePlace(context),
    compared: [describeSide(own, [selected]), describeSide(rival, members)],
    reason: explainOrder(
      { front: own, back: rival, context },
      selected,
      members[0],
    ),
    fixes: [],
  }
}

const describePlace = (context: StackedBox | null) =>
  messageInContext(context, 'explain.comparedOnStage', 'explain.comparedInside')

/** `overlapping` are the boxes that the compared one stands for, which may include itself. */
function describeSide(
  { box, level }: StackedBox,
  overlapping: [StackedBox, ...StackedBox[]],
): ComparedBox {
  const carries = overlapping.some((other) => other.box === box)
    ? null
    : overlapping[0].box
  return {
    box,
    carries,
    level:
      level === topLevel ? 'topLayer' : level === normalFlow ? null : level,
  }
}

const namesOf = (boxes: StackedBox[]) => boxes.map(({ box }) => box.name)
