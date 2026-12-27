import { describe, expect, it } from 'vitest'
import { estimateDeck, fitTouchKeys } from './touchFit'
import { presetTouchLayouts } from './touchLayout'

const { portrait } = presetTouchLayouts('default')
const phone = estimateDeck('portrait', 320, 568)
const tablet = estimateDeck('portrait', 768, 1024)

describe('size setting', () => {
  it('stops growing where keys would touch, and grows fully where there is room', () => {
    const small = fitTouchKeys(portrait, 'portrait', 1.25, true, phone)
    expect(small.size).toBeGreaterThan(1); expect(small.size).toBeLessThan(1.15)
    expect(fitTouchKeys(portrait, 'portrait', 1.25, false, estimateDeck('portrait', 844, 1200)).size).toBeGreaterThanOrEqual(small.size)
  })

  it('never changes a size of 100% or less', () => {
    expect(fitTouchKeys(portrait, 'portrait', 1, true, phone).size).toBe(1)
    expect(fitTouchKeys(portrait, 'portrait', .8, true, phone).size).toBe(.8)
  })

  it('keeps the places the player chose, and ignores keys they laid over each other', () => {
    const moved = { ...portrait, b: { ...portrait.b, x: .6 } }
    expect(fitTouchKeys(moved, 'portrait', 1.25, true, phone).layout).toBe(moved)
    const stacked = { ...portrait, b: { ...portrait.a }, l: { ...portrait.l, x: .1 } }
    expect(fitTouchKeys(stacked, 'portrait', 1.1, false, tablet).size).toBe(1.1)
  })
})
