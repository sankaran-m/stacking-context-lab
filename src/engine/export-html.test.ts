import { describe, expect, it } from 'vitest'
import { geometry } from '../../tests/helpers/build-geometry.ts'
import {
  child,
  parent,
  scene,
  startingScene,
} from '../../tests/helpers/build-scene.ts'
import { exportHtml } from './export-html.ts'

describe('exportHtml', () => {
  it('writes fixed readable class names, drawn sizes and no scripts for normal scenes', () => {
    const start = startingScene()
    const html = exportHtml(
      start,
      geometry({
        Header: [40, 24, 640, 120],
        Card: [40, 150, 460, 490],
        Modal: [190, 74, 450, 264],
        'Section 1': [40, 354, 640, 594],
        'Section 2': [40, 618, 640, 858],
      }),
      'z-index trap',
    )
    expect(html).toContain('<title>z-index trap</title>')
    expect(html).toContain('class="blk parent"')
    expect(html).toContain('class="blk child"')
    // Drawn size of Card includes the room added for its children.
    expect(html).toContain('width: 420px; height: 340px;')
    expect(html).not.toContain('<script>')
    expect(html).not.toContain('data-box=')
    expect(html).not.toContain('aria-')
    expect(html).not.toContain('<svg')
  })

  it('escapes HTML characters in the title and box names', () => {
    const input = scene([parent('<b>x</b> & "y"')])
    const html = exportHtml(
      input,
      geometry({ '<b>x</b> & "y"': [0, 0, 200, 100] }),
      '<script>alert(1)</script>',
    )
    expect(html).toContain(
      '<title>&lt;script&gt;alert(1)&lt;/script&gt;</title>',
    )
    expect(html).toContain('<b>&lt;b&gt;x&lt;/b&gt; &amp; &quot;y&quot;</b>')
    expect(html).not.toContain('<b>x</b>')
  })

  it('uses dialog and popover elements with one opening script for top-layer boxes', () => {
    const input = scene([
      parent('Card', {
        clip: true,
        children: [
          child('Modal', { position: 'fixed', topLayer: 'dialog' }),
          child('Menu', { position: 'fixed', topLayer: 'popover' }),
        ],
      }),
    ])
    const html = exportHtml(
      input,
      geometry({
        Card: [0, 0, 300, 200],
        Modal: [20, 20, 220, 120],
        Menu: [40, 40, 240, 140],
      }),
      'Modal and menu',
    )
    expect(html).toContain('<dialog class="blk child" data-open="modal"')
    expect(html).toContain(
      '<div class="blk child" popover="manual" data-open="popover"',
    )
    expect(html).toContain(
      'overflow: visible; max-width: none; max-height: none;',
    )
    expect(html).toContain('overflow: clip;')
    expect(html).toContain('dialog::backdrop')
    expect(html).toContain('showModal()')
    expect(html).toContain('showPopover()')
  })
})
