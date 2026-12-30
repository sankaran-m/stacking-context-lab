import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { geometry, overlapping } from '../../tests/helpers/build-geometry.ts'
import {
  child,
  parent,
  scene,
  startingScene,
} from '../../tests/helpers/build-scene.ts'
import {
  runCases,
  sceneCases,
  type ExpectedExplanation,
} from '../../tests/helpers/expected-results.ts'
import { findUnusedTexts } from '../../tests/helpers/find-unused-texts.ts'
import { toScene } from '../../tests/helpers/scene-from-case.ts'
import { cssLines, cssText } from '../engine/css-lines.ts'
import { describeZIndex } from '../engine/describe-z-index.ts'
import { explain, type Explanation } from '../engine/explanation.ts'
import type { Fix } from '../engine/fixes.ts'
import { normalFlow, stackBoxes } from '../engine/paint-order.ts'
import type { Position, Scene } from '../engine/scene.ts'
import en from './en.json'
import { toPlainText } from './format.ts'
import { i18n } from './i18n.ts'
import type { Message } from './message.ts'

/**
 * Groups whose part of the app does not exist yet. A group leaves this list when all of its
 * texts are in use, and the list is empty when the first version is complete.
 */
const notBuiltYet = [
  'scene',
  'clip',
  'topLayer',
  'shell',
  'stage',
  'hint',
  'view3d',
  'explain',
  'message',
  'shortcut',
]

type Texts = { [key: string]: string | Texts }

function flatten(texts: Texts, prefix = ''): [key: string, text: string][] {
  return Object.entries(texts).flatMap(([name, value]) =>
    typeof value === 'string'
      ? [[prefix + name, value] as [string, string]]
      : flatten(value, `${prefix}${name}.`),
  )
}

const groupOf = (key: string) => key.slice(0, key.indexOf('.'))

/** Splits a text into sentences without tags or the names of placeholders. */
function sentences(text: string) {
  return text
    .replace(/<(names|reasons)\/>|\{+[^{}]+\}+/g, '{}')
    .replace(/<\/?(b|css)>/g, '')
    .split(/(?<=\.)\s+(?=[\p{Lu}{])/u)
    .map((sentence) => sentence.trim().replace(/\.$/, ''))
    .filter(Boolean)
}

/**
 * Texts are in every table column but the first, and in lines with a middle dot.
 * Notes in italics, CSS in backticks and values on their own are not texts.
 */
function approvedTexts(markdown: string) {
  const [, tables = ''] = markdown.split('## Top bar and layout')
  return tables
    .split('\n')
    .flatMap((line, index, lines) => {
      if (!line.startsWith('|')) return line.includes(' · ') ? [line] : []
      const isHeader = lines[index + 1]?.startsWith('| -')
      if (isHeader || line.startsWith('| -')) return []
      const cells = line.split('|').slice(1, -1)
      // In the shortcut table, the first column is the text and the second is the keys.
      const isShortcut = /^\s*(`[^`]+`( or )?)+\s*$/.test(cells[1] ?? '')
      return isShortcut ? cells.slice(0, 1) : cells.slice(1)
    })
    .flatMap((cell) => cell.split(' · '))
    .map((text) => text.replace(/_[^_]+_|`[^`]+`/g, '').trim())
    .filter((text) => text && !/^\{\w+\}$/.test(text))
}

/** The code of the app, without tests and their helpers. */
function readSources() {
  return readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.|^test\//.test(file))
    .map((file) => readFileSync(`src/${file}`, 'utf8'))
}

describe('English catalogue', () => {
  const entries = flatten(en)
  const unused = findUnusedTexts(
    entries.map(([key]) => key),
    readSources(),
  )

  it('has every approved text', () => {
    const page = readFileSync('index.html', 'utf8').replace(/\s+/g, ' ')
    const known = new Set(entries.flatMap(([, text]) => sentences(text)))
    const approved = approvedTexts(
      readFileSync('openspec/design/wording.md', 'utf8'),
    )
    expect(approved.length).toBeGreaterThan(150)
    expect(
      approved.filter(
        (text) =>
          !page.includes(text) &&
          !sentences(text).every((sentence) => known.has(sentence)),
      ),
    ).toEqual([])
  })

  it('has no unused texts in the groups that are finished', () => {
    expect(unused.filter((key) => !notBuiltYet.includes(groupOf(key)))).toEqual(
      [],
    )
  })

  it('lists no finished group as unfinished', () => {
    const unfinished = new Set(unused.map(groupOf))
    expect(notBuiltYet.filter((group) => !unfinished.has(group))).toEqual([])
  })
})

describe('Explanations in English', () => {
  const text = (message: Message) => toPlainText(i18n, message)
  const join = (messages: Message[]) => messages.map(text).join(' ')
  const labels = (fixes: Fix[]) => fixes.map(({ label }) => text(label))

  /** Writes an explanation in the form of the recorded cases. */
  function write(explanation: Explanation): ExpectedExplanation[] {
    const { title, anchor, checks, entries, nothingOverlaps } = explanation
    return [
      text(title),
      ...(anchor.length > 0 ? [join(anchor)] : []),
      ...checks.map(({ hasPassed, title, detail }) => ({
        check: hasPassed,
        title: text(title),
        detail: text(detail),
      })),
      ...entries.map(({ title, compared, reason, fixes }) => ({
        title: text(title),
        compared: compared.map(({ box, carries, level }) => ({
          box: box.name,
          ...(carries && { carries: carries.name }),
          level:
            level === null ? text({ key: 'explain.normalFlow' }) : `${level}`,
        })),
        reason: join(reason),
        fixes: labels(fixes),
      })),
      ...(nothingOverlaps ? [text(nothingOverlaps)] : []),
    ]
  }

  describe('Recorded cases', () => {
    it('matches every recorded note, explanation, fix and line of CSS', () => {
      const found = runCases(
        sceneCases,
        ({ boxes }) => boxes,
        (c) => {
          const input = toScene(c.scene)
          const positions = geometry(c.positions)
          return stackBoxes(input).map((stacked) => {
            const { box, createsContext, reasons, level } = stacked
            const explanation = explain(input, positions, box.id)
            return {
              box: box.name,
              createsContext,
              because: reasons,
              level: level === normalFlow ? 'flow' : level,
              note: text(describeZIndex(stacked).message),
              css: cssText(cssLines(input, positions, box.id)),
              explain: write(explanation),
              trappedFixes: labels(explanation.trappedFixes),
            }
          })
        },
      )
      expect(found).toEqual([])
    })
  })

  const plain = { position: 'relative', zIndex: null } as const
  const inFlow = { position: 'static', zIndex: null } as const
  const explainIn = (input: Scene, name: string) =>
    explain(input, overlapping(input), name)
  const coveredIn = (input: Scene, name: string) =>
    explainIn(input, name).entries.filter(({ isCovered }) => isCovered)

  /** The scene the lab opens with, after a change to Card. */
  function withCard(change: Parameters<typeof parent>[1] = {}) {
    const { display, boxes } = startingScene()
    return scene(
      boxes.map((box) =>
        box.name === 'Card'
          ? parent('Card', {
              position: 'relative',
              children: box.children,
              ...change,
            })
          : box,
      ),
      display,
    )
  }

  describe('Reasons', () => {
    const reasonIn = (input: Scene, name: string) =>
      join(coveredIn(input, name)[0]!.reason)

    it('explains a trapped box with the final comparison only', () => {
      expect(reasonIn(startingScene(), 'Modal')).toBe(
        'On the Stage, Header is at level 10 and Card is at level 1. The higher level is in front.',
      )
    })

    it.each([
      [
        'a tie',
        scene([parent('A'), parent('B')]),
        'A',
        'On the Stage, B and A are both at level 1. When levels match, the box that comes later in the DOM is in front. Here, that’s B.',
      ],
      [
        'a tie in normal flow',
        scene([parent('A', inFlow), parent('B', inFlow)]),
        'A',
        'On the Stage, B and A are both in normal flow. The box that comes later in the DOM is in front. Here, that’s B.',
      ],
      [
        'a positioned box over normal flow',
        scene([parent('A', plain), parent('B', inFlow)]),
        'B',
        'On the Stage, A is at level 0 and B is in normal flow. Normal flow sits below level 0. A is at level 0 because its z-index is auto.',
      ],
      [
        'a negative level',
        scene([parent('A', { zIndex: -1 }), parent('B', inFlow)]),
        'A',
        'On the Stage, A is at level -1 and B is in normal flow. Negative levels sit behind normal flow.',
      ],
      [
        'a child behind its own parent',
        scene([
          parent('A', { ...plain, children: [child('C', { zIndex: -1 })] }),
        ]),
        'C',
        'A isn’t a stacking context, so the z-index: -1 on C counts on the Stage and puts it behind its own parent.',
      ],
      [
        'a static child',
        scene([
          parent('A', { ...plain, children: [child('C', inFlow)] }),
          parent('B'),
        ]),
        'C',
        'C is static, so it’s stacked as part of A. On the Stage, B is at level 1 and A is at level 0. The higher level is in front. A is at level 0 because its z-index is auto.',
      ],
      [
        'a level from another property',
        scene([
          parent('A', { ...inFlow, options: ['opacity'] }),
          parent('B', { zIndex: 2 }),
        ]),
        'A',
        'On the Stage, B is at level 2 and A is at level 0. The higher level is in front. A is at level 0 because of opacity: 0.95.',
      ],
      [
        'a covered child with a z-index in a stacking context',
        scene([
          parent('A', { children: [child('C', { zIndex: 5 })] }),
          parent('B', { zIndex: 2 }),
        ]),
        'C',
        'A is a stacking context because of z-index: 1, so the z-index: 5 on C only counts inside it. On the Stage, B is at level 2 and A is at level 1. The higher level is in front.',
      ],
      [
        'a covered child without a z-index in a stacking context',
        scene([
          parent('A', { children: [child('C', plain)] }),
          parent('B', { zIndex: 2 }),
        ]),
        'C',
        'A is a stacking context because of z-index: 1, so everything in it, including C, is stacked as one layer. On the Stage, B is at level 2 and A is at level 1. The higher level is in front.',
      ],
      [
        'boxes inside a stacking context',
        scene([
          parent('A', {
            children: [child('C', plain), child('D', { zIndex: 2 })],
          }),
        ]),
        'C',
        'Inside A, D is at level 2 and C is at level 0. The higher level is in front. C is at level 0 because its z-index is auto.',
      ],
    ])('explains %s', (_, input, name, expected) => {
      expect(reasonIn(input, name)).toBe(expected)
    })

    it('explains a covering child of a stacking context', () => {
      const input = scene([
        parent('A'),
        parent('B', { zIndex: 2, children: [child('D')] }),
      ])
      const apart = geometry({
        A: [0, 0, 100, 100],
        B: [200, 0, 300, 100],
        D: [50, 0, 150, 100],
      })
      expect(join(explain(input, apart, 'A').entries[0]!.reason)).toBe(
        'D is inside B, which is a stacking context, so B’s level is the one that counts. On the Stage, B is at level 2 and A is at level 1. The higher level is in front.',
      )
    })
  })

  describe('Anchor of a box', () => {
    const inside = (position: Position, stickyTop = 0) =>
      scene([
        parent('A', {
          ...plain,
          children: [child('C', { position, stickyTop })],
        }),
      ])
    const onStage = (position: Position, stickyTop = 0) =>
      scene([parent('C', { position, stickyTop })])

    it.each([
      [
        'static',
        onStage('static'),
        'Follows the normal flow of the page. left and top have no effect.',
      ],
      [
        'relative',
        onStage('relative'),
        'Positioned from its normal place on the page, which stays reserved for it.',
      ],
      [
        'sticky',
        onStage('sticky'),
        'Scrolls with the page until it reaches the top, then sticks.',
      ],
      [
        'sticky with a distance in a parent',
        inside('sticky', 20),
        'Scrolls with the page until it’s 20px from the top, then sticks. It never leaves its parent.',
      ],
      [
        'absolute in a parent',
        inside('absolute'),
        'Positioned from its parent, A.',
      ],
      [
        'absolute on the Stage',
        onStage('absolute'),
        'Positioned from the Stage, so it scrolls with the page.',
      ],
      [
        'fixed',
        onStage('fixed'),
        'Positioned from the viewport, so it stays put when you scroll.',
      ],
    ])('describes %s', (_, input, expected) => {
      expect(join(explainIn(input, 'C').anchor)).toBe(expected)
    })
  })

  describe('Checks for a fixed child', () => {
    const anchored = 'Fixed to the viewport. It stays put when you scroll.'
    const rows: [string, Scene, string, string, string][] = [
      [
        'the starting scene',
        startingScene(),
        'Modal is trapped in Card',
        anchored,
        'z-index: 9999 only counts inside Card. Card is a stacking context because of z-index: 1. To the rest of the page, everything in Card is at level 1.',
      ],
      [
        'transform on the parent',
        withCard({ options: ['transform'] }),
        'Modal is trapped in Card',
        'No longer fixed to the viewport. Card uses transform, so Modal is positioned from Card and scrolls with it.',
        'z-index: 9999 only counts inside Card. Card is a stacking context because of z-index: 1 and transform: translateZ(0). To the rest of the page, everything in Card is at level 1.',
      ],
      [
        'auto on the parent',
        withCard({ zIndex: null }),
        'Modal isn’t trapped in Card',
        anchored,
        'z-index: 9999 counts on the whole Stage. Card isn’t a stacking context, so it doesn’t hold anything back.',
      ],
    ]

    it.each(rows)('describes %s', (_, input, title, ...checks) => {
      const explanation = explainIn(input, 'Modal')
      expect(text(explanation.title)).toBe(title)
      expect(
        explanation.checks.map(
          ({ title, detail }) => `${text(title)}. ${text(detail)}`,
        ),
      ).toEqual(checks)
    })
  })

  describe('Fixes', () => {
    it.each([
      [
        'Modal in the starting scene',
        startingScene(),
        'Modal',
        [
          'Set Card to z-index: auto',
          'Move Modal to the Stage',
          'Set Card to z-index: 11',
        ],
      ],
      [
        'a parent with several causes',
        withCard({ options: ['transform'] }),
        'Modal',
        [
          'Remove transform from Card and set z-index: auto',
          'Move Modal to the Stage',
          'Set Card to z-index: 11',
        ],
      ],
      [
        'a child behind its parent',
        scene([
          parent('A', { ...plain, children: [child('C', { zIndex: -1 })] }),
        ]),
        'C',
        ['Add isolation: isolate to A', 'Set C to z-index: 1'],
      ],
      [
        'a static box',
        scene([parent('A', plain), parent('B', inFlow)]),
        'B',
        ['Set B to position: relative and z-index: 1'],
      ],
    ])('offers what works for %s', (_, input, name, expected) => {
      const { trappedFixes, entries } = explainIn(input, name)
      expect(
        labels([...trappedFixes, ...entries.flatMap(({ fixes }) => fixes)]),
      ).toEqual(expected)
    })
  })

  describe('Lists of boxes', () => {
    it('names the box that covers another', () => {
      const [entry, ...others] = coveredIn(startingScene(), 'Modal')
      expect(text(entry!.title)).toBe('Covered by Header')
      expect(others).toEqual([])
    })

    it('says when nothing overlaps the box', () => {
      const { nothingOverlaps } = explainIn(scene([parent('A')]), 'A')
      expect(text(nothingOverlaps!)).toBe(
        'Nothing overlaps A at the moment. Drag it over another box, or scroll the Stage.',
      )
    })
  })
})
