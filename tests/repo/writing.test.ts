import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { findBanned } from '../helpers/find-banned.ts'
import { listFiles } from './list-files.ts'

describe('Writing', () => {
  it('has no em dashes, emojis or filler characters in any file', () => {
    const files = listFiles()
    expect(files.length).toBeGreaterThan(50)
    const found = files.flatMap((file) => {
      const text = readFileSync(file, 'utf8')
      const isBinary = text.includes('\0')
      return isBinary ? [] : findBanned(text).map((issue) => `${file} ${issue}`)
    })
    expect(found).toEqual([])
  })
})
