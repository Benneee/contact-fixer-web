// The number rules are described in AGENTS.md, "Number rules".

// Whitespace, - . ( ) and invisible formatting characters.
const NOISE = /[\s\-.()\u200B-\u200F\u2010-\u2015\u202A-\u202E\u2066-\u2069]/g
const LOCAL_MOBILE = /^0((?:70|80|81|90|91)\d{8})$/
const COUNTRY_CODE_WITH_EXTRA_ZERO = /^\+2340((?:70|80|81|90|91)\d{8})$/

export function clean(value: string): string {
  return value.replace(NOISE, '')
}

/** Returns the +234 form of a cleaned value, or null if it must not be changed. */
export function toInternational(cleaned: string): string | null {
  const match = LOCAL_MOBILE.exec(cleaned) ?? COUNTRY_CODE_WITH_EXTRA_ZERO.exec(cleaned)

  return match ? `+234${match[1]}` : null
}
