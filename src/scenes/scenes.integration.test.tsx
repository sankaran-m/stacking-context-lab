import { beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { expectedContexts } from '../../tests/helpers/expected-contexts.ts'
import { findContexts } from '../../tests/helpers/find-contexts.ts'
import { comparePaint, stackBoxes } from '../engine/paint-order.ts'
import type { TopLayer } from '../engine/scene.ts'
import { moveLayer } from '../state/box-commands.ts'
import {
  setClip,
  setDisplay,
  setOption,
  setPortal,
  setPosition,
  setTopLayer,
  setZIndex,
} from '../state/property-commands.ts'
import { store } from '../state/store.ts'
import { findFront } from '../test/find-front.ts'
import { getBox, getFrame } from '../test/interact.ts'
import { renderApp } from '../test/render-app.tsx'
import { bannerBehindPhoto } from './banner-behind-photo.ts'
import { cutOffMenu } from './cut-off-menu.ts'
import { datePickerInRow } from './date-picker-in-row.ts'
import { drawerAndAlert } from './drawer-and-alert.ts'
import { fixedVideoPlayer } from './fixed-video-player.ts'
import { galleryArrow } from './gallery-arrow.ts'
import { hiddenRibbon } from './hidden-ribbon.ts'
import { modalAndMenu } from './modal-and-menu.ts'
import { photoAndCaption } from './photo-and-caption.ts'
import { portaledTooltip } from './portaled-tooltip.ts'
import type { SceneFile } from './scene-file.ts'
import { fileOf, sceneFiles } from './scene-files.ts'
import { stickyToolbar } from './sticky-toolbar.ts'
import { zIndexTrap } from './z-index-trap.ts'

const scroller = () => document.querySelector('[data-part="scroller"]')!

async function scrollTo(top: number) {
  const { frame } = store.get().session.geometry!
  const before = frame.top - scroller().scrollTop
  scroller().scrollTo({ top })
  await expect
    .poll(() => store.get().session.geometry!.frame.top)
    .toBe(before + scroller().scrollTop)
}

/** Every pair of boxes that the browser stacks in another order than the engine. */
function findDifferences() {
  const boxes = stackBoxes(store.get().scene)
  return boxes.flatMap((a, index) =>
    boxes.slice(index + 1).flatMap((b) => {
      const painted = findFront(a.box.id, b.box.id)
      const front = comparePaint(a, b) > 0 ? a.box.id : b.box.id
      return painted && painted[0] !== front ? [`${front} in front`] : []
    }),
  )
}

/** The browser and the engine agree, and nothing but the boxes creates stacking contexts. */
async function checkStacking() {
  for (const top of [0, 200]) {
    await scrollTo(top)
    expect(findDifferences()).toEqual([])
  }
  await scrollTo(0)
  expect(findContexts(getFrame())).toEqual(expectedContexts(store.get().scene))
}

const isSolved = (file: SceneFile) => file.isSolved(store.get().scene)
const open = (file: SceneFile) => renderApp({ scene: file.scene })
const fix = (name: string) => page.getByRole('button', { name, exact: true })

type Change = [description: string, change: () => void]

const id = (file: SceneFile, name: string) => `${file.scene.file}.${name}`
const later = (id: string, target: string) => () =>
  moveLayer(id, { side: 'after', target })
const toStage = (id: string) => () =>
  moveLayer(id, { side: 'inside', target: null })

const inTopLayer = (id: string, topLayer: TopLayer) => () =>
  setTopLayer(id, topLayer)

/** For each scene: what does not solve it, then what does. */
const scenes: [SceneFile, unsolved: Change[], solved: Change[]][] = [
  [
    zIndexTrap,
    [['Modal to 99999', () => setZIndex('modal', 99999)]],
    [
      ['Card to auto', () => setZIndex('card', null)],
      ['Card to 11', () => setZIndex('card', 11)],
      ['Modal to the Stage', toStage('modal')],
    ],
  ],
  [
    photoAndCaption,
    [
      ['Caption to 1', () => setZIndex(id(photoAndCaption, 'caption'), 1)],
      [
        'Caption after Menu',
        later(id(photoAndCaption, 'caption'), id(photoAndCaption, 'menu')),
      ],
    ],
    [
      [
        'Caption after Photo',
        later(id(photoAndCaption, 'caption'), id(photoAndCaption, 'photo')),
      ],
      [
        'Photo to static',
        () => setPosition(id(photoAndCaption, 'photo'), 'static'),
      ],
      [
        'Caption and Menu to 1',
        () => {
          setZIndex(id(photoAndCaption, 'caption'), 1)
          setZIndex(id(photoAndCaption, 'menu'), 1)
        },
      ],
    ],
  ],
  [
    bannerBehindPhoto,
    [
      [
        'Banner to 9999',
        () => setZIndex(id(bannerBehindPhoto, 'banner'), 9999),
      ],
    ],
    [
      [
        'Banner to relative',
        () => setPosition(id(bannerBehindPhoto, 'banner'), 'relative'),
      ],
      [
        'Product to flex',
        () => setDisplay(id(bannerBehindPhoto, 'product'), 'flex'),
      ],
    ],
  ],
  [
    stickyToolbar,
    [
      ['Toolbar to 0', () => setZIndex(id(stickyToolbar, 'toolbar'), 0)],
      [
        'Toolbar after Article',
        later(id(stickyToolbar, 'toolbar'), id(stickyToolbar, 'article')),
      ],
    ],
    [
      ['Toolbar to 1', () => setZIndex(id(stickyToolbar, 'toolbar'), 1)],
      ['Toolbar to 9999', () => setZIndex(id(stickyToolbar, 'toolbar'), 9999)],
      [
        'Article to static',
        () => setPosition(id(stickyToolbar, 'article'), 'static'),
      ],
    ],
  ],
  [
    galleryArrow,
    [['Toolbar to 3', () => setZIndex(id(galleryArrow, 'toolbar'), 3)]],
    [
      [
        'isolation on Gallery',
        () => setOption(id(galleryArrow, 'gallery'), 'isolation', true),
      ],
      ['Gallery to 0', () => setZIndex(id(galleryArrow, 'gallery'), 0)],
      [
        'Toolbar to 3 and Menu to 4',
        () => {
          setZIndex(id(galleryArrow, 'toolbar'), 3)
          setZIndex(id(galleryArrow, 'menu'), 4)
        },
      ],
    ],
  ],
  [
    hiddenRibbon,
    [
      ['Ribbon to 1', () => setZIndex(id(hiddenRibbon, 'ribbon'), 1)],
      ['Ribbon to 0', () => setZIndex(id(hiddenRibbon, 'ribbon'), 0)],
      ['Ribbon to auto', () => setZIndex(id(hiddenRibbon, 'ribbon'), null)],
    ],
    [
      [
        'isolation on Quote',
        () => setOption(id(hiddenRibbon, 'quote'), 'isolation', true),
      ],
      ['Quote to 0', () => setZIndex(id(hiddenRibbon, 'quote'), 0)],
      [
        'Ribbon to auto and Text to relative',
        () => {
          setZIndex(id(hiddenRibbon, 'ribbon'), null)
          setPosition(id(hiddenRibbon, 'text'), 'relative')
        },
      ],
    ],
  ],
  [
    datePickerInRow,
    [
      [
        'Date picker to 9999',
        () => setZIndex(id(datePickerInRow, 'date-picker'), 9999),
      ],
      ['Row 1 to 1', () => setZIndex(id(datePickerInRow, 'row-1'), 1)],
    ],
    [
      [
        'no opacity on Row 1',
        () => setOption(id(datePickerInRow, 'row-1'), 'opacity', false),
      ],
      [
        'no opacity on Row 2',
        () => setOption(id(datePickerInRow, 'row-2'), 'opacity', false),
      ],
      ['Date picker to the Stage', toStage(id(datePickerInRow, 'date-picker'))],
      [
        'Row 1 to relative and 1',
        () => {
          setPosition(id(datePickerInRow, 'row-1'), 'relative')
          setZIndex(id(datePickerInRow, 'row-1'), 1)
        },
      ],
    ],
  ],
  [
    fixedVideoPlayer,
    [
      ['Player to 9999', () => setZIndex(id(fixedVideoPlayer, 'player'), 9999)],
      [
        'Player to sticky',
        () => setPosition(id(fixedVideoPlayer, 'player'), 'sticky'),
      ],
      [
        'filter instead of transform',
        () => {
          setOption(id(fixedVideoPlayer, 'article'), 'filter', true)
          setOption(id(fixedVideoPlayer, 'article'), 'transform', false)
        },
      ],
    ],
    [
      [
        'no transform on Article',
        () => setOption(id(fixedVideoPlayer, 'article'), 'transform', false),
      ],
      ['Player to the Stage', toStage(id(fixedVideoPlayer, 'player'))],
    ],
  ],
  [
    drawerAndAlert,
    [
      ['Drawer to auto', () => setZIndex(id(drawerAndAlert, 'drawer'), null)],
      ['Drawer to 5', () => setZIndex(id(drawerAndAlert, 'drawer'), 5)],
    ],
    [
      ['Alert to 30', () => setZIndex(id(drawerAndAlert, 'alert'), 30)],
      ['Drawer to 15', () => setZIndex(id(drawerAndAlert, 'drawer'), 15)],
      [
        'Alert after Drawer',
        later(id(drawerAndAlert, 'alert'), id(drawerAndAlert, 'drawer')),
      ],
    ],
  ],
  [
    cutOffMenu,
    [
      ['Menu to 9999', () => setZIndex(id(cutOffMenu, 'menu'), 9999)],
      ['Panel to 9999', () => setZIndex(id(cutOffMenu, 'panel'), 9999)],
      ['Panel to visible', () => setClip(id(cutOffMenu, 'panel'), false)],
      ['Panel to static', () => setPosition(id(cutOffMenu, 'panel'), 'static')],
    ],
    [
      ['Menu to the Stage', toStage(id(cutOffMenu, 'menu'))],
      ['Menu to fixed', () => setPosition(id(cutOffMenu, 'menu'), 'fixed')],
    ],
  ],
  [
    modalAndMenu,
    [
      ['Card to 11', () => setZIndex(id(modalAndMenu, 'card'), 11)],
      ['Card to auto', () => setZIndex(id(modalAndMenu, 'card'), null)],
      ['Modal as a dialog', inTopLayer(id(modalAndMenu, 'modal'), 'dialog')],
      ['Menu as a popover', inTopLayer(id(modalAndMenu, 'menu'), 'popover')],
    ],
    [
      [
        'Modal as a dialog, Menu as a popover',
        () => {
          setTopLayer(id(modalAndMenu, 'modal'), 'dialog')
          setTopLayer(id(modalAndMenu, 'menu'), 'popover')
        },
      ],
      [
        'Modal and Menu to the Stage',
        () => {
          toStage(id(modalAndMenu, 'modal'))()
          toStage(id(modalAndMenu, 'menu'))()
        },
      ],
      [
        'Card to auto and visible',
        () => {
          setZIndex(id(modalAndMenu, 'card'), null)
          setClip(id(modalAndMenu, 'card'), false)
        },
      ],
    ],
  ],
  [
    portaledTooltip,
    [
      [
        'Tooltip to 9999',
        () => setZIndex(id(portaledTooltip, 'tooltip'), 9999),
      ],
      ['Card to 100', () => setZIndex(id(portaledTooltip, 'card'), 100)],
      [
        'Tooltip as a popover',
        inTopLayer(id(portaledTooltip, 'tooltip'), 'popover'),
      ],
    ],
    [
      [
        'Tooltip portaled',
        () => setPortal(id(portaledTooltip, 'tooltip'), true),
      ],
      ['Tooltip to the Stage', toStage(id(portaledTooltip, 'tooltip'))],
    ],
  ],
]

describe('Scenes', () => {
  it('has a test for each one here', () => {
    expect(scenes.map(([file]) => file)).toEqual(sceneFiles)
  })

  describe.each(
    scenes.map((scene) => [scene[0].scene.file, ...scene] as const),
  )('%s', (_name, file, unsolved, solved) => {
    beforeEach(() => open(file))

    it('is stacked by the browser as the engine says', async () => {
      await checkStacking()
      expect(isSolved(file)).toBe(false)
    })

    it.each(unsolved)('stays unsolved after: %s', async (_, change) => {
      change()
      await checkStacking()
      expect(isSolved(file)).toBe(false)
    })

    it.each(solved)('is solved after: %s', async (_, change) => {
      change()
      await checkStacking()
      expect(isSolved(file)).toBe(true)
    })
  })
})

describe('Offered fixes', () => {
  it.each<[file: string, name: string, solves: boolean]>([
    ['z-index-trap', 'Set Card to z-index: auto', true],
    ['z-index-trap', 'Move Modal to the Stage', true],
    ['z-index-trap', 'Set Card to z-index: 11', true],
    ['photo-and-caption', 'Set Caption to z-index: 1', false],
    ['gallery-arrow', 'Set Toolbar to z-index: 3', false],
    ['hidden-ribbon', 'Set Ribbon to z-index: 1', false],
    ['hidden-ribbon', 'Add isolation: isolate to Quote', true],
    ['date-picker-in-row', 'Remove opacity from Row 1', true],
    ['date-picker-in-row', 'Move Date picker to the Stage', true],
    ['fixed-video-player', 'Remove transform from Article', true],
    ['fixed-video-player', 'Move Player to the Stage', true],
    ['drawer-and-alert', 'Set Alert to z-index: 21', true],
    ['cut-off-menu', 'Remove overflow: clip from Panel', false],
    ['cut-off-menu', 'Move Menu to the Stage', true],
    ['cut-off-menu', 'Set Menu to position: fixed', true],
    ['modal-and-menu', 'Set Card to z-index: 11', false],
    ['modal-and-menu', 'Set Card to z-index: auto', false],
  ])('offers in %s: "%s", which solves it: %s', async (name, label, solves) => {
    const file = fileOf({ file: name })
    await open(file)
    await fix(label).first().click()
    expect(isSolved(file)).toBe(solves)
  })

  it('brings the sticky toolbar to the front, once Article covers it', async () => {
    await open(stickyToolbar)
    await scrollTo(200)
    await fix('Set Toolbar to z-index: 1').click()
    expect(isSolved(stickyToolbar)).toBe(true)
  })
})

describe('Fixed video player', () => {
  const top = () =>
    getBox(id(fixedVideoPlayer, 'player')).getBoundingClientRect().top

  it('scrolls away with Article', async () => {
    await open(fixedVideoPlayer)
    const before = top()
    await scrollTo(200)
    expect(top()).toBe(before - 200)
  })

  it('stays in place without the transform', async () => {
    await open(fixedVideoPlayer)
    setOption(id(fixedVideoPlayer, 'article'), 'transform', false)
    await scrollTo(0)
    const before = top()
    await scrollTo(200)
    expect(top()).toBe(before)
  })
})
