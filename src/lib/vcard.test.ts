import { describe, it, expect } from 'vitest'

import { bytesToText, textToBytes } from './file'
import { process } from './vcard'

// All names and numbers are made up.
const utf8 = (text: string) => bytesToText(new TextEncoder().encode(text))
const card = (...lines: string[]) =>
  ['BEGIN:VCARD', 'VERSION:3.0', ...lines, 'END:VCARD', ''].join('\r\n')

describe('process: fixing TEL lines', () => {
  it.each([
    'TEL:',
    'TEL;type=CELL:',
    'TEL;type=HOME;type=pref:',
    'item1.TEL;type=WORK:',
    'tel:',
    'TEL;X-LABEL="a:b":',
    'TEL;VALUE=uri:tel:',
  ])('fixes the number after %s', (prefix) => {
    const { output } = process(card(`${prefix}0803 123 4567`))

    expect(output).toBe(card(`${prefix}+2348031234567`))
  })

  it('changes only the intended lines and keeps CRLF endings', () => {
    const other = ['TEL:+234 803 123 4567', 'TEL:06 12 34 56 78', 'NOTE:0803 123 4567']

    const { output } = process(card('TEL:0803 123 4567', ...other))

    expect(output).toBe(card('TEL:+2348031234567', ...other))
  })

  it.each(['\n', '\r'])('keeps %j line endings and a missing final ending', (ending) => {
    const input = ['BEGIN:VCARD', 'TEL:08031234567', 'END:VCARD'].join(ending)

    expect(process(input).output).toBe(input.replace('08031234567', '+2348031234567'))
  })

  it('fixes a number wrapped in U+202A and U+202C', () => {
    const { output } = process(card(utf8('TEL:\u202A0803 123 4567\u202C')))

    expect(output).toBe(card('TEL:+2348031234567'))
  })

  it('preserves bytes that are not valid UTF-8, and a byte order mark', () => {
    const before = '\xEF\xBB\xBF' + card('NOTE:\xFF\xFE\x80\x9F', 'TEL:08031234567')

    const { output } = process(bytesToText(textToBytes(before)))

    expect(textToBytes(output)).toEqual(
      textToBytes(before.replace('08031234567', '+2348031234567')),
    )
  })

  it('leaves TEL inside folded photo data alone', () => {
    const input = card('PHOTO;ENCODING=b;TYPE=JPEG:/9j/4AAQ', ' TEL:08031234567', '\tTEL', ' abc=')

    expect(process(input)).toEqual({ output: input, changes: [], review: [] })
  })

  it.each([
    ['in the value', ['TEL:0803 123', '  4567']],
    ['before the value', ['TEL;type=CE', ' LL:0803 123 4567']],
  ])('leaves a number folded %s and lists it for review', (_, lines) => {
    const input = card(...lines)

    const result = process(input)

    expect(result.output).toBe(input)
    expect(result.changes).toEqual([])
    expect(result.review).toEqual([{ name: '', value: '0803 123 4567' }])
  })

  it('handles a large file', () => {
    const photo = Array.from({ length: 40_000 }, () => ` ${'A'.repeat(74)}`)
    const input = card('PHOTO;ENCODING=b:AAAA', ...photo, 'TEL:08031234567')

    expect(process(input).changes).toHaveLength(1)
  })
})

describe('process: changes and review items', () => {
  it('reports the old and new number with the name', () => {
    const input = card(utf8('FN:Adé Example'), 'TEL:0803 123-4567', 'TEL:080312345')

    const { changes, review } = process(input)

    expect(changes).toEqual([{ name: 'Adé Example', old: '0803 123-4567', new: '+2348031234567' }])
    expect(review).toEqual([{ name: 'Adé Example', value: '080312345' }])
  })

  it('finds a name that comes after the number, without crossing cards', () => {
    const input =
      card('TEL:08031234567', 'FN:First\\, Example') +
      card('TEL:08131234567') +
      card('item1.FN:Third Example', 'TEL:09031234567')

    expect(process(input).changes.map((change) => change.name)).toEqual([
      'First, Example',
      '',
      'Third Example',
    ])
  })

  it('uses the structured name when there is no full name', () => {
    const input = card('N:Example;Ngozi;;;', 'TEL:08031234567')

    expect(process(input).changes[0]?.name).toBe('Ngozi Example')
  })

  it('unfolds a long name', () => {
    const input = card('FN:A Very Long', '  Example Name', 'TEL:08031234567')

    expect(process(input).changes[0]?.name).toBe('A Very Long Example Name')
  })
})
