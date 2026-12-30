import type { Scene } from '../engine/scene.ts'

export const historyLimit = 200

/** Repeated changes join one step while each is at most this many milliseconds after the last. */
const groupTime = 1000

export interface History {
  /** What undo restores, oldest first. */
  past: Scene[]
  /** The last finished scene. During a drag or resize, the Stage shows a newer one. */
  present: Scene
  /** What redo restores, starting with the next one. */
  future: Scene[]
  /** The last change, if another one like it can join its step. */
  last: { tag: string; time: number } | null
}

export function startHistory(present: Scene): History {
  return { past: [], present, future: [], last: null }
}

/** Adds a step. With the same tag as the last change, and soon after it, both are one step. */
export function record(
  { past, present, last }: History,
  scene: Scene,
  time: number,
  tag?: string,
): History {
  const joins =
    last !== null && last.tag === tag && time - last.time <= groupTime
  return {
    past: joins ? past : [...past, present].slice(-historyLimit),
    present: scene,
    future: [],
    last: tag === undefined ? null : { tag, time },
  }
}

export function stepBack(history: History): History {
  const { past, present, future } = history
  const previous = past.at(-1)
  if (!previous) return history
  return {
    past: past.slice(0, -1),
    present: previous,
    future: [present, ...future],
    last: null,
  }
}

export function stepForward(history: History): History {
  const { past, present, future } = history
  const [next, ...rest] = future
  if (!next) return history
  return { past: [...past, present], present: next, future: rest, last: null }
}
