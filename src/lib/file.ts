// A "byte string" holds one character per byte of the file, so that bytes which
// are not valid UTF-8 survive the round trip. TextDecoder('latin1') cannot be used
// for this: browsers treat it as windows-1252, which remaps some bytes.

const CHUNK_SIZE = 0x8000

export function bytesToText(bytes: Uint8Array): string {
  const chunks: string[] = []
  for (let start = 0; start < bytes.length; start += CHUNK_SIZE) {
    chunks.push(String.fromCharCode(...bytes.subarray(start, start + CHUNK_SIZE)))
  }

  return chunks.join('')
}

export function textToBytes(text: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(text.length)
  for (let index = 0; index < text.length; index++) {
    bytes[index] = text.charCodeAt(index)
  }

  return bytes
}

/** Decodes part of a byte string as UTF-8, for cleaning numbers and showing names. */
export function decodeUtf8(text: string): string {
  return new TextDecoder().decode(textToBytes(text))
}
