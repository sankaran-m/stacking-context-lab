import type { Vector } from '../engine/geometry.ts'
import {
  changeSession,
  changeView,
  store,
  type AppState,
  type ViewAngle,
} from './store.ts'

export const minZoom = 50
export const maxZoom = 200
export const zoomSteps = [50, 67, 80, 90, 100, 125, 150, 200] as const

export const minTilt = 0
export const maxTilt = 85
export const degreesPerPixel = 0.3

export function clampZoom(value: number): number {
  const clamped = Math.min(maxZoom, Math.max(minZoom, value))
  return Math.round(clamped * 100) / 100
}

/** The active zoom percentage, whether set by hand or fitted to the Stage. */
export function effectiveZoom(
  state: Pick<AppState, 'view' | 'session'>,
): number {
  return state.view.zoom ?? state.session.fitZoom
}

/** Largest zoom up to 100% (and at least 50%) that shows the area a scene asks for. */
export function computeFitZoom(
  available: { width: number; height: number },
  fit: { width: number; height: number },
): number {
  if (available.width <= 0 || available.height <= 0) return 100
  const ratio = Math.min(
    available.width / fit.width,
    available.height / fit.height,
  )
  return Math.min(100, Math.max(minZoom, Math.floor(ratio * 100)))
}

export function stepZoom(current: number, direction: -1 | 1): number {
  if (direction === 1) {
    return zoomSteps.find((step) => step > current) ?? maxZoom
  }
  return [...zoomSteps].reverse().find((step) => step < current) ?? minZoom
}

export function zoomIn() {
  const current = effectiveZoom(store.get())
  changeView({ zoom: stepZoom(current, 1) })
}

export function zoomOut() {
  const current = effectiveZoom(store.get())
  changeView({ zoom: stepZoom(current, -1) })
}

export function zoomByWheel(deltaY: number) {
  const current = effectiveZoom(store.get())
  changeView({ zoom: clampZoom(current * Math.exp(-deltaY / 300)) })
}

export function zoomToFit() {
  changeView({ zoom: null })
}

export function setFitZoom(
  available: { width: number; height: number },
  fit: { width: number; height: number },
) {
  const next = computeFitZoom(available, fit)
  if (store.get().session.fitZoom !== next) changeSession({ fitZoom: next })
}

export function toggleContexts() {
  changeView({ showContexts: !store.get().view.showContexts })
}

export function set3d(is3d: boolean) {
  if (store.get().session.is3d !== is3d) changeSession({ is3d })
}

export function toggle3d() {
  set3d(!store.get().session.is3d)
}

/** Turns the 3D view by 0.3 degrees per pixel, keeping tilt between 0 and 85 degrees. */
export function orbitAngle(start: ViewAngle, by: Vector): ViewAngle {
  const round = (value: number) => Math.round(value * 10) / 10
  return {
    tilt: round(
      Math.min(maxTilt, Math.max(minTilt, start.tilt - by.y * degreesPerPixel)),
    ),
    turn: round(start.turn - by.x * degreesPerPixel),
  }
}

export function setAngle(angle: ViewAngle) {
  changeView({ angle })
}
