import { describe, it, expect } from 'vitest'

import { clean, needsReview, toInternational } from './numbers'

// All numbers are made up.
describe('clean', () => {
  it('removes spaces and punctuation', () => {
    expect(clean(' (0803) 123-45.67\t')).toBe('08031234567')
  })

  it.each([
    '\u200B',
    '\u200F',
    '\u2011',
    '\u2015',
    '\u202A',
    '\u202E',
    '\u2066',
    '\u2069',
    '\u00A0',
  ])('removes the invisible or typographic character %j', (character) => {
    expect(clean(`${character}0803${character}1234567${character}`)).toBe('08031234567')
  })

  it('keeps the plus sign and other characters', () => {
    expect(clean('+234 803#*')).toBe('+234803#*')
  })
})

describe('toInternational', () => {
  it.each(['070', '080', '081', '090', '091'])('converts 11 digits starting %s', (prefix) => {
    expect(toInternational(`${prefix}31234567`)).toBe(`+234${prefix.slice(1)}31234567`)
  })

  it.each([
    ['0803 123-4567', '+2348031234567'],
    ['+234 0803 123 4567', '+2348031234567'],
    ['\u202A0803 123 4567\u202C', '+2348031234567'],
  ])('converts %j', (input, expected) => {
    expect(toInternational(clean(input))).toBe(expected)
  })

  it.each([
    '+234 803 123 4567',
    '+33 6 12 34 56 78',
    '06 12 34 56 78',
    '080312345',
    '0803123456',
    '080312345678',
    '07131234567',
    '2348031234567',
    '009447000000000',
    '',
  ])('leaves %j unchanged', (input) => {
    expect(toInternational(clean(input))).toBeNull()
  })
})

describe('needsReview', () => {
  it.each([
    '080312345',
    '0703123456',
    '0803123456',
    '0813123456',
    '0903123456',
    '0913123456',
    '080312345678',
    '07131234567',
    '2348031234567',
    '009447000000000',
  ])('flags %j', (input) => {
    expect(needsReview(clean(input))).toBe(true)
  })

  it.each([
    '0803 123-4567',
    '+234 0803 123 4567',
    '+234 803 123 4567',
    '+44 7000 000000',
    '06 12 34 56 78',
    '8031234567',
    '112',
    '',
  ])('does not flag %j', (input) => {
    expect(needsReview(clean(input))).toBe(false)
  })
})
