/**
 * Colour model shared by /dev-tools/color-palette and /dev-tools/color-converter.
 * All helpers are pure and operate on 0–255 RGB / 0–360 HSL values.
 */

export interface RGB {
  r: number
  g: number
  b: number
}

export interface HSL {
  h: number
  s: number
  l: number
}

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Accepts `abc`, `#abc`, `aabbcc`, `#aabbcc`; returns `#aabbcc` or null. */
export function normalizeHex(input: string): string | null {
  const match = HEX_PATTERN.exec(input.trim())
  if (!match) return null
  const body =
    match[1].length === 3
      ? match[1]
          .split("")
          .map((char) => char + char)
          .join("")
      : match[1]
  return `#${body.toLowerCase()}`
}

export function hexToRgb(input: string): RGB | null {
  const hex = normalizeHex(input)
  if (!hex) return null
  return {
    r: Number.parseInt(hex.slice(1, 3), 16),
    g: Number.parseInt(hex.slice(3, 5), 16),
    b: Number.parseInt(hex.slice(5, 7), 16),
  }
}

export function rgbToHex({ r, g, b }: RGB): string {
  const part = (value: number) =>
    Math.round(clamp(value, 0, 255)).toString(16).padStart(2, "0")
  return `#${part(r)}${part(g)}${part(b)}`
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const red = clamp(r, 0, 255) / 255
  const green = clamp(g, 0, 255) / 255
  const blue = clamp(b, 0, 255) / 255

  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const delta = max - min
  const lightness = (max + min) / 2

  let hue = 0
  let saturation = 0

  if (delta !== 0) {
    saturation =
      lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)
    switch (max) {
      case red:
        hue = (green - blue) / delta + (green < blue ? 6 : 0)
        break
      case green:
        hue = (blue - red) / delta + 2
        break
      default:
        hue = (red - green) / delta + 4
        break
    }
    hue *= 60
  }

  return {
    h: Math.round(hue),
    s: Math.round(saturation * 100),
    l: Math.round(lightness * 100),
  }
}

export function hslToRgb({ h, s, l }: HSL): RGB {
  const hue = ((h % 360) + 360) % 360
  const saturation = clamp(s, 0, 100) / 100
  const lightness = clamp(l, 0, 100) / 100

  if (saturation === 0) {
    const value = Math.round(lightness * 255)
    return { r: value, g: value, b: value }
  }

  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation
  const section = hue / 60
  const x = chroma * (1 - Math.abs((section % 2) - 1))
  let red = 0
  let green = 0
  let blue = 0

  if (section < 1) [red, green, blue] = [chroma, x, 0]
  else if (section < 2) [red, green, blue] = [x, chroma, 0]
  else if (section < 3) [red, green, blue] = [0, chroma, x]
  else if (section < 4) [red, green, blue] = [0, x, chroma]
  else if (section < 5) [red, green, blue] = [x, 0, chroma]
  else [red, green, blue] = [chroma, 0, x]

  const match = lightness - chroma / 2
  return {
    r: Math.round((red + match) * 255),
    g: Math.round((green + match) * 255),
    b: Math.round((blue + match) * 255),
  }
}

export function hexToHsl(input: string): HSL | null {
  const rgb = hexToRgb(input)
  return rgb ? rgbToHsl(rgb) : null
}

export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl))
}

export function formatRgb(rgb: RGB): string {
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
}

export function formatHsl(hsl: HSL): string {
  return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`
}

export interface ParsedColor {
  hex: string
  rgb: RGB
  hsl: HSL
}

/** Parses hex, `rgb(...)` and `hsl(...)` (alpha values are ignored). */
export function parseColorInput(input: string): ParsedColor | null {
  const value = input.trim()
  if (!value) return null

  const hex = normalizeHex(value)
  if (hex) {
    const rgb = hexToRgb(hex)!
    return { hex, rgb, hsl: rgbToHsl(rgb) }
  }

  const rgbMatch =
    /^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)/i.exec(value)
  if (rgbMatch) {
    const rgb = {
      r: Math.round(clamp(Number(rgbMatch[1]), 0, 255)),
      g: Math.round(clamp(Number(rgbMatch[2]), 0, 255)),
      b: Math.round(clamp(Number(rgbMatch[3]), 0, 255)),
    }
    return { hex: rgbToHex(rgb), rgb, hsl: rgbToHsl(rgb) }
  }

  const hslMatch =
    /^hsla?\(\s*(-?[\d.]+)(?:deg)?\s*[, ]\s*([\d.]+)%?\s*[, ]\s*([\d.]+)%?/i.exec(
      value
    )
  if (hslMatch) {
    const hsl = {
      h: ((Number(hslMatch[1]) % 360) + 360) % 360,
      s: clamp(Number(hslMatch[2]), 0, 100),
      l: clamp(Number(hslMatch[3]), 0, 100),
    }
    const rgb = hslToRgb(hsl)
    return { hex: rgbToHex(rgb), rgb, hsl }
  }

  return null
}

/* ------------------------------------------------------------------ */
/* Contrast                                                            */
/* ------------------------------------------------------------------ */

function channelLuminance(value: number): number {
  const channel = value / 255
  return channel <= 0.03928
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance(rgb: RGB): number {
  return (
    0.2126 * channelLuminance(rgb.r) +
    0.7152 * channelLuminance(rgb.g) +
    0.0722 * channelLuminance(rgb.b)
  )
}

export function contrastRatio(a: RGB, b: RGB): number {
  const first = relativeLuminance(a)
  const second = relativeLuminance(b)
  const lighter = Math.max(first, second)
  const darker = Math.min(first, second)
  return (lighter + 0.05) / (darker + 0.05)
}

/* ------------------------------------------------------------------ */
/* Palette                                                             */
/* ------------------------------------------------------------------ */

export type PaletteHarmony =
  | "analogous"
  | "complementary"
  | "triadic"
  | "tetradic"
  | "monochrome"
  | "shades"

export const PALETTE_HARMONIES: readonly {
  value: PaletteHarmony
  label: string
}[] = [
  { value: "analogous", label: "Analogous" },
  { value: "complementary", label: "Complementary" },
  { value: "triadic", label: "Triadic" },
  { value: "tetradic", label: "Tetradic" },
  { value: "monochrome", label: "Monochrome" },
  { value: "shades", label: "Shades" },
]

const HARMONY_HUES: Record<
  Exclude<PaletteHarmony, "monochrome" | "shades">,
  number[]
> = {
  analogous: [-60, -30, 0, 30, 60],
  complementary: [0, 180, 0, 180, 0],
  triadic: [0, 120, 240, 0, 120],
  tetradic: [0, 90, 180, 270, 0],
}

/**
 * Returns `count` swatches derived from `hex`. Adjacent swatches alternate
 * lightness slightly so every harmony reads as a palette, not a flat set.
 */
export function generatePalette(
  hex: string,
  harmony: PaletteHarmony,
  count = 5
): ParsedColor[] {
  const base = parseColorInput(hex) ?? parseColorInput("#3b82f6")!
  const total = Math.max(2, Math.min(10, count))
  const swatches: ParsedColor[] = []

  if (harmony === "shades" || harmony === "monochrome") {
    for (let index = 0; index < total; index += 1) {
      const step = total === 1 ? 0 : index / (total - 1)
      const hsl: HSL =
        harmony === "shades"
          ? {
              h: base.hsl.h,
              s: base.hsl.s,
              l: 92 - step * 84,
            }
          : {
              h: base.hsl.h,
              s: clamp(base.hsl.s + (step - 0.5) * 40, 10, 100),
              l: clamp(base.hsl.l + (step - 0.5) * 45, 8, 92),
            }
      const rgb = hslToRgb(hsl)
      swatches.push({ hex: rgbToHex(rgb), rgb, hsl: rgbToHsl(rgb) })
    }
    return swatches
  }

  const hues = HARMONY_HUES[harmony]
  for (let index = 0; index < total; index += 1) {
    const offset = hues[index % hues.length]
    const hsl: HSL = {
      h: (base.hsl.h + offset + 360) % 360,
      s: clamp(base.hsl.s, 18, 92),
      l: clamp(base.hsl.l + (index % 2 === 0 ? 0 : 8), 12, 88),
    }
    const rgb = hslToRgb(hsl)
    swatches.push({ hex: rgbToHex(rgb), rgb, hsl: rgbToHsl(rgb) })
  }
  return swatches
}

export function paletteCss(swatches: ParsedColor[], prefix = "color"): string {
  return swatches
    .map((swatch, index) => `--${prefix}-${index + 1}: ${swatch.hex};`)
    .join("\n")
}
