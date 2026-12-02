/**
 * HTML → JSX conversion for /dev-tools/html-to-jsx.
 *
 * Attribute mapping covers the common React differences (className, htmlFor,
 * camelCased SVG/DOM attributes, inline style objects, self-closing void tags,
 * JSX comments). It is a converter, not a full HTML parser: malformed markup is
 * passed through unchanged where possible.
 */

const ATTRIBUTE_MAP: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  maxlength: "maxLength",
  minlength: "minLength",
  colspan: "colSpan",
  rowspan: "rowSpan",
  contenteditable: "contentEditable",
  autocomplete: "autoComplete",
  autofocus: "autoFocus",
  readonly: "readOnly",
  srcset: "srcSet",
  frameborder: "frameBorder",
  allowfullscreen: "allowFullScreen",
  novalidate: "noValidate",
  enctype: "encType",
  datetime: "dateTime",
  crossorigin: "crossOrigin",
  referrerpolicy: "referrerPolicy",
  playsinline: "playsInline",
  autoplay: "autoPlay",
  acceptcharset: "acceptCharset",
  "accept-charset": "acceptCharset",
  "http-equiv": "httpEquiv",
  charset: "charSet",
  usemap: "useMap",
  hreflang: "hrefLang",
  spellcheck: "spellCheck",
  accesskey: "accessKey",
  draggable: "draggable",
  dropzone: "dropzone",
  formaction: "formAction",
  formenctype: "formEncType",
  formmethod: "formMethod",
  formnovalidate: "formNoValidate",
  formtarget: "formTarget",
}

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link",
  "meta", "param", "source", "track", "wbr",
])

function camelCaseAttribute(name: string): string {
  const lower = name.toLowerCase()
  if (ATTRIBUTE_MAP[lower]) return ATTRIBUTE_MAP[lower]
  if (lower.startsWith("aria-") || lower.startsWith("data-")) return lower
  if (/^on[a-z]+$/.test(lower)) {
    return `on${lower.charAt(2).toUpperCase()}${lower.slice(3)}`
  }
  return name.replace(/-([a-z])/g, (_match, char: string) => char.toUpperCase())
}

function styleObject(value: string): string {
  const declarations = value
    .split(";")
    .map((declaration) => declaration.trim())
    .filter(Boolean)

  const properties = declarations.map((declaration) => {
    const separator = declaration.indexOf(":")
    if (separator === -1) return null
    const rawName = declaration.slice(0, separator).trim()
    const rawValue = declaration.slice(separator + 1).trim()
    if (!rawName) return null
    const name = rawName.startsWith("--")
      ? `"${rawName}"`
      : rawName.replace(/-([a-z])/g, (_match, char: string) => char.toUpperCase())
    return `${name}: ${JSON.stringify(rawValue)}`
  })

  return `{{ ${properties.filter(Boolean).join(", ")} }}`
}

function jsxValue(value: string): string {
  if (value.startsWith("{") && value.endsWith("}")) return value
  if (/[{}"]/.test(value)) return `{${JSON.stringify(value)}}`
  return `"${value}"`
}

const ATTRIBUTE_PATTERN =
  /([:@\w-]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g

function convertAttributes(source: string): string {
  const parts: string[] = []

  for (const match of source.matchAll(ATTRIBUTE_PATTERN)) {
    const rawName = match[1]
    if (!rawName) continue

    const rawValue = match[3] ?? match[4] ?? match[5]
    const name = camelCaseAttribute(rawName)

    if (rawValue === undefined) {
      parts.push(name)
      continue
    }

    if (rawName.toLowerCase() === "style") {
      parts.push(`${name}=${styleObject(rawValue)}`)
      continue
    }

    parts.push(`${name}=${jsxValue(rawValue)}`)
  }

  return parts.length > 0 ? ` ${parts.join(" ")}` : ""
}

const TAG_PATTERN =
  /<([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)\s*(\/?)>/g

export function htmlToJsx(input: string): string {
  if (!input.trim()) return ""

  const rawBlocks: string[] = []
  let output = input.replace(
    /(<(script|style|pre)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi,
    (_match, open: string, _tag: string, body: string, close: string) => {
      const index = rawBlocks.push(body) - 1
      return `${open}\uE000RAW${index}\uE001${close}`
    }
  )

  output = output.replace(/<!--([\s\S]*?)-->/g, (_match, body: string) => {
    return `{/*${body}*/}`
  })

  output = output.replace(
    TAG_PATTERN,
    (_match, rawTag: string, rawAttributes: string, selfClose: string) => {
      const tag = rawTag.toLowerCase()
      const attributes = convertAttributes(rawAttributes.trim())
      const closing = selfClose === "/" || VOID_TAGS.has(tag)
      return `<${tag}${attributes}${closing ? " /" : ""}>`
    }
  )

  output = output.replace(/\uE000RAW(\d+)\uE001/g, (_match, index: string) => {
    return rawBlocks[Number(index)] ?? ""
  })

  // Common HTML entities that are ambiguous inside JSX text.
  output = output.replace(/&nbsp;/g, '{"\\u00a0"}')

  return output
}
