import { describe, it, expect, vi, afterEach } from 'vitest'

import { bytesToText, decodeUtf8, download, fixedFileName, textToBytes } from './file'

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

describe('fixedFileName', () => {
  it.each([
    ['contacts.vcf', 'contacts_fixed.vcf'],
    ['My Contacts.VCF', 'My Contacts_fixed.vcf'],
    ['backup.2026.vcf', 'backup.2026_fixed.vcf'],
    ['contacts', 'contacts_fixed.vcf'],
  ])('names %j as %j', (name, expected) => {
    expect(fixedFileName(name)).toBe(expected)
  })
})

describe('download', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('saves the exact bytes under the given name', async () => {
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:made-up')
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn<(url: string) => void>() })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    download('TEL:\xFF\r\n', 'contacts_fixed.vcf')

    const blob = createObjectURL.mock.calls[0]?.[0]
    expect(new Uint8Array(await blob!.arrayBuffer())).toEqual(textToBytes('TEL:\xFF\r\n'))
    expect((click.mock.contexts[0] as HTMLAnchorElement).download).toBe('contacts_fixed.vcf')
  })
})
