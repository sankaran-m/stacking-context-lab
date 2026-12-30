import { readFileSync } from 'node:fs'

/** Edges on the Stage canvas: left, top, right, bottom. */
export type Edges = [left: number, top: number, right: number, bottom: number]

export type Position = 'static' | 'relative' | 'absolute' | 'fixed' | 'sticky'
export type Display = 'block' | 'flex'
export type Option = 'isolation' | 'opacity' | 'transform' | 'filter'

/** Fields with their default value are left out. See openspec/design/README.md. */
export interface ExpectedBox {
  name: string
  color: string
  position: Position
  /** null means auto. */
  z: number | null
  x: number
  y: number
  w: number
  h: number
  stickyTop?: number
  display?: Display
  options?: Option[]
  extraLeft?: number
  extraTop?: number
  children?: ExpectedBox[]
}

export interface ExpectedScene {
  display: Display
  boxes: ExpectedBox[]
}

/** A heading or sentence, a check on a trapped box, or a reason one box covers another. */
export type ExpectedExplanation =
  | string
  | { check: boolean; title: string; detail: string }
  | {
      title: string
      compared: { box: string; carries?: string; level: string }[]
      reason: string
      fixes: string[]
    }

export interface ExpectedDescription {
  box: string
  createsContext: boolean
  because: string[]
  level: number | 'flow'
  note: string
  css: string
  explain: ExpectedExplanation[]
  trappedFixes: string[]
}

export type ExpectedAction =
  | { type: 'setPosition'; box: string; value: Position }
  | { type: 'setOption'; box: string; option: Option; value: boolean }
  | { type: 'move'; box: string; by: [x: number, y: number] }
  | {
      type: 'resize'
      box: string
      handle: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'
      by: [x: number, y: number]
      shift: boolean
    }
  | { type: 'reparent'; box: string; to: string | null }
  | { type: 'duplicate' | 'delete' | 'keepSize'; box: string }
  | { type: 'addBox'; times: number }
  | { type: 'addChild'; to: string; times: number }

interface ExpectedCase {
  case: string
  scene: ExpectedScene
  positions: Record<string, Edges>
}

export interface SceneCase extends ExpectedCase {
  /** Bottom to top. */
  paintOrder: string[]
  boxes: ExpectedDescription[]
}

export interface ActionCase extends ExpectedCase {
  action: ExpectedAction
  result: ExpectedScene
  selected: string | null
  message: string | null
}

const file = new URL(
  '../openspec/design/expected-results.jsonl',
  import.meta.url,
)
const cases = readFileSync(file, 'utf8')
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line) as SceneCase | ActionCase)

export const sceneCases = cases.filter((c) => 'paintOrder' in c)
export const actionCases = cases.filter((c) => 'action' in c)

/**
 * Lists every difference as "path: expected …, got …", or nothing if the values match.
 * Numbers may differ by `tolerance`, which allows for sub-pixel layout.
 */
export function differences(
  expected: unknown,
  actual: unknown,
  tolerance = 0,
  path = '',
): string[] {
  if (typeof expected === 'number' && typeof actual === 'number') {
    if (Math.abs(expected - actual) <= tolerance) return []
  } else if (isObject(expected) && isObject(actual)) {
    if (Array.isArray(expected) === Array.isArray(actual)) {
      const keys = new Set([...Object.keys(expected), ...Object.keys(actual)])
      return [...keys].flatMap((key) =>
        differences(
          expected[key],
          actual[key],
          tolerance,
          path ? `${path}.${key}` : key,
        ),
      )
    }
  } else if (Object.is(expected, actual)) return []
  return [
    `${path || 'value'}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
  ]
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Runs `compute` on every case and lists the differences, each starting with the case name. */
export function runCases<Case extends ExpectedCase>(
  casesToRun: Case[],
  expected: (c: Case) => unknown,
  compute: (c: Case) => unknown,
  tolerance = 0,
): string[] {
  return casesToRun.flatMap((c) =>
    differences(expected(c), compute(c), tolerance).map(
      (difference) => `${c.case} > ${difference}`,
    ),
  )
}
