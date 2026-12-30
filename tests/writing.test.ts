import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const banned = {
  'em dash': /\u2014|&(mdash|#8212);/u,
  emoji: /\p{Emoji_Presentation}|\p{Extended_Pictographic}|\uFE0F/u,
  'filler character': /\u1E8B/u,
}

function findBanned(text: string) {
  return text.split('\n').flatMap((line, index) =>
    Object.entries(banned)
      .filter(([, pattern]) => pattern.test(line))
      .map(([name]) => `line ${index + 1}: ${name}`),
  )
}

describe('writing in the project', () => {
  it('has no em dashes, emojis or filler characters', () => {
    // Every file that is or could be committed.
    const files = execFileSync(
      'git',
      ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
      { encoding: 'utf8' },
    )
      .split('\0')
      .filter((file) => file && existsSync(file))
    expect(files.length).toBeGreaterThan(50)

    const found = files.flatMap((file) => {
      const text = readFileSync(file, 'utf8')
      const isBinary = text.includes('\0')
      return isBinary ? [] : findBanned(text).map((issue) => `${file} ${issue}`)
    })
    expect(found).toEqual([])
  })

  it('finds each of them', () => {
    expect(
      findBanned('fine: × ± · ’\na \u2014 b\n\u{1F916}\n\u2705\n\u1E8B'),
    ).toEqual([
      'line 2: em dash',
      'line 3: emoji',
      'line 4: emoji',
      'line 5: filler character',
    ])
  })
})
