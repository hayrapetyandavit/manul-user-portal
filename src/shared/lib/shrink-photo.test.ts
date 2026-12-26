import { describe, expect, it } from 'vitest'
import { fitWithin } from './shrink-photo'

describe('fitWithin', () => {
  it('fits the long side and keeps the proportions', () => {
    expect(fitWithin(4032, 3024)).toEqual({ width: 1600, height: 1200 })
    expect(fitWithin(3024, 4032)).toEqual({ width: 1200, height: 1600 })
  })

  it('leaves small photos alone', () => {
    expect(fitWithin(640, 480)).toEqual({ width: 640, height: 480 })
  })

  it('keeps at least one pixel of a very thin picture', () => {
    expect(fitWithin(10_000, 1)).toEqual({ width: 1600, height: 1 })
  })
})
