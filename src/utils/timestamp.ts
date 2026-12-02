/**
 * Unix timestamp / date helpers for /dev-tools/timestamp.
 */

export type TimestampUnit = "seconds" | "milliseconds"

export interface TimestampParts {
  seconds: number
  milliseconds: number
  iso: string
  utc: string
  local: string
  relative: string
}

export interface TimestampParse {
  date: Date | null
  error: string | null
}

export function parseTimestamp(
  raw: string,
  unit: TimestampUnit
): TimestampParse {
  const value = raw.trim()
  if (!value) return { date: null, error: null }
  if (!/^-?\d+(?:\.\d+)?$/.test(value)) {
    return { date: null, error: "Enter a numeric Unix timestamp." }
  }

  const number = Number(value)
  if (!Number.isFinite(number)) {
    return { date: null, error: "That timestamp is not a finite number." }
  }

  const milliseconds = unit === "seconds" ? number * 1000 : number
  const date = new Date(milliseconds)
  if (Number.isNaN(date.getTime())) {
    return { date: null, error: "That timestamp is outside the supported range." }
  }
  return { date, error: null }
}

export function parseDateInput(raw: string): TimestampParse {
  const value = raw.trim()
  if (!value) return { date: null, error: null }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return {
      date: null,
      error: "Could not parse that date. Try ISO 8601, e.g. 2025-01-01T12:00:00Z.",
    }
  }
  return { date, error: null }
}

export function relativeTime(target: number, now: number): string {
  const diff = target - now
  const absolute = Math.abs(diff)
  const seconds = Math.round(absolute / 1000)
  const minutes = Math.round(absolute / 60000)
  const hours = Math.round(absolute / 3_600_000)
  const days = Math.round(absolute / 86_400_000)

  let amount: string
  if (seconds < 60) amount = `${seconds} second${seconds === 1 ? "" : "s"}`
  else if (minutes < 60) amount = `${minutes} minute${minutes === 1 ? "" : "s"}`
  else if (hours < 48) amount = `${hours} hour${hours === 1 ? "" : "s"}`
  else amount = `${days} day${days === 1 ? "" : "s"}`

  return diff === 0 ? "now" : diff > 0 ? `in ${amount}` : `${amount} ago`
}

export function describeTimestamp(date: Date, now: number): TimestampParts {
  const milliseconds = date.getTime()
  return {
    seconds: Math.floor(milliseconds / 1000),
    milliseconds,
    iso: date.toISOString(),
    utc: date.toUTCString(),
    local: date.toLocaleString(),
    relative: relativeTime(milliseconds, now),
  }
}
