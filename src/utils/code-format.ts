/**
 * Lightweight CSS / JavaScript / HTML formatter and minifier for
 * /dev-tools/code-formatter.
 *
 * This is deliberately dependency-free and conservative: strings, template
 * literals and comments are masked before whitespace work so their contents
 * are never rewritten. It is not a full parser — complex JS (regex literals,
 * automatic semicolon insertion edge cases) should be reviewed after use.
 */

export type CodeLanguage = "css" | "js" | "html"
export type CodeMode = "format" | "minify"

export interface CodeResult {
  output: string
  error: string | null
}

const TOKEN_START = "\uE000"
const TOKEN_END = "\uE001"
const TOKEN_PATTERN = /\uE000(\d+)\uE001/g

interface Masked {
  text: string
  restore: (text: string, keepComments: boolean) => string
}

function makeMasked(input: string, tokens: { value: string; comment: boolean }[]): Masked {
  return {
    text: input,
    restore(text, keepComments) {
      return text.replace(TOKEN_PATTERN, (_match, index: string) => {
        const token = tokens[Number(index)]
        if (!token) return ""
        if (!keepComments && token.comment) return ""
        return token.value
      })
    },
  }
}

function maskCode(input: string): Masked {
  const tokens: { value: string; comment: boolean }[] = []
  let text = ""
  let index = 0

  const push = (value: string, comment: boolean) => {
    const tokenIndex = tokens.push({ value, comment }) - 1
    text += `${TOKEN_START}${tokenIndex}${TOKEN_END}`
  }

  while (index < input.length) {
    const char = input[index]
    const next = input[index + 1]

    if (char === "/" && next === "/") {
      const end = input.indexOf("\n", index)
      const stop = end === -1 ? input.length : end
      push(input.slice(index, stop), true)
      index = stop
      continue
    }

    if (char === "/" && next === "*") {
      const end = input.indexOf("*/", index + 2)
      const stop = end === -1 ? input.length : end + 2
      push(input.slice(index, stop), true)
      index = stop
      continue
    }

    if (char === '"' || char === "'" || char === "`") {
      let cursor = index + 1
      while (cursor < input.length) {
        if (input[cursor] === "\\") {
          cursor += 2
          continue
        }
        if (input[cursor] === char) {
          cursor += 1
          break
        }
        cursor += 1
      }
      push(input.slice(index, cursor), false)
      index = cursor
      continue
    }

    text += char
    index += 1
  }

  return makeMasked(text, tokens)
}

function maskHtml(input: string): Masked {
  const tokens: { value: string; comment: boolean }[] = []
  let text = ""
  let index = 0

  const push = (value: string, comment: boolean) => {
    const tokenIndex = tokens.push({ value, comment }) - 1
    text += `${TOKEN_START}${tokenIndex}${TOKEN_END}`
  }

  while (index < input.length) {
    if (input.startsWith("<!--", index)) {
      const end = input.indexOf("-->", index + 4)
      const stop = end === -1 ? input.length : end + 3
      push(input.slice(index, stop), true)
      index = stop
      continue
    }

    const rawMatch = /^<(script|style|pre|textarea)\b/i.exec(input.slice(index))
    if (rawMatch) {
      const tag = rawMatch[1].toLowerCase()
      const close = input.toLowerCase().indexOf(`</${tag}`, index)
      const stop = close === -1 ? input.length : close
      const closeEnd = close === -1 ? input.length : input.indexOf(">", close) + 1
      push(input.slice(index, Math.max(stop, closeEnd)), false)
      index = Math.max(stop, closeEnd)
      continue
    }

    text += input[index]
    index += 1
  }

  return makeMasked(text, tokens)
}

/* ------------------------------------------------------------------ */
/* Shared formatting                                                   */
/* ------------------------------------------------------------------ */

const INDENT = "  "

function indentLines(source: string): string {
  const raw = source
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)

  // `else` / `catch` / `finally` belong on the closing-brace line.
  const merged: string[] = []
  for (const line of raw) {
    const previous = merged[merged.length - 1]
    if (
      previous?.endsWith("}") &&
      /^(else|catch|finally|while)\b/.test(line)
    ) {
      merged[merged.length - 1] = `${previous} ${line}`
    } else {
      merged.push(line)
    }
  }

  let depth = 0
  const output: string[] = []
  for (const line of merged) {
    const opens = (line.match(/{/g) ?? []).length
    const closes = (line.match(/}/g) ?? []).length
    const leadingClose = line.startsWith("}")
    const lineDepth = leadingClose ? Math.max(0, depth - 1) : depth
    output.push(`${INDENT.repeat(lineDepth)}${line}`)
    depth = Math.max(0, depth + opens - closes)
  }
  return output.join("\n")
}

function formatCss(masked: string): string {
  const compact = masked.replace(/\s+/g, " ").trim()
  const broken = compact
    .replace(/\s*{\s*/g, " {\n")
    .replace(/\s*}\s*/g, "\n}\n")
    .replace(/\s*;\s*/g, ";\n")
  return indentLines(broken)
}

function formatJs(masked: string): string {
  const compact = masked.replace(/\s+/g, " ").trim()
  let output = ""
  let parens = 0
  let brackets = 0

  for (const char of compact) {
    if (char === "(") parens += 1
    else if (char === ")") parens = Math.max(0, parens - 1)
    else if (char === "[") brackets += 1
    else if (char === "]") brackets = Math.max(0, brackets - 1)

    if (char === "{") {
      output += " {\n"
      continue
    }
    if (char === "}") {
      output += "\n}\n"
      continue
    }
    if (char === ";" && parens === 0 && brackets === 0) {
      output += ";\n"
      continue
    }
    output += char
  }

  return indentLines(output)
}

const HTML_BLOCK =
  "html|head|body|div|section|article|header|footer|main|aside|nav|ul|ol|li|dl|dt|dd|table|thead|tbody|tfoot|tr|td|th|form|fieldset|legend|p|h[1-6]|blockquote|figure|figcaption|details|summary|script|style|link|meta|title|br|hr"

function formatHtml(masked: string): string {
  const broken = masked
    .replace(/\s+/g, " ")
    .trim()
    .replace(
      new RegExp(`(<\\/?(?:${HTML_BLOCK})\\b[^>]*>)`, "gi"),
      "\n$1\n"
    )

  const voidTags = new Set([
    "area", "base", "br", "col", "embed", "hr", "img", "input", "link",
    "meta", "param", "source", "track", "wbr",
  ])

  let depth = 0
  const output: string[] = []

  for (const raw of broken.split("\n")) {
    const line = raw.trim()
    if (!line) continue

    const closing = /^<\//.test(line)
    const opening = /^<([a-z][\w:-]*)/i.exec(line)
    const tag = opening?.[1]?.toLowerCase()
    const selfClosing =
      /\/>$/.test(line) || (tag ? voidTags.has(tag) : false)

    if (closing) depth = Math.max(0, depth - 1)
    output.push(`${INDENT.repeat(depth)}${line}`)
    if (opening && !closing && !selfClosing && !line.includes(`</${tag}>`)) {
      depth += 1
    }
  }

  return output.join("\n")
}

/* ------------------------------------------------------------------ */
/* Minifiers                                                           */
/* ------------------------------------------------------------------ */

function minifyCss(masked: string): string {
  return masked
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\s*([{}:;,>+~])\s*/g, "$1")
    .replace(/;}/g, "}")
}

function minifyJs(masked: string): string {
  return masked
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim()
    .replace(/ *([{};,]) */g, "$1")
    .replace(/\( /g, "(")
    .replace(/ \)/g, ")")
}

function minifyHtml(masked: string): string {
  return masked
    .replace(/>\s+</g, "><")
    .replace(/[ \t]{2,}/g, " ")
    .trim()
}

/* ------------------------------------------------------------------ */
/* Entry point                                                         */
/* ------------------------------------------------------------------ */

export function processCode(
  input: string,
  language: CodeLanguage,
  mode: CodeMode
): CodeResult {
  if (!input.trim()) return { output: "", error: null }

  try {
    if (language === "html") {
      const masked = maskHtml(input)
      const output =
        mode === "format" ? formatHtml(masked.text) : minifyHtml(masked.text)
      return { output: masked.restore(output, mode === "format"), error: null }
    }

    const masked = maskCode(input)
    const output =
      language === "css"
        ? mode === "format"
          ? formatCss(masked.text)
          : minifyCss(masked.text)
        : mode === "format"
          ? formatJs(masked.text)
          : minifyJs(masked.text)
    return { output: masked.restore(output, mode === "format"), error: null }
  } catch (error) {
    return {
      output: "",
      error:
        error instanceof Error ? error.message : "Could not process the input.",
    }
  }
}

export function byteSize(value: string): number {
  return new TextEncoder().encode(value).length
}
