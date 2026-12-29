import { describe, it, expect } from 'vitest'

import { bytesToText, decodeUtf8, textToBytes } from './file'

describe('bytesToText and textToBytes', () => {
  it('keeps every byte value, across chunk boundaries', () => {
    const bytes = Uint8Array.from({ length: 100_000 }, (_, index) => index % 256)

    const text = bytesToText(bytes)

    expect(text).toHaveLength(bytes.length)
    expect(textToBytes(text)).toEqual(bytes)
  })
})

describe('decodeUtf8', () => {
  it('reads accented names', () => {
    const text = bytesToText(new TextEncoder().encode('Chloé Adébáyọ̀'))

    expect(decodeUtf8(text)).toBe('Chloé Adébáyọ̀')
  })
})
