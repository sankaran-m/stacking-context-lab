import { describe, expect, it } from 'vitest'
import { findCaseClashes } from './find-case-clashes.ts'

describe('findCaseClashes', () => {
  it('finds names that differ only in case', () => {
    expect(
      findCaseClashes(['ui/Messages.tsx', 'ui/messages.ts', 'ui/Icon.tsx']),
    ).toEqual(['ui/Messages, ui/messages'])
  })

  it('accepts one name with several endings, and one name in two folders', () => {
    expect(
      findCaseClashes([
        'ui/Icon.tsx',
        'ui/Icon.test.tsx',
        'ui/Icon.module.scss',
        'stage/icon.ts',
        '.gitignore',
      ]),
    ).toEqual([])
  })
})
