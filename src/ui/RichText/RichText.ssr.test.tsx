import { renderToStaticMarkup } from 'react-dom/server'
import { I18nextProvider } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import { i18n } from '../../i18n/i18n.ts'
import type { Message } from '../../i18n/message.ts'
import { RichText } from './RichText.tsx'

const render = (message: Message) =>
  renderToStaticMarkup(
    <I18nextProvider i18n={i18n}>
      <RichText message={message} />
    </I18nextProvider>,
  ).replaceAll(/ (?:class|translate)="[^"]*"/g, '')

describe('RichText', () => {
  it('shows names in bold, CSS as code and lists of reasons', () => {
    expect(
      render({
        key: 'reason.heldByParent',
        values: { parent: 'Card', name: 'Modal', value: 9999 },
        list: ['z-index: 1', 'opacity: 0.95'],
      }),
    ).toBe(
      '<strong>Card</strong> is a stacking context because of <code>z-index: 1</code> and <code>opacity: 0.95</code>, so the <code>z-index: 9999</code> on <strong>Modal</strong> only counts inside it.',
    )
  })

  it.each([
    ['<b>x</b> {{name}}', '&lt;b&gt;x&lt;/b&gt; {{name}}'],
    ['</b><css>', '&lt;/b&gt;&lt;css&gt;'],
    ['{{parent}} $t(shell.undo)', '{{parent}} $t(shell.undo)'],
    ['Tom &amp; Jo', 'Tom &amp;amp; Jo'],
  ])('shows the name %s as typed', (name, expected) => {
    expect(
      render({ key: 'message.movedInto', values: { name, parent: 'Card' } }),
    ).toBe(`<strong>${expected}</strong> moved into <strong>Card</strong>`)
  })

  it('shows a listed name as typed', () => {
    expect(render({ key: 'explain.coveredBy', list: ['<b>x</b>', 'B'] })).toBe(
      'Covered by <strong>&lt;b&gt;x&lt;/b&gt;</strong> and <strong>B</strong>',
    )
  })
})
