import { describe, expect, it } from 'vitest'
import { at, dayVisit, isFree, nightChoices, startTimes, stayVisit } from './free-times'

const early = new Date('2027-01-01T00:00:00Z')
const span = (from: [string, string], to: [string, string]) => ({
  startTime: at(...from)!.toISOString(),
  endTime: at(...to)!.toISOString(),
})

describe('startTimes', () => {
  const morning = span(['2027-01-11', '09:00'], ['2027-01-11', '12:00'])

  it('keeps only starts that leave room for the whole visit', () => {
    expect(startTimes([morning], '2027-01-11', 60, early)).toEqual(['09:00', '09:30', '10:00', '10:30', '11:00'])
    expect(startTimes([morning], '2027-01-11', 180, early)).toEqual(['09:00'])
    expect(startTimes([morning], '2027-01-11', 181, early)).toEqual([])
  })

  it('does not join two free intervals across a gap', () => {
    const later = span(['2027-01-11', '12:30'], ['2027-01-11', '14:00'])
    expect(startTimes([morning, later], '2027-01-11', 90, early)).toEqual(['09:00', '09:30', '10:00', '10:30', '12:30'])
  })

  it('starts at the next half hour when an interval opens in between', () => {
    const odd = span(['2027-01-11', '09:10'], ['2027-01-11', '10:30'])
    expect(startTimes([odd], '2027-01-11', 60, early)).toEqual(['09:30'])
  })

  it('leaves out times that have passed, including this very minute', () => {
    expect(startTimes([morning], '2027-01-11', 60, at('2027-01-11', '10:00')!)).toEqual(['10:30', '11:00'])
  })

  it('lets a visit run past midnight', () => {
    const night = span(['2027-01-11', '22:00'], ['2027-01-12', '01:00'])
    expect(startTimes([night], '2027-01-11', 120, early)).toEqual(['22:00', '22:30', '23:00'])
    expect(startTimes([night], '2027-01-12', 60, early)).toEqual(['00:00'])
  })

  it('skips the hour that does not exist when clocks go forward', () => {
    const open = span(['2027-03-14', '00:00'], ['2027-03-14', '05:00'])
    const times = startTimes([open], '2027-03-14', 30, early)
    expect(times).not.toContain('02:00')
    expect(times).not.toContain('02:30')
    expect(times).toContain('03:00')
  })
})

describe('visits', () => {
  it('rejects days and times that are not real', () => {
    expect(at('2027-02-30', '10:00')).toBeNull()
    expect(at('nope', '10:00')).toBeNull()
    expect(dayVisit('2027-01-11', '', 60)).toBeNull()
  })

  it('needs one interval to hold the whole visit', () => {
    const visit = dayVisit('2027-01-11', '10:00', 60)!
    expect(isFree([span(['2027-01-11', '10:00'], ['2027-01-11', '11:00'])], visit)).toBe(true)
    expect(isFree([span(['2027-01-11', '10:01'], ['2027-01-11', '11:00'])], visit)).toBe(false)
  })

  it('keeps clock times on a stay across a clock change', () => {
    const stay = stayVisit('2027-03-13', '18:00', 1, '10:00')!
    expect(stay.end).toEqual(at('2027-03-14', '10:00'))
  })
})

describe('nightChoices', () => {
  const open = [span(['2027-01-11', '00:00'], ['2027-01-25', '00:00'])]

  it('stops at the seven day limit', () => {
    expect(nightChoices(open, '2027-01-11', '18:00', '10:00', early)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(nightChoices(open, '2027-01-11', '10:00', '18:00', early)).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('stops before blocked time', () => {
    const short = [span(['2027-01-11', '00:00'], ['2027-01-13', '12:00'])]
    expect(nightChoices(short, '2027-01-11', '18:00', '10:00', early)).toEqual([1, 2])
    expect(nightChoices(short, '2027-01-13', '18:00', '10:00', early)).toEqual([])
  })
})
