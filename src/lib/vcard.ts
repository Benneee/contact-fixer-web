// Edits vCard text in place rather than parsing and re-serialising it, so that
// everything except the fixed numbers stays exactly as it was.
// The input and output are byte strings (see file.ts).

import { decodeUtf8 } from './file'
import { clean, needsReview, toInternational } from './numbers'

export interface Change {
  name: string
  old: string
  new: string
}

export interface ReviewItem {
  name: string
  value: string
}

export interface Result {
  output: string
  changes: Change[]
  review: ReviewItem[]
}

// Each pattern captures everything up to the value, then the value. A parameter
// in quotes may itself contain a colon.
const PARAMETERS = /(?:;(?:"[^"]*"|[^":;])*)*:/.source
const TEL = new RegExp(`^((?:[\\w-]+\\.)?TEL${PARAMETERS}(?:tel:)?)(.*)$`, 'i')
const CONTINUATION = /^[ \t]/

export function process(text: string): Result {
  // Lines are at even positions and their line endings at odd positions.
  const parts = text.split(/(\r\n|\r|\n)/)
  const changes: Change[] = []
  const review: ReviewItem[] = []

  let index = 0
  while (index < parts.length) {
    const start = index
    const pieces = [parts[start] ?? '']
    for (index += 2; CONTINUATION.test(parts[index] ?? ''); index += 2) {
      pieces.push((parts[index] ?? '').slice(1))
    }
    const line = pieces.join('')

    const phone = TEL.exec(line)
    if (!phone) continue

    const [, prefix = '', value = ''] = phone
    const shown = decodeUtf8(value).trim()
    const cleaned = clean(shown)
    const folded = pieces.length > 1
    const fixed = folded ? null : toInternational(cleaned)

    if (fixed !== null) {
      parts[start] = prefix + fixed
      changes.push({ name: '', old: shown, new: fixed })
    } else if (folded || needsReview(cleaned)) {
      review.push({ name: '', value: shown })
    }
  }

  return { output: parts.join(''), changes, review }
}
