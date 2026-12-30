export const positions = [
  'static',
  'relative',
  'absolute',
  'fixed',
  'sticky',
] as const
export type Position = (typeof positions)[number]

export const boxColors = [
  'gray',
  'blue',
  'green',
  'amber',
  'pink',
  'purple',
  'teal',
] as const
export type BoxColor = (typeof boxColors)[number]

export const displays = ['block', 'flex'] as const
export type Display = (typeof displays)[number]

/** The two kinds of element that a browser opens in the top layer. */
export const topLayers = ['dialog', 'popover'] as const
export type TopLayer = (typeof topLayers)[number]

/** Each option that creates a stacking context, with the CSS it adds to the box. */
export const optionCss = {
  isolation: 'isolation: isolate',
  opacity: 'opacity: 0.95',
  transform: 'transform: translateZ(0)',
  filter: 'filter: contrast(1)',
} as const
export type Option = keyof typeof optionCss
export const options = Object.keys(optionCss) as Option[]

export interface ChildBox {
  id: string
  name: string
  color: BoxColor
  position: Position
  /** null is `auto`. It paints at the same level as 0, but only 0 creates a stacking context. */
  zIndex: number | null
  /** `left` and `top`, or the margins of a sticky box. */
  x: number
  y: number
  width: number
  height: number
  /** The `top` value where a sticky box sticks. */
  stickyTop: number
  /** What a static box was before, so it can go back to the same place. */
  positionBefore?: Position
  /** How the box is opened in front of the whole page, or null. It is always `fixed` then. */
  topLayer: TopLayer | null
  /** Renders a child at the end of the Stage canvas while keeping it under its logical parent. */
  portal?: boolean
}

/** True when a child renders into the Stage canvas via a portal (top layer takes precedence). */
export function isPortaled(box: ChildBox): boolean {
  return Boolean(box.portal && !box.topLayer)
}

export interface ParentBox extends ChildBox {
  options: Record<Option, boolean>
  display: Display
  /** Cuts off the content at the edges. Unlike an option, this creates no stacking context. */
  clip: boolean
  /** Room added on the left and top so children stay inside. */
  extraLeft: number
  extraTop: number
  children: ChildBox[]
  /** Keeps the solid fill of a child after it was moved out of its parent. */
  solid?: boolean
}

/** What every box on the Stage starts with, beside the values it shares with a child. */
export const plainParent = {
  options: {
    isolation: false,
    opacity: false,
    transform: false,
    filter: false,
  },
  display: 'block',
  clip: false,
  extraLeft: 0,
  extraTop: 0,
  children: [],
} satisfies Partial<ParentBox>

/** The Stage and its boxes. Boxes nest one level deep. */
export interface Scene {
  /** The name of the scene file it was opened from, so that undo also brings back its texts. */
  file: string
  display: Display
  boxes: ParentBox[]
}

export const sizeLimits = {
  parent: { width: [120, 1200], height: [80, 1200] },
  child: { width: [48, 900], height: [40, 900] },
} as const

export const maxNameLength = 40

/** Browsers store z-index as a 32-bit integer. */
export const maxZIndex = 2147483647
export const maxStickyTop = 1000

export type FoundBox =
  { box: ParentBox; parent: null } | { box: ChildBox; parent: ParentBox }

export function findBox(scene: Scene, id: string): FoundBox | undefined {
  for (const parent of scene.boxes) {
    if (parent.id === id) return { box: parent, parent: null }
    const child = parent.children.find((box) => box.id === id)
    if (child) return { box: child, parent }
  }
  return undefined
}

export function changeBox(
  scene: Scene,
  id: string,
  change: Partial<ParentBox>,
): Scene {
  const update = <Box extends ChildBox>(box: Box): Box =>
    box.id === id ? { ...box, ...change } : box
  return {
    ...scene,
    boxes: scene.boxes.map((parent) =>
      parent.children.some((child) => child.id === id)
        ? { ...parent, children: parent.children.map(update) }
        : update(parent),
    ),
  }
}

/** Ids only have to be unique. They are never shown. */
export function createId() {
  return crypto.randomUUID()
}
