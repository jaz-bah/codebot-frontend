/**
 * Box-shadow model for /dev-tools/box-shadow.
 *
 * Layers are stored as structured values rather than CSS strings so the UI can
 * edit them individually and the generated declaration stays canonical:
 * `inset` first, then x / y / blur / spread, then `rgba()` colour. Zero lengths
 * render without a unit, which is valid CSS and keeps the output tidy.
 */

export interface ShadowLayer {
  id: string
  inset: boolean
  /** px */
  offsetX: number
  /** px */
  offsetY: number
  /** px, non-negative */
  blur: number
  /** px */
  spread: number
  /** #rgb or #rrggbb */
  color: string
  /** 0–1 */
  opacity: number
}

export interface BoxShadowConfig {
  layers: ShadowLayer[]
  /** Preview element background, normalised to #rrggbb. */
  background: string
}

export const SHADOW_LIMITS = {
  offsetX: { min: -100, max: 100 },
  offsetY: { min: -100, max: 100 },
  blur: { min: 0, max: 200 },
  spread: { min: -100, max: 100 },
} as const

export const DEFAULT_BACKGROUND = "#ffffff"

export const DEFAULT_LAYERS: readonly ShadowLayer[] = [
  {
    id: "layer-1",
    inset: false,
    offsetX: 0,
    offsetY: 18,
    blur: 36,
    spread: -12,
    color: "#0f172a",
    opacity: 0.3,
  },
  {
    id: "layer-2",
    inset: false,
    offsetX: 0,
    offsetY: 2,
    blur: 6,
    spread: 0,
    color: "#0f172a",
    opacity: 0.16,
  },
]

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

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

export function hexToRgb(input: string): [number, number, number] | null {
  const hex = normalizeHex(input)
  if (!hex) return null
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ]
}

/** `rgba(15, 23, 42, 0.3)` — alpha rounded to two decimals, no trailing zeros. */
export function rgbaString(color: string, opacity: number): string {
  const [r, g, b] = hexToRgb(color) ?? [0, 0, 0]
  const alpha = Math.round(clamp(opacity, 0, 1) * 100) / 100
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function px(value: number): string {
  const rounded = Math.round(value)
  return rounded === 0 ? "0" : `${rounded}px`
}

/** One layer → `inset 0 18px 36px -12px rgba(15, 23, 42, 0.3)`. */
export function layerToCss(layer: ShadowLayer): string {
  const x = clamp(layer.offsetX, SHADOW_LIMITS.offsetX.min, SHADOW_LIMITS.offsetX.max)
  const y = clamp(layer.offsetY, SHADOW_LIMITS.offsetY.min, SHADOW_LIMITS.offsetY.max)
  const blur = clamp(layer.blur, SHADOW_LIMITS.blur.min, SHADOW_LIMITS.blur.max)
  const spread = clamp(layer.spread, SHADOW_LIMITS.spread.min, SHADOW_LIMITS.spread.max)

  return [
    layer.inset ? "inset" : null,
    px(x),
    px(y),
    px(blur),
    px(spread),
    rgbaString(layer.color, layer.opacity),
  ]
    .filter((part) => part !== null)
    .join(" ")
}

/** Value for the live `box-shadow` style — comma separated, or `none`. */
export function shadowValue(layers: ShadowLayer[]): string {
  if (layers.length === 0) return "none"
  return layers.map(layerToCss).join(", ")
}

/**
 * Copyable declarations for the preview element:
 *
 * ```
 * background-color: #ffffff;
 * box-shadow:
 *   0 18px 36px -12px rgba(15, 23, 42, 0.3),
 *   0 2px 6px 0 rgba(15, 23, 42, 0.16);
 * ```
 */
export function declarationsCss(config: BoxShadowConfig): string {
  const background = normalizeHex(config.background) ?? DEFAULT_BACKGROUND
  const lines = [`background-color: ${background};`]

  if (config.layers.length === 0) {
    lines.push("box-shadow: none;")
  } else if (config.layers.length === 1) {
    lines.push(`box-shadow: ${layerToCss(config.layers[0])};`)
  } else {
    lines.push("box-shadow:")
    config.layers.forEach((layer, index) => {
      const suffix = index === config.layers.length - 1 ? ";" : ","
      lines.push(`  ${layerToCss(layer)}${suffix}`)
    })
  }

  return lines.join("\n")
}
