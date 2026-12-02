/**
 * Dependency-free SVG optimiser for /dev-tools/svg-optimizer.
 *
 * It works on the markup string rather than the DOM so the same result is
 * produced during SSR and in the browser. The transforms are conservative:
 * comments/metadata/empty groups, optional dimensions, numeric precision and
 * inter-tag whitespace.
 */

export interface SvgOptions {
  removeComments: boolean
  removeMetadata: boolean
  removeEmptyGroups: boolean
  removeDimensions: boolean
  /** Decimal places kept in path/coordinate numbers (0–4). */
  precision: number
}

export const DEFAULT_SVG_OPTIONS: SvgOptions = {
  removeComments: true,
  removeMetadata: true,
  removeEmptyGroups: true,
  removeDimensions: false,
  precision: 2,
}

export interface SvgResult {
  output: string
  error: string | null
  originalBytes: number
  outputBytes: number
}

function byteLength(value: string): number {
  return new TextEncoder().encode(value).length
}

function roundNumbers(value: string, precision: number): string {
  return value.replace(/-?\d*\.\d+(?:e[-+]?\d+)?/gi, (match) => {
    const number = Number(match)
    if (!Number.isFinite(number)) return match
    return String(Number(number.toFixed(precision)))
  })
}

const NUMERIC_ATTRIBUTES =
  /(\b(?:d|points|viewBox|transform|x|y|x1|y1|x2|y2|cx|cy|r|rx|ry|width|height|stroke-width|stroke-dasharray|opacity|fill-opacity|stroke-opacity|offset)=")([^"]*)(")/gi

export function optimizeSvg(input: string, options: SvgOptions): SvgResult {
  const originalBytes = byteLength(input)
  const trimmed = input.trim()

  if (!trimmed) {
    return { output: "", error: null, originalBytes, outputBytes: 0 }
  }

  if (!/<svg[\s>]/i.test(trimmed) || !/<\/svg>/i.test(trimmed)) {
    return {
      output: "",
      error: "Expected a complete <svg> … </svg> document.",
      originalBytes,
      outputBytes: 0,
    }
  }

  let svg = trimmed

  if (options.removeComments) {
    svg = svg.replace(/<!--[\s\S]*?-->/g, "")
  }
  if (options.removeMetadata) {
    svg = svg
      .replace(/<\?xml[\s\S]*?\?>/gi, "")
      .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
      .replace(/<metadata\b[\s\S]*?<\/metadata>/gi, "")
      .replace(/<desc\b[\s\S]*?<\/desc>/gi, "")
  }
  if (options.removeEmptyGroups) {
    let previous = ""
    while (previous !== svg) {
      previous = svg
      svg = svg.replace(/<g\b[^>]*>\s*<\/g>/gi, "")
    }
  }
  if (options.removeDimensions) {
    svg = svg.replace(/\s(?:width|height)="[^"]*"/gi, "")
  }

  const precision = Math.max(0, Math.min(4, Math.round(options.precision)))
  svg = svg.replace(NUMERIC_ATTRIBUTES, (_match, start: string, value: string, end: string) => {
    return `${start}${roundNumbers(value, precision)}${end}`
  })

  // Collapse the indentation between tags but keep a single space between
  // adjacent text nodes so inline text does not run together.
  svg = svg
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+\/>/g, "/>")
    .trim()

  return {
    output: svg,
    error: null,
    originalBytes,
    outputBytes: byteLength(svg),
  }
}

export function svgPreviewUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function savingsPercent(original: number, output: number): number {
  if (original <= 0) return 0
  return Math.max(0, Math.round(((original - output) / original) * 100))
}
