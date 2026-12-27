import { describe, expect, it } from 'vitest'
import { formatMoment } from './formatDate'

describe('formatMoment', () => {
  const now = new Date(2026, 8, 15, 0, 30).getTime()
  it('goes by calendar day, not by hours passed', () => {
    expect(formatMoment(new Date(2026, 8, 15, 0, 10).getTime(), now)).toMatch(/^today at /)
    expect(formatMoment(new Date(2026, 8, 14, 23, 50).getTime(), now)).toMatch(/^yesterday at /)
    expect(formatMoment(new Date(2026, 8, 12, 9, 0).getTime(), now)).toMatch(/^on /)
  })
})
