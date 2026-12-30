import { describe, expect, it } from 'vitest'
import {
  normalFlow,
  paintOrder,
  stackBoxes,
} from '../src/engine/paint-order.ts'
import { runCases, sceneCases } from './expected-results.ts'
import { toScene } from './scene-from-case.ts'

describe('the 61 expected scenes', () => {
  it('have the expected paint order', () => {
    const found = runCases(
      sceneCases,
      (c) => c.paintOrder,
      (c) =>
        paintOrder(stackBoxes(toScene(c.scene))).map(({ box }) => box.name),
    )
    expect(found).toEqual([])
  })

  it('have the expected stacking contexts, reasons and levels', () => {
    const found = runCases(
      sceneCases,
      (c) =>
        c.boxes.map(({ box, createsContext, because, level }) => ({
          box,
          createsContext,
          because,
          level,
        })),
      (c) =>
        stackBoxes(toScene(c.scene)).map((stacked) => ({
          box: stacked.box.name,
          createsContext: stacked.createsContext,
          because: stacked.reasons,
          level: stacked.level === normalFlow ? 'flow' : stacked.level,
        })),
    )
    expect(found).toEqual([])
  })
})
