import type {
  ChildBox,
  Display,
  Option,
  ParentBox,
  Scene,
} from '../../src/engine/scene.ts'

type ParentInput = Partial<Omit<ParentBox, 'options'>> & { options?: Option[] }

/** Test boxes use their name as id. The defaults are an absolute box with z-index 1. */
export function child(name: string, values: Partial<ChildBox> = {}): ChildBox {
  return {
    id: name,
    name,
    color: 'blue',
    position: 'absolute',
    zIndex: 1,
    x: 16,
    y: 48,
    width: 112,
    height: 112,
    stickyTop: 0,
    topLayer: null,
    ...values,
  }
}

export function parent(name: string, values: ParentInput = {}): ParentBox {
  const { options = [], ...rest } = values
  return {
    ...child(name, { x: 200, y: 150, width: 200, height: 200 }),
    display: 'block',
    clip: false,
    extraLeft: 0,
    extraTop: 0,
    children: [],
    ...rest,
    options: {
      isolation: options.includes('isolation'),
      opacity: options.includes('opacity'),
      transform: options.includes('transform'),
      filter: options.includes('filter'),
    },
  }
}

export function scene(boxes: ParentBox[], display: Display = 'block'): Scene {
  return { file: 'z-index-trap', display, boxes }
}

export function startingScene(): Scene {
  const section = { position: 'static', zIndex: null, x: 0, y: 0 } as const
  return scene([
    parent('Header', { position: 'fixed', zIndex: 10 }),
    parent('Card', {
      position: 'relative',
      children: [child('Modal', { position: 'fixed', zIndex: 9999 })],
    }),
    parent('Section 1', section),
    parent('Section 2', section),
  ])
}
