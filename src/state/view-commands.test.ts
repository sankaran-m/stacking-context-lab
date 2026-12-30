import { beforeEach, describe, expect, it } from 'vitest'
import { zIndexTrap } from '../scenes/z-index-trap.ts'
import { changeSession, changeView, createState, store } from './store.ts'
import {
  computeFitZoom,
  effectiveZoom,
  orbitAngle,
  stepZoom,
  toggle3d,
  toggleContexts,
  zoomByWheel,
  zoomIn,
  zoomOut,
  zoomToFit,
} from './view-commands.ts'

describe('view-commands', () => {
  beforeEach(() => {
    store.set(createState(zIndexTrap))
  })

  it('steps in twice and out three times from 100%', () => {
    changeView({ zoom: 100 })
    const values: number[] = []
    for (const step of [zoomIn, zoomIn, zoomOut, zoomOut, zoomOut]) {
      step()
      values.push(effectiveZoom(store.get()))
    }
    expect(values).toEqual([125, 150, 125, 100, 90])
  })

  it('stops at 50% and 200%', () => {
    expect(stepZoom(50, -1)).toBe(50)
    expect(stepZoom(200, 1)).toBe(200)
    expect(stepZoom(73, 1)).toBe(80)
    expect(stepZoom(73, -1)).toBe(67)
  })

  it('fits a scene inside the visible Stage area, up to 100%', () => {
    expect(computeFitZoom({ width: 340, height: 480 }, zIndexTrap.fit)).toBe(50)
    expect(computeFitZoom({ width: 340, height: 900 }, zIndexTrap.fit)).toBe(50)
    expect(computeFitZoom({ width: 200, height: 900 }, zIndexTrap.fit)).toBe(50)
    expect(computeFitZoom({ width: 680, height: 480 }, zIndexTrap.fit)).toBe(
      100,
    )
    expect(computeFitZoom({ width: 1200, height: 900 }, zIndexTrap.fit)).toBe(
      100,
    )
  })

  it('zooms smoothly with the wheel and stays between 50% and 200%', () => {
    changeView({ zoom: 100 })
    zoomByWheel(-300)
    expect(effectiveZoom(store.get())).toBe(200)
    zoomByWheel(600)
    expect(effectiveZoom(store.get())).toBe(50)
    changeView({ zoom: 100 })
    zoomByWheel(-100)
    expect(effectiveZoom(store.get())).toBeCloseTo(100 * Math.exp(100 / 300), 2)
  })

  it('returns to fit from a manual zoom', () => {
    changeSession({ fitZoom: 75 })
    changeView({ zoom: 125 })
    zoomToFit()
    expect(store.get().view.zoom).toBeNull()
    expect(effectiveZoom(store.get())).toBe(75)
  })

  it('toggles stacking contexts and 3D view', () => {
    toggleContexts()
    expect(store.get().view.showContexts).toBe(true)
    toggle3d()
    expect(store.get().session.is3d).toBe(true)
  })

  it('orbits by 0.3 degrees per pixel and limits tilt to 0..85 degrees', () => {
    expect(orbitAngle({ tilt: 54, turn: -32 }, { x: 100, y: 20 })).toEqual({
      tilt: 48,
      turn: -62,
    })
    expect(orbitAngle({ tilt: 54, turn: -32 }, { x: 0, y: -500 }).tilt).toBe(85)
    expect(orbitAngle({ tilt: 54, turn: -32 }, { x: 0, y: 500 }).tilt).toBe(0)
  })
})
