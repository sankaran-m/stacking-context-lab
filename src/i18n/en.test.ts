import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import en from './en.json'

/**
 * Groups whose part of the app does not exist yet. A group leaves this list when all of its
 * texts are in use, and the list is empty when the first version is complete.
 */
const notBuiltYet = [
  'shell',
  'panel',
  'stage',
  'box',
  'newName',
  'hint',
  'view3d',
  'layers',
  'properties',
  'note',
  'explain',
  'positioned',
  'check',
  'reason',
  'fix',
  'scene',
  'message',
  'shortcut',
  'key',
]

type Texts = { [key: string]: string | Texts }

function flatten(texts: Texts, prefix = ''): [key: string, text: string][] {
  return Object.entries(texts).flatMap(([name, value]) =>
    typeof value === 'string'
      ? [[prefix + name, value] as [string, string]]
      : flatten(value, `${prefix}${name}.`),
  )
}

/** A key counts as used when code contains it, or builds it, as in `color.${name}`. */
function findUnused(keys: string[], code: string) {
  return keys
    .map((key) => key.replace(/_(one|other)$/, ''))
    .filter((key) => {
      const group = key.slice(0, key.lastIndexOf('.') + 1)
      return !code.includes(`'${key}'`) && !code.includes('`' + group + '${')
    })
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

describe('the English catalogue', () => {
  const entries = flatten(en)
  const keys = entries.map(([key]) => key)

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

  it('has no unused texts', () => {
    const code = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter(
        (file) => /\.tsx?$/.test(file) && !/\.test\.|__tests__\//.test(file),
      )
      .map((file) => readFileSync(`src/${file}`, 'utf8'))
      .join('\n')
    const unused = findUnused(keys, code)
    expect(unused.filter((key) => !notBuiltYet.includes(groupOf(key)))).toEqual(
      [],
    )
    // Finished groups must leave the list, so they stay checked.
    const unfinished = new Set(unused.map(groupOf))
    expect(notBuiltYet.filter((group) => !unfinished.has(group))).toEqual([])
  })

  it('recognizes how code uses a text', () => {
    const code = "text('a.used'); text(`color.${name}`); text('a.plural')"
    expect(
      findUnused(['a.used', 'a.unused', 'color.blue', 'a.plural_one'], code),
    ).toEqual(['a.unused'])
  })
})
