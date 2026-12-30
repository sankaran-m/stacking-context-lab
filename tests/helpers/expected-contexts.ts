import { stackBoxes } from '../../src/engine/paint-order.ts'
import type { Scene } from '../../src/engine/scene.ts'

/** The only elements that may create a stacking context, and the properties each may use. */
export function expectedContexts(scene: Scene): Record<string, string[]> {
  const contexts: Record<string, string[]> = {
    shell: ['isolation'],
    frame: ['contain'],
    canvas: ['isolation'],
  }
  for (const { box, reasons, zIndexApplies } of stackBoxes(scene)) {
    const properties = new Set(reasons.map((css) => css.split(':')[0]!))
    // The lab cannot use the real top layer, so the box is only as `fixed` as it always is there.
    if (box.topLayer && properties.delete(box.topLayer)) {
      properties.add('position')
    }
    if (zIndexApplies && box.zIndex !== null) properties.add('z-index')
    if (properties.size > 0) contexts[box.id] = [...properties].sort()
  }
  return contexts
}
