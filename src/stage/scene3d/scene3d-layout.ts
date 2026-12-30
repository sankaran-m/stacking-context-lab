import type { Edges } from '../../engine/geometry.ts'
import { normalFlow, type StackedBox } from '../../engine/paint-order.ts'
import { isPortaled } from '../../engine/scene.ts'
import type { Message } from '../../i18n/message.ts'
import { defaultAngle, type ViewAngle } from '../../state/store.ts'

export const floorPadding = 32
const minGap = 34
const maxGap = 64
const maxSceneScale = 1.1

/** Vertical distance between neighboring sheets, kept between 34px and 64px. */
export function sheetGap(count: number): number {
  return Math.min(maxGap, Math.max(minGap, 420 / Math.max(count, 1)))
}

/** Bounds covering every box on the Stage, with room around them for the floor grid. */
export function sceneBounds(
  boxes: Record<string, Edges>,
  ids: string[],
): Edges {
  const rects = ids
    .map((id) => boxes[id])
    .filter((edges): edges is Edges => edges !== undefined)
  if (rects.length === 0) return { left: 0, top: 0, right: 680, bottom: 480 }
  return {
    left: Math.min(...rects.map((edge) => edge.left)) - floorPadding,
    top: Math.min(...rects.map((edge) => edge.top)) - floorPadding,
    right: Math.max(...rects.map((edge) => edge.right)) + floorPadding,
    bottom: Math.max(...rects.map((edge) => edge.bottom)) + floorPadding,
  }
}

/** Scale that fits the tilted stack in the Stage, up to 110%. Uses the default angle so orbiting stays steady. */
export function sceneScale(
  bounds: Edges,
  stackHeight: number,
  available: { width: number; height: number },
  angle: ViewAngle = defaultAngle,
): number {
  if (available.width <= 0 || available.height <= 0) return 1
  const width = Math.max(bounds.right - bounds.left, 1)
  const height = Math.max(bounds.bottom - bounds.top, 1)
  const tilt = (angle.tilt * Math.PI) / 180
  const turn = (angle.turn * Math.PI) / 180
  const cosTurn = Math.abs(Math.cos(turn))
  const sinTurn = Math.abs(Math.sin(turn))
  const projectedWidth = width * cosTurn + height * sinTurn
  const projectedHeight =
    (width * sinTurn + height * cosTurn) * Math.abs(Math.cos(tilt)) +
    stackHeight * Math.abs(Math.sin(tilt))
  const fitWidth = Math.max(available.width - 80, 1) / projectedWidth
  const fitHeight = Math.max(available.height - 160, 1) / projectedHeight
  return Math.min(maxSceneScale, Math.max(0.2, Math.min(fitWidth, fitHeight)))
}

/** The second line on a 3D sheet: top layer, trapped z-index, normal flow, or level. */
export function sheetLevel(stacked: StackedBox): Message {
  const { box, parent, level } = stacked
  if (box.topLayer) return { key: 'topLayer.name' }
  if (box.position === 'fixed' && parent?.createsContext && !isPortaled(box)) {
    return {
      key: 'view3d.trapped',
      values: { value: box.zIndex ?? 'auto', parent: parent.box.name },
    }
  }
  if (level === normalFlow) return { key: 'view3d.normalFlow' }
  return { key: 'view3d.level', values: { level } }
}
