import { basename, dirname } from 'node:path'
import { describe, expect, it } from 'vitest'
import { findCaseClashes } from '../helpers/find-case-clashes.ts'
import { listFiles } from './list-files.ts'

const files = listFiles()
const tests = files.filter((file) => /\.(test|spec)\.tsx?$/.test(file))

/** Whether a unit or component test has no file beside it that it could be testing. */
function isAlone(test: string) {
  const subject = basename(test).replace(/(\.(ssr|touch))?\.test\.tsx?$/, '')
  return !files.some(
    (file) =>
      dirname(file) === dirname(test) &&
      !tests.includes(file) &&
      basename(file).replace(/^_/, '').startsWith(`${subject}.`),
  )
}

describe('File layout', () => {
  it('has no names that differ only in case', () => {
    expect(findCaseClashes(files)).toEqual([])
  })

  it('has no tests in the root of the repository', () => {
    expect(tests.length).toBeGreaterThan(40)
    expect(tests.filter((file) => dirname(file) === '.')).toEqual([])
  })

  it('has no __tests__ folders', () => {
    expect(files.filter((file) => file.includes('__tests__/'))).toEqual([])
  })

  it('puts unit and component tests beside the file they test', () => {
    const alone = tests
      .filter((file) => /^(src|tests\/helpers)\//.test(file))
      .filter((file) => !/\.(integration|property)\./.test(file))
      .filter(isAlone)
    expect(alone).toEqual([])
  })
})
