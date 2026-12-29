// The number rules are described in AGENTS.md, "Number rules".

// Whitespace, - . ( ) and invisible formatting characters.
const NOISE = /[\s\-.()\u200B-\u200F\u2010-\u2015\u202A-\u202E\u2066-\u2069]/g

export function clean(value: string): string {
  return value.replace(NOISE, '')
}
