import type { TouchControlId } from '@/input/touchLayout'

/** Drawn size in CSS pixels at scale 1. Saved layouts depend on these, so changing one moves players' keys. */
export const TOUCH_KEY_SIZES: Record<TouchControlId, readonly [width: number, height: number]> = {
  dpad: [132, 132], a: [74, 74], b: [74, 74], l: [92, 48], r: [92, 48], start: [84, 46], select: [84, 46],
}
