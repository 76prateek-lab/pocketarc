import { TOUCH_KEY_SIZES } from '@/components/hardware/touchKeySizes'
import { fitTouchLayout, spreadTouchLayout, TOUCH_CONTROL_IDS, type TouchControlId, type TouchControlLayout, type TouchOrientation } from './touchLayout'

/** The area the keys sit in, with the space kept free along each edge. */
export interface TouchDeck { width: number; height: number; top: number; right: number; bottom: number; left: number }
export interface TouchFit { layout: TouchControlLayout; size: number }

const MIN_GAP = 4
const PAGE_PADDING = 16

/** The deck before it can be measured. Matches TouchControls.module.css without notches. */
export function estimateDeck(orientation: TouchOrientation, screenWidth = window.innerWidth, screenHeight = window.innerHeight): TouchDeck {
  const short = Math.min(screenWidth, screenHeight); const long = Math.max(screenWidth, screenHeight)
  if (orientation === 'landscape') return { width: long - PAGE_PADDING, height: short - PAGE_PADDING, top: 12, right: 12, bottom: 12, left: 12 }
  const side = clamp(short * .05, 20, 24)
  return { width: short - PAGE_PADDING, height: clamp(long * .37, 300, 320), top: 0, right: side, bottom: 28, left: side }
}

/**
 * The keys as they are drawn. The Size setting grows them only while keys that are apart at
 * 100% stay apart. Keys the player laid over each other are left that way.
 */
export function fitTouchKeys(layout: TouchControlLayout, orientation: TouchOrientation, size: number, smallPhone: boolean, deck: TouchDeck): TouchFit {
  const usual = fitTouchLayout(layout, orientation, smallPhone)
  if (size <= 1) return { layout: usual, size }
  const spread = spreadTouchLayout(layout, orientation, smallPhone)
  const fits = (spread ? [usual, spread] : [usual]).map((option) => ({ layout: option, size: largestSize(option, size, deck) }))
  return fits.find((fit) => fit.size === size) ?? fits.reduce((best, fit) => fit.size > best.size ? fit : best)
}

function largestSize(layout: TouchControlLayout, wanted: number, deck: TouchDeck) {
  const pairs = TOUCH_CONTROL_IDS.flatMap((first, index) => TOUCH_CONTROL_IDS.slice(index + 1).map((second) => {
    return { first, second, gap: keyGap(layout, first, second, 1, deck) }
  })).filter((pair) => pair.gap > 0)
  const fits = (size: number) => pairs.every((pair) => keyGap(layout, pair.first, pair.second, size, deck) >= Math.min(MIN_GAP, pair.gap))
  for (let size = wanted; size > 1; size = Math.round((size - .01) * 100) / 100) if (fits(size)) return size
  return 1
}

/** Space between two keys. A and B are round, so between them it is measured from their centers. */
function keyGap(layout: TouchControlLayout, first: TouchControlId, second: TouchControlId, size: number, deck: TouchDeck) {
  const a = keyBox(layout, first, size, deck); const b = keyBox(layout, second, size, deck)
  const dx = Math.abs(a.x - b.x); const dy = Math.abs(a.y - b.y)
  if (first === 'a' && second === 'b') return Math.hypot(dx, dy) - (a.width + b.width) / 2
  return Math.max(dx - (a.width + b.width) / 2, dy - (a.height + b.height) / 2)
}

function keyBox(layout: TouchControlLayout, id: TouchControlId, size: number, deck: TouchDeck) {
  const { x, y, scale } = layout[id]; const width = TOUCH_KEY_SIZES[id][0] * scale * size; const height = TOUCH_KEY_SIZES[id][1] * scale * size
  return { width, height, x: clamp(x * deck.width, deck.left + width / 2, deck.width - deck.right - width / 2), y: clamp(y * deck.height, deck.top + height / 2, deck.height - deck.bottom - height / 2) }
}

/** Like CSS clamp(): when the range is empty, the minimum wins. */
function clamp(value: number, min: number, max: number) { return Math.max(min, Math.min(max, value)) }
