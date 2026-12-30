import type { Fix } from '../engine/fixes.ts'
import { moveLayer } from './box-commands.ts'
import { changeProperties } from './property-commands.ts'

/** Applies a fix. Every box stays where it is on screen, if it can. */
export function runFix(fix: Fix) {
  if (fix.type === 'change') changeProperties(fix.id, fix.change)
  else moveLayer(fix.id, { side: 'inside', target: null })
}
