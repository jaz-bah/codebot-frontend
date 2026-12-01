/**
 * CSS gradient model for /dev-tools/gradient.
 *
 * The editor keeps a structured gradient (type, geometry and ordered colour
 * stops) and derives the CSS on every render. That single source of truth is
 * what the live preview, the copyable declaration and the PNG export all use,
 * so they cannot drift apart.
 */

export type GradientType = "linear" | "radial" | "conic"

export type RadialShape = "circle" | "ellipse"

export type RadialSize =
  | "closest-side"
  | "farthest-side"
  | "closest-corner"
  | "farthest-corner"

export interface GradientStop {
  id: string
  /** #rgb or #rrggbb, stored normalised as #rrggbb lowercase. */
  color: string
  /** 0–100, in percent. */
  position: number
}

export interface GradientConfig {
  type: GradientType
  /** Degrees, used by linear and conic gradients. */
  angle: number
  shape: RadialShape
  size: RadialSize
  /** Radial/conic centre, 0–100 percent. */
  centerX: number
  centerY: number
  /** Painting order for the comma-separated CSS stop list. */
  stops: GradientStop[]
}

export const GRADIENT_LIMITS = {
  stops: { min: 2, max: 10 },
  angle: { min: 0, max: 360 },
  position: { min: 0, max: 100 },
} as const

export const GRADIENT_TYPES: readonly {
  value: GradientType
  label: string
  hint: string
}[] = [
  {
    value: "linear",
    label: "Linear",
    hint: "A straight gradient along one angle.",
  },
  {
    value: "radial",
    label: "Radial",
    hint: "Colours radiate out from a focal point.",
  },
  {
    value: "conic",
    label: "Conic",
    hint: "Colours sweep around a centre point.",
  },
] as const

export const RADIAL_SHAPES: readonly {
  value: RadialShape
  label: string
}[] = [
  { value: "circle", label: "Circle" },
  { value: "ellipse", label: "Ellipse" },
] as const

export const RADIAL_SIZES: readonly {
  value: RadialSize
  label: string
}[] = [
  { value: "closest-side", label: "Closest side" },
  { value: "farthest-side", label: "Farthest side" },
  { value: "closest-corner", label: "Closest corner" },
  { value: "farthest-corner", label: "Farthest corner" },
] as const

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

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function clampPosition(value: number): number {
  return clamp(Math.round(value), 0, 100)
}

function clampAngle(value: number): number {
  return clamp(Math.round(value), 0, 360)
}

/** CSS-ready `#rrggbb 45%`. */
export function stopCss(stop: GradientStop): string {
  const color = normalizeHex(stop.color) ?? "#000000"
  return `${color} ${clampPosition(stop.position)}%`
}

/** Stops are kept in position order so the CSS list always paints sanely. */
export function sortStops(stops: GradientStop[]): GradientStop[] {
  return stops.slice().sort((a, b) => a.position - b.position)
}

/** The gradient function, e.g. `linear-gradient(135deg, #... 0%, #... 100%)`. */
export function gradientValue(config: GradientConfig): string {
  const stops = sortStops(config.stops).map(stopCss).join(", ")

  if (config.type === "radial") {
    const shape = config.shape
    const size = config.size
    const x = clampPosition(config.centerX)
    const y = clampPosition(config.centerY)
    return `radial-gradient(${shape} ${size} at ${x}% ${y}%, ${stops})`
  }

  if (config.type === "conic") {
    const angle = clampAngle(config.angle)
    const x = clampPosition(config.centerX)
    const y = clampPosition(config.centerY)
    return `conic-gradient(from ${angle}deg at ${x}% ${y}%, ${stops})`
  }

  return `linear-gradient(${clampAngle(config.angle)}deg, ${stops})`
}

/** Copyable declaration for the live preview element. */
export function gradientCss(config: GradientConfig): string {
  return `background: ${gradientValue(config)};`
}

/** A safe first colour for CSS `background-color`. */
export function firstColor(config: GradientConfig): string {
  return normalizeHex(config.stops[0]?.color ?? "") ?? "#000000"
}

function hexToRgb(input: string): [number, number, number] {
  const hex = normalizeHex(input) ?? "#000000"
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ]
}

function rgbToHex(r: number, g: number, b: number): string {
  const channel = (value: number) =>
    clamp(Math.round(value), 0, 255).toString(16).padStart(2, "0")
  return `#${channel(r)}${channel(g)}${channel(b)}`
}

/** Linear RGB interpolation between two hex colours. */
export function mixHex(from: string, to: string, amount: number): string {
  const t = clamp(amount, 0, 1)
  const [r1, g1, b1] = hexToRgb(from)
  const [r2, g2, b2] = hexToRgb(to)
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t)
}

function hslToHex(hue: number, saturation: number, lightness: number): string {
  const h = ((hue % 360) + 360) % 360
  const s = clamp(saturation, 0, 100) / 100
  const l = clamp(lightness, 0, 100) / 100

  const chroma = (1 - Math.abs(2 * l - 1)) * s
  const section = h / 60
  const x = chroma * (1 - Math.abs((section % 2) - 1))
  const m = l - chroma / 2

  let r = 0
  let g = 0
  let b = 0
  if (section < 1) {
    r = chroma
    g = x
  } else if (section < 2) {
    r = x
    g = chroma
  } else if (section < 3) {
    g = chroma
    b = x
  } else if (section < 4) {
    g = x
    b = chroma
  } else if (section < 5) {
    r = x
    b = chroma
  } else {
    r = chroma
    b = x
  }

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255)
}

/** Event-handler helper; falls back when `crypto.randomUUID` is unavailable. */
export function createId(prefix = "stop"): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 9)}`
}

export const DEFAULT_GRADIENT: GradientConfig = {
  type: "linear",
  angle: 125,
  shape: "ellipse",
  size: "farthest-corner",
  centerX: 50,
  centerY: 50,
  stops: [
    { id: "aurora-1", color: "#0f172a", position: 0 },
    { id: "aurora-2", color: "#4338ca", position: 38 },
    { id: "aurora-3", color: "#06b6d4", position: 72 },
    { id: "aurora-4", color: "#a7f3d0", position: 100 },
  ],
}

/** Copy used to seed the editor. Stops are fresh objects, not shared. */
export function cloneGradient(config: GradientConfig): GradientConfig {
  return {
    ...config,
    stops: config.stops.map((stop) => ({ ...stop })),
  }
}

interface PresetStop {
  color: string
  position: number
}

interface GradientPresetInput {
  name: string
  config: Omit<GradientConfig, "stops"> & { stops: PresetStop[] }
}

function preset({
  name,
  config,
}: GradientPresetInput): { name: string; config: GradientConfig } {
  return {
    name,
    config: {
      ...config,
      stops: config.stops.map((stop, index) => ({
        id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${index + 1}`,
        ...stop,
      })),
    },
  }
}

export const GRADIENT_PRESETS = [
  preset({
    name: "Aurora",
    config: {
      type: "linear",
      angle: 125,
      shape: "ellipse",
      size: "farthest-corner",
      centerX: 50,
      centerY: 50,
      stops: [
        { color: "#0f172a", position: 0 },
        { color: "#4338ca", position: 38 },
        { color: "#06b6d4", position: 72 },
        { color: "#a7f3d0", position: 100 },
      ],
    },
  }),
  preset({
    name: "Sunset",
    config: {
      type: "linear",
      angle: 135,
      shape: "ellipse",
      size: "farthest-corner",
      centerX: 50,
      centerY: 50,
      stops: [
        { color: "#1e1b4b", position: 0 },
        { color: "#db2777", position: 42 },
        { color: "#f97316", position: 74 },
        { color: "#fde68a", position: 100 },
      ],
    },
  }),
  preset({
    name: "Ocean",
    config: {
      type: "linear",
      angle: 160,
      shape: "ellipse",
      size: "farthest-corner",
      centerX: 50,
      centerY: 50,
      stops: [
        { color: "#082f49", position: 0 },
        { color: "#0ea5e9", position: 50 },
        { color: "#67e8f9", position: 100 },
      ],
    },
  }),
  preset({
    name: "Candy",
    config: {
      type: "linear",
      angle: 115,
      shape: "ellipse",
      size: "farthest-corner",
      centerX: 50,
      centerY: 50,
      stops: [
        { color: "#fdf2f8", position: 0 },
        { color: "#f9a8d4", position: 33 },
        { color: "#c084fc", position: 68 },
        { color: "#818cf8", position: 100 },
      ],
    },
  }),
  preset({
    name: "Citrus",
    config: {
      type: "linear",
      angle: 90,
      shape: "ellipse",
      size: "farthest-corner",
      centerX: 50,
      centerY: 50,
      stops: [
        { color: "#fef08a", position: 0 },
        { color: "#fb923c", position: 55 },
        { color: "#dc2626", position: 100 },
      ],
    },
  }),
  preset({
    name: "Spotlight",
    config: {
      type: "radial",
      angle: 0,
      shape: "ellipse",
      size: "farthest-corner",
      centerX: 50,
      centerY: 38,
      stops: [
        { color: "#fef9c3", position: 0 },
        { color: "#f59e0b", position: 45 },
        { color: "#7c2d12", position: 100 },
      ],
    },
  }),
  preset({
    name: "Eclipse",
    config: {
      type: "radial",
      angle: 0,
      shape: "circle",
      size: "closest-side",
      centerX: 74,
      centerY: 28,
      stops: [
        { color: "#f8fafc", position: 0 },
        { color: "#a5b4fc", position: 42 },
        { color: "#1e1b4b", position: 100 },
      ],
    },
  }),
  preset({
    name: "Chroma",
    config: {
      type: "conic",
      angle: 0,
      shape: "ellipse",
      size: "farthest-corner",
      centerX: 50,
      centerY: 50,
      stops: [
        { color: "#f43f5e", position: 0 },
        { color: "#f59e0b", position: 16 },
        { color: "#84cc16", position: 33 },
        { color: "#06b6d4", position: 50 },
        { color: "#6366f1", position: 66 },
        { color: "#d946ef", position: 83 },
        { color: "#f43f5e", position: 100 },
      ],
    },
  }),
] as const

/**
 * Adds a stop in the middle of the widest gap, using a colour mixed from its
 * new neighbours so the first frame already looks deliberate.
 */
export function addGradientStop(config: GradientConfig): GradientConfig {
  if (config.stops.length >= GRADIENT_LIMITS.stops.max) return config

  const ordered = config.stops
    .slice()
    .sort((a, b) => a.position - b.position)

  let gapStart = ordered[0]
  let gapEnd = ordered[ordered.length - 1]
  let gap = 0

  for (let index = 0; index < ordered.length - 1; index += 1) {
    const distance = ordered[index + 1].position - ordered[index].position
    if (distance > gap) {
      gap = distance
      gapStart = ordered[index]
      gapEnd = ordered[index + 1]
    }
  }

  const position = clampPosition((gapStart.position + gapEnd.position) / 2)
  const color = mixHex(gapStart.color, gapEnd.color, 0.5)

  return {
    ...config,
    stops: sortStops([
      ...config.stops,
      {
        id: createId(),
        color,
        position,
      },
    ]),
  }
}

/**
 * Swaps two adjacent stops (colour and position). The list remains sorted by
 * position after the swap, so the CSS stop order stays valid.
 */
export function moveGradientStop(
  stops: GradientStop[],
  index: number,
  direction: -1 | 1
): GradientStop[] {
  const target = index + direction
  if (target < 0 || target >= stops.length) return stops
  const next = stops.slice()
  const current = next[index]
  const other = next[target]
  next[target] = { ...current, position: other.position }
  next[index] = { ...other, position: current.position }
  return next
}

/** A stop can only move between its neighbours, so the list stays ordered. */
export function stopPositionBounds(
  stops: GradientStop[],
  index: number
): { min: number; max: number } {
  return {
    min: index > 0 ? stops[index - 1].position : GRADIENT_LIMITS.position.min,
    max:
      index < stops.length - 1
        ? stops[index + 1].position
        : GRADIENT_LIMITS.position.max,
  }
}

/**
 * Random but composed: a hue family plus lightness variation, never a muddy
 * set of fully random RGB values.
 */
export function randomGradient(): GradientConfig {
  const typePool: GradientType[] = ["linear", "linear", "radial", "conic"]
  const type = typePool[Math.floor(Math.random() * typePool.length)]
  const baseHue = Math.floor(Math.random() * 360)
  const spread = [30, 60, 120, 180][Math.floor(Math.random() * 4)]
  const count = 2 + Math.floor(Math.random() * 3)

  const stops: GradientStop[] = Array.from({ length: count }, (_, index) => {
    const ratio = count === 1 ? 0 : index / (count - 1)
    const direction = Math.random() > 0.5 ? 1 : -1
    const hue =
      baseHue +
      direction * spread * ratio +
      (index === 0 ? 0 : (Math.random() - 0.5) * 18)
    const saturation = 58 + Math.random() * 30
    const lightness =
      index === 0
        ? 16 + Math.random() * 14
        : index === count - 1
          ? 70 + Math.random() * 20
          : 42 + Math.random() * 18

    return {
      id: createId(),
      color: hslToHex(hue, saturation, lightness),
      position: Math.round(ratio * 100),
    }
  })

  return {
    type,
    angle: Math.floor(Math.random() * 360),
    shape: Math.random() > 0.5 ? "circle" : "ellipse",
    size: RADIAL_SIZES[Math.floor(Math.random() * RADIAL_SIZES.length)].value,
    centerX: 25 + Math.floor(Math.random() * 51),
    centerY: 25 + Math.floor(Math.random() * 51),
    stops,
  }
}
