/**
 * Five-field cron parsing/building for /dev-tools/cron-builder.
 * Supports `*`, lists, ranges, steps and month/weekday names.
 */

export interface CronFields {
  minute: string
  hour: string
  dayOfMonth: string
  month: string
  dayOfWeek: string
}

export const DEFAULT_CRON_FIELDS: CronFields = {
  minute: "0",
  hour: "9",
  dayOfMonth: "*",
  month: "*",
  dayOfWeek: "1-5",
}

export const CRON_PRESETS = [
  {
    label: "Every minute",
    fields: { minute: "*", hour: "*", dayOfMonth: "*", month: "*", dayOfWeek: "*" },
  },
  {
    label: "Every 15 minutes",
    fields: { minute: "*/15", hour: "*", dayOfMonth: "*", month: "*", dayOfWeek: "*" },
  },
  {
    label: "Hourly",
    fields: { minute: "0", hour: "*", dayOfMonth: "*", month: "*", dayOfWeek: "*" },
  },
  {
    label: "Daily at midnight",
    fields: { minute: "0", hour: "0", dayOfMonth: "*", month: "*", dayOfWeek: "*" },
  },
  {
    label: "Weekdays at 09:00",
    fields: { minute: "0", hour: "9", dayOfMonth: "*", month: "*", dayOfWeek: "1-5" },
  },
  {
    label: "Weekly on Monday",
    fields: { minute: "0", hour: "9", dayOfMonth: "*", month: "*", dayOfWeek: "1" },
  },
  {
    label: "Monthly on the 1st",
    fields: { minute: "0", hour: "0", dayOfMonth: "1", month: "*", dayOfWeek: "*" },
  },
  {
    label: "Yearly on Jan 1",
    fields: { minute: "0", hour: "0", dayOfMonth: "1", month: "1", dayOfWeek: "*" },
  },
] as const

const MONTH_NAMES = [
  "jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec",
] as const

const DAY_NAMES = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const

interface FieldSpec {
  label: string
  min: number
  max: number
  names?: readonly string[]
}

const SPECS: Record<keyof CronFields, FieldSpec> = {
  minute: { label: "Minute", min: 0, max: 59 },
  hour: { label: "Hour", min: 0, max: 23 },
  dayOfMonth: { label: "Day of month", min: 1, max: 31 },
  month: { label: "Month", min: 1, max: 12, names: MONTH_NAMES },
  dayOfWeek: { label: "Day of week", min: 0, max: 7, names: DAY_NAMES },
}

const FIELD_ORDER: (keyof CronFields)[] = [
  "minute", "hour", "dayOfMonth", "month", "dayOfWeek",
]

function parseToken(token: string, spec: FieldSpec): number | null {
  const lower = token.trim().toLowerCase()
  if (spec.names) {
    const index = spec.names.indexOf(lower)
    if (index !== -1) {
      // Month names are 1-based; weekday names are 0-based.
      return spec.label === "Month" ? index + 1 : index
    }
  }
  if (!/^\d+$/.test(lower)) return null
  const value = Number(lower)
  return value >= spec.min && value <= spec.max ? value : null
}

export interface ParsedField {
  values: Set<number> | null
  error: string | null
}

export function parseCronField(field: string, key: keyof CronFields): ParsedField {
  const spec = SPECS[key]
  const trimmed = field.trim()
  if (!trimmed) return { values: null, error: `${spec.label} is empty.` }

  const values = new Set<number>()

  for (const part of trimmed.split(",")) {
    const section = part.trim()
    if (!section) return { values: null, error: `${spec.label} has an empty list item.` }

    const [rangePart, stepPart] = section.split("/")
    let step = 1
    if (stepPart !== undefined) {
      if (!/^\d+$/.test(stepPart) || Number(stepPart) < 1) {
        return { values: null, error: `${spec.label} has an invalid step “${section}”.` }
      }
      step = Number(stepPart)
    }

    let start: number
    let end: number

    if (rangePart === "*") {
      start = spec.min
      end = spec.max
    } else if (rangePart.includes("-")) {
      const [startToken, endToken] = rangePart.split("-")
      const parsedStart = parseToken(startToken, spec)
      const parsedEnd = parseToken(endToken, spec)
      if (parsedStart === null || parsedEnd === null) {
        return { values: null, error: `${spec.label} has an invalid range “${section}”.` }
      }
      start = parsedStart
      end = parsedEnd
    } else {
      const parsed = parseToken(rangePart, spec)
      if (parsed === null) {
        return { values: null, error: `${spec.label} has an invalid value “${section}”.` }
      }
      start = parsed
      end = stepPart === undefined ? parsed : spec.max
    }

    if (start > end) {
      return { values: null, error: `${spec.label} range starts after it ends.` }
    }

    for (let value = start; value <= end; value += step) {
      values.add(value)
      // Cron accepts 7 as Sunday too.
      if (key === "dayOfWeek" && value === 7) values.add(0)
    }
  }

  return { values, error: null }
}

export function validateCron(fields: CronFields): string | null {
  for (const key of FIELD_ORDER) {
    const parsed = parseCronField(fields[key], key)
    if (parsed.error) return parsed.error
  }
  return null
}

export function cronExpression(fields: CronFields): string {
  return FIELD_ORDER.map((key) => fields[key].trim() || "*").join(" ")
}

export function matchesCron(date: Date, fields: CronFields): boolean {
  const parsed = FIELD_ORDER.map((key) => parseCronField(fields[key], key))
  if (parsed.some((field) => !field.values)) return false

  const [minute, hour, dayOfMonth, month, dayOfWeek] = parsed.map(
    (field) => field.values!
  )

  if (!minute.has(date.getMinutes())) return false
  if (!hour.has(date.getHours())) return false
  if (!month.has(date.getMonth() + 1)) return false

  const domWildcard = fields.dayOfMonth.trim() === "*"
  const dowWildcard = fields.dayOfWeek.trim() === "*"
  const domMatch = dayOfMonth.has(date.getDate())
  const dowMatch = dayOfWeek.has(date.getDay())

  if (domWildcard && dowWildcard) return true
  if (domWildcard) return dowMatch
  if (dowWildcard) return domMatch
  return domMatch || dowMatch
}

const MAX_MINUTES = 60 * 24 * 366 * 2

export function nextCronRuns(
  fields: CronFields,
  from: number,
  count = 5
): Date[] {
  if (validateCron(fields)) return []

  const runs: Date[] = []
  const cursor = new Date(from)
  cursor.setSeconds(0, 0)
  cursor.setMinutes(cursor.getMinutes() + 1)

  for (let step = 0; step < MAX_MINUTES && runs.length < count; step += 1) {
    if (matchesCron(cursor, fields)) runs.push(new Date(cursor))
    cursor.setMinutes(cursor.getMinutes() + 1)
  }
  return runs
}

function listNames(
  field: string,
  names: readonly string[],
  offset: number
): string | null {
  if (!/^\d+(?:-\d+)?(?:,\d+(?:-\d+)?)*$/.test(field)) return null
  const labels: string[] = []
  for (const part of field.split(",")) {
    const [start, end] = part.split("-").map(Number)
    if (Number.isNaN(start)) continue
    if (end !== undefined && !Number.isNaN(end) && end - start <= 6) {
      for (let value = start; value <= end; value += 1) {
        labels.push(names[(value - offset + names.length) % names.length])
      }
    } else {
      labels.push(names[(start - offset + names.length) % names.length])
    }
  }
  return labels.join(", ")
}

/** Plain-English approximation of the schedule. */
export function describeCron(fields: CronFields): string {
  const error = validateCron(fields)
  if (error) return error

  const { minute, hour, dayOfMonth, month, dayOfWeek } = fields
  const parts: string[] = []

  if (minute === "*" && hour === "*" && dayOfMonth === "*" && month === "*" && dayOfWeek === "*") {
    return "Every minute."
  }

  const minuteStep = /^\*\/(\d+)$/.exec(minute)
  if (minuteStep) {
    parts.push(`Every ${minuteStep[1]} minutes`)
  } else if (minute === "*" && hour === "*") {
    parts.push("Every minute")
  } else if (hour === "*") {
    parts.push(minute === "0" ? "Every hour" : `Every hour at minute ${minute}`)
  } else if (/^\d+$/.test(minute) && /^\d+$/.test(hour)) {
    parts.push(
      `At ${hour.padStart(2, "0")}:${minute.padStart(2, "0")}`
    )
  } else if (hour.startsWith("*/")) {
    parts.push(`Every ${hour.slice(2)} hours`)
  } else {
    parts.push(`At minute ${minute} of hour ${hour}`)
  }

  if (dayOfWeek !== "*") {
    const days = listNames(dayOfWeek, DAY_NAMES, 0)
    if (days) parts.push(`on ${days}`)
  } else if (dayOfMonth !== "*") {
    parts.push(`on day ${dayOfMonth} of the month`)
  } else if (parts[0]?.startsWith("At ")) {
    parts.push("every day")
  }

  if (month !== "*") {
    const months = listNames(month, MONTH_NAMES, 1)
    if (months) parts.push(`in ${months}`)
  }

  return `${parts.join(" ")}.`
}

export const CRON_FIELD_HINTS: Record<keyof CronFields, string> = {
  minute: "0-59 · * , - /",
  hour: "0-23 · * , - /",
  dayOfMonth: "1-31 · * , - /",
  month: "1-12 or jan-dec · * , - /",
  dayOfWeek: "0-7 or sun-sat (0 and 7 = Sunday) · * , - /",
}
