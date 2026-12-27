import { describe, expect, it } from 'vitest'
import { DEFAULT_TOUCH_LAYOUTS, fitTouchLayout, presetTouchLayouts, validateTouchLayouts } from '@/input/touchLayout'

describe('normalized touch layouts', () => {
  it('repairs missing and inaccessible coordinates', () => {
    const repaired = validateTouchLayouts({ portrait: { a: { x: -5, y: 8, scale: 9 } } })
    expect(repaired.portrait.a).toEqual({ x: .04, y: .96, scale: 1.3 })
    expect(repaired.portrait.dpad).toEqual(DEFAULT_TOUCH_LAYOUTS.portrait.dpad)
    expect(repaired.landscape).toEqual(DEFAULT_TOUCH_LAYOUTS.landscape)
  })

  it('provides independently sized presets for both orientations', () => {
    expect(presetTouchLayouts('compact').portrait.a.scale).toBeLessThan(1)
    expect(presetTouchLayouts('large').landscape.a.scale).toBeGreaterThan(1)
    expect(presetTouchLayouts('default')).toEqual(DEFAULT_TOUCH_LAYOUTS)
  })

  it('spreads only untouched keys, and only on a small phone', () => {
    const { portrait } = presetTouchLayouts('compact')
    const small = fitTouchLayout(portrait, 'portrait', true)
    expect(small.b).toEqual({ x: .655, y: .58, scale: portrait.b.scale })
    expect(small.dpad).toEqual(portrait.dpad)
    expect(fitTouchLayout(portrait, 'portrait', false)).toBe(portrait)
    const moved = { ...portrait, b: { ...portrait.b, x: .5 } }
    expect(fitTouchLayout(moved, 'portrait', true)).toBe(moved)
  })

  it('gives the large preset its own spacing, and leaves keys the player sized alone', () => {
    const { portrait } = presetTouchLayouts('large')
    expect(fitTouchLayout(portrait, 'portrait', false).b).toEqual({ x: .63, y: .575, scale: 1.1 })
    expect(fitTouchLayout(portrait, 'portrait', true).b).toEqual({ x: .67, y: .59, scale: 1.05 })
    const sized = { ...portrait, a: { ...portrait.a, scale: 1.3 } }
    expect(fitTouchLayout(sized, 'portrait', false)).toBe(sized)
  })

  it('migrates legacy portrait defaults without replacing custom positions', () => {
    const repaired = validateTouchLayouts({ portrait: {
      dpad: { x: .22, y: .68, scale: 1.18 },
      b: { x: .7, y: .7, scale: .9 },
    } })

    expect(repaired.portrait.dpad).toEqual({ ...DEFAULT_TOUCH_LAYOUTS.portrait.dpad, scale: 1.18 })
    expect(repaired.portrait.b).toEqual({ x: .7, y: .7, scale: .9 })
  })
})
