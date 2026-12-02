/**
 * HTML entity encoding/decoding for /dev-tools/html-entities.
 *
 * Encoding supports two modes: escape only the reserved markup characters, or
 * escape every non-ASCII code point to a numeric entity. Decoding understands
 * the common named entities plus decimal (`&#169;`) and hex (`&#xA9;`) forms.
 */

const RESERVED: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}

const NAMED: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  copy: "\u00a9",
  reg: "\u00ae",
  trade: "\u2122",
  hellip: "\u2026",
  mdash: "\u2014",
  ndash: "\u2013",
  laquo: "\u00ab",
  raquo: "\u00bb",
  lsquo: "\u2018",
  rsquo: "\u2019",
  ldquo: "\u201c",
  rdquo: "\u201d",
  times: "\u00d7",
  divide: "\u00f7",
  euro: "\u20ac",
  pound: "\u00a3",
  yen: "\u00a5",
  cent: "\u00a2",
  deg: "\u00b0",
  plusmn: "\u00b1",
  frac12: "\u00bd",
  frac14: "\u00bc",
  frac34: "\u00be",
  sup2: "\u00b2",
  sup3: "\u00b3",
  micro: "\u00b5",
  para: "\u00b6",
  sect: "\u00a7",
  middot: "\u00b7",
  bull: "\u2022",
  dagger: "\u2020",
  permil: "\u2030",
  lsaquo: "\u2039",
  rsaquo: "\u203a",
  larr: "\u2190",
  rarr: "\u2192",
  uarr: "\u2191",
  darr: "\u2193",
  harr: "\u2194",
  spades: "\u2660",
  clubs: "\u2663",
  hearts: "\u2665",
  diams: "\u2666",
  ensp: "\u2002",
  emsp: "\u2003",
  thinsp: "\u2009",
  zwj: "\u200d",
  zwnj: "\u200c",
}

const ENTITY_PATTERN = /&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi

/** Escapes markup characters, optionally all non-ASCII code points too. */
export function encodeEntities(input: string, allNonAscii = false): string {
  let output = ""

  for (const char of input) {
    const reserved = RESERVED[char]
    if (reserved) {
      output += reserved
      continue
    }
    if (allNonAscii) {
      const code = char.codePointAt(0) ?? 0
      if (code > 127) {
        output += `&#x${code.toString(16).toUpperCase()};`
        continue
      }
    }
    output += char
  }

  return output
}

/** Decodes named and numeric entities; unknown entities are left untouched. */
export function decodeEntities(input: string): string {
  return input.replace(ENTITY_PATTERN, (entity, body: string) => {
    const lower = body.toLowerCase()

    if (lower.startsWith("#x")) {
      const code = Number.parseInt(lower.slice(2), 16)
      return safeCodePoint(code) ?? entity
    }
    if (lower.startsWith("#")) {
      const code = Number.parseInt(lower.slice(1), 10)
      return safeCodePoint(code) ?? entity
    }
    return NAMED[lower] ?? entity
  })
}

function safeCodePoint(code: number): string | null {
  if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) return null
  if (code >= 0xd800 && code <= 0xdfff) return "\ufffd"
  try {
    return String.fromCodePoint(code)
  } catch {
    return null
  }
}

/** A small reference table shown under the converter. */
export const ENTITY_REFERENCE = [
  { entity: "&amp;", char: "&", name: "ampersand" },
  { entity: "&lt;", char: "<", name: "less than" },
  { entity: "&gt;", char: ">", name: "greater than" },
  { entity: "&quot;", char: '"', name: "double quote" },
  { entity: "&#39;", char: "'", name: "apostrophe" },
  { entity: "&nbsp;", char: "\u00a0", name: "non-breaking space" },
  { entity: "&copy;", char: "\u00a9", name: "copyright" },
  { entity: "&mdash;", char: "\u2014", name: "em dash" },
  { entity: "&hellip;", char: "\u2026", name: "ellipsis" },
  { entity: "&rarr;", char: "\u2192", name: "right arrow" },
] as const
