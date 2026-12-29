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
const FULL_NAME = new RegExp(`^((?:[\\w-]+\\.)?FN${PARAMETERS})(.*)$`, 'i')
const STRUCTURED_NAME = new RegExp(`^((?:[\\w-]+\\.)?N${PARAMETERS})(.*)$`, 'i')
const CARD_EDGE = /^(?:BEGIN|END):VCARD\s*$/i
const CONTINUATION = /^[ \t]/

function unescapeText(value: string): string {
  return value.replace(/\\([\\,;nN])/g, (_, character: string) =>
    character === 'n' || character === 'N' ? ' ' : character,
  )
}

export function process(text: string): Result {
  // Lines are at even positions and their line endings at odd positions.
  const parts = text.split(/(\r\n|\r|\n)/)
  const changes: Change[] = []
  const review: ReviewItem[] = []

  // The name may come after the numbers, so it is filled in when the card ends.
  let fullName = ''
  let structuredName = ''
  let unnamed: { name: string }[] = []

  function finishCard() {
    for (const item of unnamed) item.name = fullName || structuredName
    fullName = ''
    structuredName = ''
    unnamed = []
  }

  let index = 0
  while (index < parts.length) {
    const start = index
    const pieces = [parts[start] ?? '']
    for (index += 2; CONTINUATION.test(parts[index] ?? ''); index += 2) {
      pieces.push((parts[index] ?? '').slice(1))
    }
    const line = pieces.join('')

    if (CARD_EDGE.test(line)) {
      finishCard()
      continue
    }

    const name = FULL_NAME.exec(line)
    if (name) {
      fullName = unescapeText(decodeUtf8(name[2] ?? '')).trim()
      continue
    }

    const structured = STRUCTURED_NAME.exec(line)
    if (structured) {
      // Family;Given;... shown as "Given Family".
      const [family = '', given = ''] = decodeUtf8(structured[2] ?? '').split(/(?<!\\);/)
      structuredName = unescapeText(`${given} ${family}`).trim()
      continue
    }

    const phone = TEL.exec(line)
    if (!phone) continue

    const [, prefix = '', value = ''] = phone
    const shown = decodeUtf8(value).trim()
    const cleaned = clean(shown)
    const folded = pieces.length > 1
    const fixed = folded ? null : toInternational(cleaned)

    if (fixed !== null) {
      parts[start] = prefix + fixed
      const change = { name: '', old: shown, new: fixed }
      changes.push(change)
      unnamed.push(change)
    } else if (folded || needsReview(cleaned)) {
      const item = { name: '', value: shown }
      review.push(item)
      unnamed.push(item)
    }
  }
  finishCard()

  return { output: parts.join(''), changes, review }
}
