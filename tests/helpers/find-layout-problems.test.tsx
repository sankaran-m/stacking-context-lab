import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { findLayoutProblems } from './find-layout-problems.ts'

const at = (left: number, top: number, width = 100) =>
  ({ position: 'absolute', left, top, width }) as const
const long = 'A sentence that needs several lines in a narrow column of text.'

async function find(content: React.ReactNode) {
  await page.viewport(400, 300)
  await render(content)
  return findLayoutProblems()
}

describe('findLayoutProblems', () => {
  it.each([
    [
      'texts that overlap',
      <>
        <p style={at(0, 40)}>One</p>
        <p style={at(10, 45)}>Two</p>
      </>,
      ['overlap: One and Two'],
    ],
    [
      'a text outside the window',
      <p style={at(380, 40)}>Outside</p>,
      ['outside the window: Outside'],
    ],
    [
      'a control outside the window',
      <button style={at(350, 40)} aria-label="Add" />,
      ['outside the window: Add'],
    ],
    [
      'a text that is cut off',
      <p style={{ ...at(0, 40, 50), whiteSpace: 'nowrap', overflow: 'clip' }}>
        {long}
      </p>,
      [`cut off: ${long}`],
    ],
    [
      'a text that overlaps one line of a paragraph',
      <>
        <p style={at(0, 40, 120)}>{long}</p>
        <p style={at(0, 60, 20)}>X</p>
      </>,
      [`overlap: ${long} and X`],
    ],
  ])('finds %s', async (_, content, expected) => {
    expect(await find(content)).toEqual(expected)
  })

  it.each([
    [
      'hidden text that keeps its space',
      <>
        <p style={at(0, 40)}>Shown</p>
        <p style={{ ...at(10, 45), visibility: 'hidden' }}>Hidden</p>
      </>,
    ],
    [
      'text that is scrolled out of view',
      <div style={{ ...at(0, 0), height: 100, overflow: 'auto' }}>
        <p style={{ height: 500 }}>First</p>
        <p>Last</p>
      </div>,
    ],
    [
      'names inside a paragraph of several lines',
      <p style={at(0, 40, 120)}>
        {long} <strong>Name</strong> {long}
      </p>,
    ],
    [
      'a text that ends with an ellipsis',
      <p
        style={{
          ...at(0, 40, 50),
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {long}
      </p>,
    ],
    [
      'what only screen readers get',
      <p role="status" style={{ ...at(0, 0, 1), overflow: 'hidden' }}>
        {long}
      </p>,
    ],
  ])('accepts %s', async (_, content) => {
    expect(await find(content)).toEqual([])
  })
})
