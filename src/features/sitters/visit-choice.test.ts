import { describe, expect, it } from 'vitest'
import { at } from '@/features/availability/free-times'
import { choiceParams, readChoice, searchVisit, withParams } from './visit-choice'

const now = at('2027-01-10', '12:00')!
const read = (query: string) => readChoice(new URLSearchParams(query))

describe('readChoice', () => {
  it('falls back when the address holds nonsense', () => {
    expect(read('pet=x&date=soon&time=99:99&length=-5&nights=40&pickup=no')).toEqual({
      service: '',
      pet: null,
      date: '',
      time: '',
      length: 60,
      nights: 1,
      pickup: '10:00',
    })
  })
})

describe('searchVisit', () => {
  it('means any time without a day', () => {
    expect(searchVisit(read('time=10:00'), false, now)).toEqual({ visit: null })
  })

  it('uses the length by day and the nights overnight', () => {
    const query = read('date=2027-01-11&time=17:00&length=90&nights=2')
    expect(searchVisit(query, false, now).visit).toEqual({ start: at('2027-01-11', '17:00'), end: at('2027-01-11', '18:30') })
    expect(searchVisit(query, true, now).visit).toEqual({ start: at('2027-01-11', '17:00'), end: at('2027-01-13', '10:00') })
  })

  it('explains days the API would refuse', () => {
    expect(searchVisit(read('date=2027-01-10&time=11:00'), false, now).error).toMatch(/passed/)
    expect(searchVisit(read('date=2027-08-01&time=11:00'), false, now).error).toMatch(/six months/)
    expect(searchVisit(read('date=2027-02-30&time=11:00'), false, now).error).toBeDefined()
  })
})

describe('addresses', () => {
  it('carries only the visit to the sitter and drops cleared values', () => {
    const search = new URLSearchParams('service=WALKING&city=Yerevan&maxPrice=20&pet=1')
    expect(choiceParams(search).toString()).toBe('service=WALKING&pet=1')
    expect(withParams(search, { pet: null, city: '', length: 30 }).toString()).toBe('service=WALKING&maxPrice=20&length=30')
  })
})
