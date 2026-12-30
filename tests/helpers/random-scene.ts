import { child, parent, scene } from './build-scene.ts'
import {
  boxColors,
  options,
  positions,
  topLayers,
  type Scene,
} from '../../src/engine/scene.ts'

/** A random number generator that gives the same numbers for the same seed. */
export function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Any scene a user could build with two to four boxes, small enough to overlap often. */
export function randomScene(random: () => number): Scene {
  const between = (low: number, high: number) =>
    low + Math.floor(random() * (high - low + 1))
  const pick = <T>(items: readonly T[]) => items[between(0, items.length - 1)]!
  const display = () => pick(['block', 'block', 'flex'] as const)
  const shared = () => {
    const topLayer = random() < 0.12 ? pick(topLayers) : null
    return {
      color: pick(boxColors),
      topLayer,
      position: topLayer ? 'fixed' : pick(positions),
      zIndex: pick([null, null, -1, 0, 1, 2, 10, 9999]),
      stickyTop: pick([0, 0, 40]),
    }
  }

  const boxes = Array.from({ length: between(2, 4) }, (_, index) => {
    const name = 'ABCD'[index]!
    return parent(name, {
      ...shared(),
      x: between(0, 260),
      y: between(0, 220),
      width: between(120, 340),
      height: between(80, 260),
      display: display(),
      clip: random() < 0.2,
      options: options.filter(() => random() < 0.12),
      children: Array.from({ length: between(0, 2) }, (_, nested) => {
        const values = shared()
        return child(`${name}${nested + 1}`, {
          ...values,
          portal: !values.topLayer && random() < 0.15,
          x: between(-40, 120),
          y: between(-40, 120),
          width: between(48, 180),
          height: between(40, 160),
        })
      }),
    })
  })
  return scene(boxes, display())
}
