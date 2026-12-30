import type { BoxColor, Scene } from '../../src/engine/scene.ts'
import { child, parent, scene } from './build-scene.ts'
import type { ExpectedBox, ExpectedScene } from './expected-results.ts'

/** Turns a recorded scene into the app's own scene. Box names are unique, so they serve as ids. */
export function toScene({ display, boxes }: ExpectedScene): Scene {
  return scene(
    boxes.map((box) =>
      parent(box.name, {
        ...shared(box),
        display: box.display ?? 'block',
        options: box.options ?? [],
        extraLeft: box.extraLeft ?? 0,
        extraTop: box.extraTop ?? 0,
        children: (box.children ?? []).map((inner) =>
          child(inner.name, shared(inner)),
        ),
      }),
    ),
    display,
  )
}

function shared(box: ExpectedBox) {
  return {
    color: box.color as BoxColor,
    position: box.position,
    zIndex: box.z,
    x: box.x,
    y: box.y,
    width: box.w,
    height: box.h,
    stickyTop: box.stickyTop ?? 0,
  }
}
