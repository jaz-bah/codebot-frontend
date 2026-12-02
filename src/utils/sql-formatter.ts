/**
 * Lightweight SQL formatter for /dev-tools/sql-formatter.
 *
 * Strings and comments are masked before keyword casing and whitespace work,
 * so their contents are preserved. Major clauses start new lines; `AND`/`OR`
 * are indented under the clause they belong to.
 */

export type SqlKeywordCase = "upper" | "lower" | "preserve"

export interface SqlResult {
  output: string
  error: string | null
}

const KEYWORDS = [
  "SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT",
  "OFFSET", "UNION ALL", "UNION", "INTERSECT", "EXCEPT", "INSERT INTO",
  "INSERT", "UPDATE", "DELETE FROM", "DELETE", "VALUES", "SET", "LEFT JOIN",
  "RIGHT JOIN", "INNER JOIN", "FULL JOIN", "CROSS JOIN", "JOIN", "ON",
  "AS", "AND", "OR", "NOT", "NULL", "IS", "IN", "EXISTS", "BETWEEN",
  "LIKE", "ILIKE", "CASE", "WHEN", "THEN", "ELSE", "END", "DISTINCT",
  "COUNT", "SUM", "AVG", "MIN", "MAX", "ASC", "DESC", "CREATE TABLE",
  "ALTER TABLE", "DROP TABLE", "PRIMARY KEY", "FOREIGN KEY", "REFERENCES",
] as const

const CLAUSE_STARTERS = [
  "SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT",
  "OFFSET", "UNION ALL", "UNION", "INTERSECT", "EXCEPT", "INSERT INTO",
  "UPDATE", "DELETE FROM", "VALUES", "SET", "LEFT JOIN", "RIGHT JOIN",
  "INNER JOIN", "FULL JOIN", "CROSS JOIN", "JOIN", "ON", "CREATE TABLE",
  "ALTER TABLE", "DROP TABLE",
] as const

const MASK_START = "\uE000"
const MASK_END = "\uE001"

function maskSql(input: string): {
  text: string
  tokens: string[]
  error: string | null
} {
  const tokens: string[] = []
  let text = ""
  let index = 0

  while (index < input.length) {
    const char = input[index]
    const next = input[index + 1]

    if (char === "-" && next === "-") {
      const end = input.indexOf("\n", index)
      const stop = end === -1 ? input.length : end
      const tokenIndex = tokens.push(input.slice(index, stop)) - 1
      text += `${MASK_START}${tokenIndex}${MASK_END}`
      index = stop
      continue
    }

    if (char === "/" && next === "*") {
      const end = input.indexOf("*/", index + 2)
      if (end === -1) {
        return { text, tokens, error: "Unterminated block comment." }
      }
      const tokenIndex = tokens.push(input.slice(index, end + 2)) - 1
      text += `${MASK_START}${tokenIndex}${MASK_END}`
      index = end + 2
      continue
    }

    if (char === "'" || char === '"' || char === "`") {
      let cursor = index + 1
      let closed = false
      while (cursor < input.length) {
        if (input[cursor] === char) {
          if (input[cursor + 1] === char) {
            cursor += 2
            continue
          }
          cursor += 1
          closed = true
          break
        }
        if (input[cursor] === "\\") {
          cursor += 2
          continue
        }
        cursor += 1
      }
      if (!closed) {
        return { text, tokens, error: "Unterminated string literal." }
      }
      const tokenIndex = tokens.push(input.slice(index, cursor)) - 1
      text += `${MASK_START}${tokenIndex}${MASK_END}`
      index = cursor
      continue
    }

    text += char
    index += 1
  }

  return { text, tokens, error: null }
}

function restore(text: string, tokens: string[]): string {
  return text.replace(/\uE000(\d+)\uE001/g, (_match, index: string) => {
    return tokens[Number(index)] ?? ""
  })
}

function applyKeywordCase(text: string, keywordCase: SqlKeywordCase): string {
  if (keywordCase === "preserve") return text
  const map = new Map<string, string>(
    KEYWORDS.map((keyword) => [
      keyword,
      keywordCase === "upper" ? keyword : keyword.toLowerCase(),
    ])
  )

  const pattern = new RegExp(`\\b(${KEYWORDS.join("|")})\\b`, "gi")
  return text.replace(pattern, (match) => {
    const key = match.toUpperCase().replace(/\s+/g, " ")
    return map.get(key) ?? match
  })
}

export function formatSql(
  input: string,
  options: { keywordCase: SqlKeywordCase; indent: number }
): SqlResult {
  if (!input.trim()) return { output: "", error: null }

  const masked = maskSql(input)
  if (masked.error) return { output: "", error: masked.error }

  const cased = applyKeywordCase(masked.text, options.keywordCase)
  const compact = cased.replace(/\s+/g, " ").trim()

  const clausePattern = new RegExp(
    `\\s+(?=(?:${CLAUSE_STARTERS.join("|")})\\b)`,
    "gi"
  )
  let formatted = compact.replace(clausePattern, "\n")

  // Keep boolean operators readable under the current clause.
  const indent = " ".repeat(Math.max(1, Math.min(8, options.indent)))
  formatted = formatted.replace(/\s+(?=(?:AND|OR)\b)/gi, `\n${indent}`)

  const output = formatted
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n")

  return { output: restore(output, masked.tokens), error: null }
}

export function minifySql(
  input: string,
  keywordCase: SqlKeywordCase
): SqlResult {
  if (!input.trim()) return { output: "", error: null }

  const masked = maskSql(input)
  if (masked.error) return { output: "", error: masked.error }

  const cased = applyKeywordCase(masked.text, keywordCase)
  const output = cased
    .replace(/\s+/g, " ")
    .replace(/\s*,\s*/g, ", ")
    .replace(/\s*([()])\s*/g, "$1")
    .trim()

  return { output: restore(output, masked.tokens), error: null }
}
