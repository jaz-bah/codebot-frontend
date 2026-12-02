/**
 * CSS transform model for /dev-tools/css-transform.
 */

export interface CssTransformConfig {
  translateX: number
  translateY: number
  rotate: number
  scale: number
  skewX: number
  skewY: number
  originX: number
  originY: number
}

export const DEFAULT_TRANSFORM: CssTransformConfig = {
  translateX: 0,
  translateY: 0,
  rotate: 0,
  scale: 1,
  skewX: 0,
  skewY: 0,
  originX: 50,
  originY: 50,
}

export const TRANSFORM_LIMITS = {
  translate: { min: -200, max: 200 },
  rotate: { min: -360, max: 360 },
  scale: { min: 0.1, max: 3 },
  skew: { min: -60, max: 60 },
  origin: { min: 0, max: 100 },
} as const

export const TRANSFORM_ORIGINS = [
  { label: "Top left", x: 0, y: 0 },
  { label: "Top", x: 50, y: 0 },
  { label: "Top right", x: 100, y: 0 },
  { label: "Left", x: 0, y: 50 },
  { label: "Center", x: 50, y: 50 },
  { label: "Right", x: 100, y: 50 },
  { label: "Bottom left", x: 0, y: 100 },
  { label: "Bottom", x: 50, y: 100 },
  { label: "Bottom right", x: 100, y: 100 },
] as const

export function transformValue(config: CssTransformConfig): string {
  const parts: string[] = []
  if (config.translateX !== 0 || config.translateY !== 0) {
    parts.push(`translate(${config.translateX}px, ${config.translateY}px)`)
  }
  if (config.rotate !== 0) parts.push(`rotate(${config.rotate}deg)`)
  if (config.scale !== 1) parts.push(`scale(${config.scale})`)
  if (config.skewX !== 0 || config.skewY !== 0) {
    parts.push(`skew(${config.skewX}deg, ${config.skewY}deg)`)
  }
  return parts.length > 0 ? parts.join(" ") : "none"
}

export function transformOrigin(config: CssTransformConfig): string {
  return `${config.originX}% ${config.originY}%`
}

export function transformCss(config: CssTransformConfig): string {
  return [
    ".element {",
    `  transform: ${transformValue(config)};`,
    `  transform-origin: ${transformOrigin(config)};`,
    "}",
  ].join("\n")
}
