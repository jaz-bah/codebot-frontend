/**
 * Regular-expression matching model for /dev-tools/regex-tester.
 *
 * The tester always scans globally so every occurrence is listed, while the
 * user's flags still control case, multiline and dot behaviour. Zero-length
 * matches advance the cursor so a pattern like `^` cannot loop forever.
 */

export interface RegexMatch {
  /** UTF-16 index in the source text. */
  index: number
  value: string
  /** Numbered capture groups; `undefined` for non-participating groups. */
  groups: (string | undefined)[]
  named: Record<string, string | undefined>
}

export interface RegexResult {
  matches: RegexMatch[]
  error: string | null
  truncated: boolean
}

export const MATCH_LIMIT = 2000

export function testRegex(
  pattern: string,
  flags: string,
  text: string
): RegexResult {
  if (!pattern) {
    return { matches: [], error: null, truncated: false }
  }

  let regex: RegExp
  try {
    regex = new RegExp(pattern, flags.includes("g") ? flags : `${flags}g`)
  } catch (error) {
    return {
      matches: [],
      error:
        error instanceof Error ? error.message : "Invalid regular expression.",
      truncated: false,
    }
  }

  const matches: RegexMatch[] = []
  let truncated = false
  let match: RegExpExecArray | null

  while ((match = regex.exec(text)) !== null) {
    matches.push({
      index: match.index,
      value: match[0],
      groups: match.slice(1),
      named: { ...(match.groups ?? {}) },
    })

    if (matches.length >= MATCH_LIMIT) {
      truncated = true
      break
    }
    if (match[0] === "") regex.lastIndex += 1
  }

  return { matches, error: null, truncated }
}

export interface HighlightSegment {
  text: string
  match: boolean
  /** Index into the matches array for highlighted segments. */
  matchIndex?: number
}

/** Splits text into alternating plain/highlighted runs for the preview. */
export function highlightMatches(
  text: string,
  matches: RegexMatch[]
): HighlightSegment[] {
  const segments: HighlightSegment[] = []
  let cursor = 0

  matches.forEach((match, matchIndex) => {
    if (match.index < cursor) return
    if (match.index > cursor) {
      segments.push({ text: text.slice(cursor, match.index), match: false })
    }
    segments.push({
      text: text.slice(match.index, match.index + match.value.length),
      match: true,
      matchIndex,
    })
    cursor = match.index + match.value.length
  })

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false })
  }

  return segments
}

export const REGEX_FLAGS = [
  { value: "g", label: "g", title: "Global — find every match" },
  { value: "i", label: "i", title: "Ignore case" },
  { value: "m", label: "m", title: "Multiline — ^ and $ match lines" },
  { value: "s", label: "s", title: "Dot matches newlines" },
  { value: "u", label: "u", title: "Unicode mode" },
  { value: "y", label: "y", title: "Sticky — match from lastIndex" },
] as const
