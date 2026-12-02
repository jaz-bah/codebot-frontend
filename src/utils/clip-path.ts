/**
 * Clip-path model for /dev-tools/clip-path.
 *
 * Polygon presets are plain coordinate strings so the editor can expose them
 * as an editable value. Circle/ellipse/inset are structured because their
 * geometry is easier to drive with sliders.
 */

export type ClipShape = "polygon" | "circle" | "ellipse" | "inset"

export interface ClipPathConfig {
  shape: ClipShape
  polygon: string
  circleRadius: number
  circleX: number
  circleY: number
  ellipseRx: number
  ellipseRy: number
  ellipseX: number
  ellipseY: number
  insetTop: number
  insetRight: number
  insetBottom: number
  insetLeft: number
  insetRound: number
}

export const CLIP_SHAPES = [
  { value: "polygon", label: "Polygon" },
  { value: "circle", label: "Circle" },
  { value: "ellipse", label: "Ellipse" },
  { value: "inset", label: "Inset" },
] as const

export const POLYGON_PRESETS = [
  {
    name: "Triangle",
    value: "50% 0%, 100% 100%, 0% 100%",
  },
  {
    name: "Diamond",
    value: "50% 0%, 100% 50%, 50% 100%, 0% 50%",
  },
  {
    name: "Pentagon",
    value: "50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%",
  },
  {
    name: "Hexagon",
    value: "25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%",
  },
  {
    name: "Star",
    value:
      "50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%",
  },
  {
    name: "Arrow",
    value: "0% 20%, 60% 20%, 60% 0%, 100% 50%, 60% 100%, 60% 80%, 0% 80%",
  },
  {
    name: "Message",
    value:
      "0% 0%, 100% 0%, 100% 75%, 75% 75%, 75% 100%, 50% 75%, 0% 75%",
  },
] as const

export const DEFAULT_CLIP_PATH: ClipPathConfig = {
  shape: "polygon",
  polygon: POLYGON_PRESETS[3].value,
  circleRadius: 50,
  circleX: 50,
  circleY: 50,
  ellipseRx: 50,
  ellipseRy: 35,
  ellipseX: 50,
  ellipseY: 50,
  insetTop: 10,
  insetRight: 10,
  insetBottom: 10,
  insetLeft: 10,
  insetRound: 12,
}

export interface ClipPathResult {
  value: string
  error: string | null
}

/** Validates a polygon coordinate list (`x y, x y, ...`). */
export function normalizePolygon(input: string): ClipPathResult {
  const points = input
    .split(",")
    .map((point) => point.trim())
    .filter(Boolean)

  if (points.length < 3) {
    return { value: "", error: "A polygon needs at least three points." }
  }

  for (const point of points) {
    const parts = point.split(/\s+/)
    if (parts.length !== 2) {
      return {
        value: "",
        error: `“${point}” is not an “x y” pair.`,
      }
    }
  }

  return { value: `polygon(${points.join(", ")})`, error: null }
}

export function clipPathValue(config: ClipPathConfig): ClipPathResult {
  switch (config.shape) {
    case "circle":
      return {
        value: `circle(${config.circleRadius}% at ${config.circleX}% ${config.circleY}%)`,
        error: null,
      }
    case "ellipse":
      return {
        value: `ellipse(${config.ellipseRx}% ${config.ellipseRy}% at ${config.ellipseX}% ${config.ellipseY}%)`,
        error: null,
      }
    case "inset": {
      const round =
        config.insetRound > 0 ? ` round ${config.insetRound}px` : ""
      return {
        value: `inset(${config.insetTop}% ${config.insetRight}% ${config.insetBottom}% ${config.insetLeft}%${round})`,
        error: null,
      }
    }
    case "polygon":
    default:
      return normalizePolygon(config.polygon)
  }
}

export function clipPathCss(config: ClipPathConfig): string {
  const { value, error } = clipPathValue(config)
  if (error) return `.element {\n  /* ${error} */\n}`
  return `.element {\n  clip-path: ${value};\n}`
}
