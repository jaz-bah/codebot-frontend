/**
 * JSON validation/formatting model for /dev-tools/json-formatter.
 */

export type JsonIndent = "2" | "4" | "tab"

export interface JsonResult {
  output: string
  error: string | null
}

function indentValue(indent: JsonIndent): string | number {
  return indent === "tab" ? "\t" : Number(indent)
}

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue)
  if (value && typeof value === "object") {
    const source = value as Record<string, unknown>
    const sorted: Record<string, unknown> = {}
    for (const key of Object.keys(source).sort((a, b) => a.localeCompare(b))) {
      sorted[key] = sortValue(source[key])
    }
    return sorted
  }
  return value
}

/** Turns the V8 parse message into a message with line/column when possible. */
function describeParseError(error: unknown, input: string): string {
  const message = error instanceof Error ? error.message : "Invalid JSON."
  const match = /position\s+(\d+)/i.exec(message)
  if (!match) return message

  const position = Math.min(Number(match[1]), input.length)
  const before = input.slice(0, position)
  const line = before.split("\n").length
  const column = position - before.lastIndexOf("\n")
  return `${message} (line ${line}, column ${column})`
}

export function processJson(
  input: string,
  options: {
    indent: JsonIndent
    sortKeys: boolean
    minify: boolean
  }
): JsonResult {
  if (!input.trim()) return { output: "", error: null }

  try {
    const parsed = JSON.parse(input) as unknown
    const value = options.sortKeys ? sortValue(parsed) : parsed
    const output = options.minify
      ? JSON.stringify(value)
      : JSON.stringify(value, null, indentValue(options.indent))
    return { output, error: null }
  } catch (error) {
    return { output: "", error: describeParseError(error, input) }
  }
}

/** Counts object keys and array items so the UI can show a shape summary. */
export function countJsonNodes(value: unknown): number {
  if (Array.isArray(value)) {
    return value.reduce<number>((total, item) => total + 1 + countJsonNodes(item), 0)
  }
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).reduce<number>(
      (total, item) => total + 1 + countJsonNodes(item),
      0
    )
  }
  return 0
}

export function jsonByteSize(value: string): number {
  return new TextEncoder().encode(value).length
}
