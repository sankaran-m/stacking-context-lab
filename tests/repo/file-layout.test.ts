import { execFileSync } from 'node:child_process'
import { basename, dirname } from 'node:path'
import { describe, expect, it } from 'vitest'
import { findCaseClashes } from '../helpers/find-case-clashes.ts'

/** Every file that is or could be committed. */
const files = execFileSync(
  'git',
  ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
  { encoding: 'utf8' },
)
  .split('\0')
  .filter(Boolean)
const tests = files.filter((file) => /\.(test|spec)\.tsx?$/.test(file))

describe('File layout', () => {
  it('has no names that differ only in case', () => {
    expect(findCaseClashes(files)).toEqual([])
  })

  it('has no tests in the root and no __tests__ folders', () => {
    expect(tests.length).toBeGreaterThan(40)
    expect(tests.filter((file) => dirname(file) === '.')).toEqual([])
    expect(files.filter((file) => file.includes('__tests__/'))).toEqual([])
  })

  it('puts each unit and component test beside the file it tests', () => {
    const kinds = /\.(ssr|touch)?\.?test\.tsx?$/
    const isAlone = (test: string) => {
      const subject = basename(test).replace(kinds, '')
      return !files.some(
        (file) =>
          dirname(file) === dirname(test) &&
          !tests.includes(file) &&
          basename(file).replace(/^_/, '').startsWith(`${subject}.`),
      )
    }
    const alone = tests
      .filter((file) => /^(src|tests\/helpers)\//.test(file))
      .filter((file) => !/\.(integration|property)\./.test(file))
      .filter(isAlone)
    expect(alone).toEqual([])
  })
})
