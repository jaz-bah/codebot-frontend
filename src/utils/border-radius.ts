/**
 * Border-radius model for /dev-tools/border-radius.
 */

export interface BorderRadiusConfig {
  topLeft: number
  topRight: number
  bottomRight: number
  bottomLeft: number
}

export const DEFAULT_BORDER_RADIUS: BorderRadiusConfig = {
  topLeft: 24,
  topRight: 48,
  bottomRight: 24,
  bottomLeft: 48,
}

export const RADIUS_LIMIT = 200

export function borderRadiusValue(config: BorderRadiusConfig): string {
  const { topLeft, topRight, bottomRight, bottomLeft } = config
  return `${topLeft}px ${topRight}px ${bottomRight}px ${bottomLeft}px`
}

export function borderRadiusCss(config: BorderRadiusConfig): string {
  return `.element {\n  border-radius: ${borderRadiusValue(config)};\n}`
}
