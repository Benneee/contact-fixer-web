import { describe, it, expect } from 'vitest'

import { clean } from './numbers'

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
