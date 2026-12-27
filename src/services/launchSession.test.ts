import { beforeEach, describe, expect, it } from 'vitest'
import { claimLaunch } from './launchSession'

describe('claimLaunch', () => {
  beforeEach(() => sessionStorage.clear())
  it('is granted once per visit, so leaving a game does not start it again', () => {
    expect(claimLaunch()).toBe(true)
    expect(claimLaunch()).toBe(false)
  })
})
