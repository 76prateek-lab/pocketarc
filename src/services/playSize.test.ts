import { afterEach, expect, it } from 'vitest'
import { readPlaySize, rememberPlaySize } from './playSize'

afterEach(() => localStorage.clear())
it('starts in the handheld and remembers a full window', () => {
  expect(readPlaySize()).toBe('handheld')
  rememberPlaySize('fill'); expect(readPlaySize()).toBe('fill')
  rememberPlaySize('handheld'); expect(readPlaySize()).toBe('handheld')
})
