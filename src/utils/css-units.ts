/**
 * CSS unit conversion for /dev-tools/css-units. Everything is converted
 * through CSS pixels; relative units use the supplied context values.
 */

export type CssUnit =
  | "px"
  | "rem"
  | "em"
  | "pt"
  | "pc"
  | "in"
  | "cm"
  | "mm"
  | "%"
  | "vw"
  | "vh"

export const CSS_UNITS: readonly { value: CssUnit; label: string }[] = [
  { value: "px", label: "px — pixels" },
  { value: "rem", label: "rem — root em" },
  { value: "em", label: "em — element em" },
  { value: "pt", label: "pt — points" },
  { value: "pc", label: "pc — picas" },
  { value: "in", label: "in — inches" },
  { value: "cm", label: "cm — centimetres" },
  { value: "mm", label: "mm — millimetres" },
  { value: "%", label: "% — parent" },
  { value: "vw", label: "vw — viewport width" },
  { value: "vh", label: "vh — viewport height" },
] as const

export interface UnitContext {
  rootFontSize: number
  parentSize: number
  viewportWidth: number
  viewportHeight: number
}

export const DEFAULT_UNIT_CONTEXT: UnitContext = {
  rootFontSize: 16,
  parentSize: 800,
  viewportWidth: 1440,
  viewportHeight: 900,
}

const PX_PER_UNIT: Partial<Record<CssUnit, number>> = {
  px: 1,
  pt: 96 / 72,
  pc: 16,
  in: 96,
  cm: 96 / 2.54,
  mm: 96 / 25.4,
}

export function unitToPx(
  value: number,
  unit: CssUnit,
  context: UnitContext
): number {
  if (unit === "rem" || unit === "em") return value * context.rootFontSize
  if (unit === "%") return (value / 100) * context.parentSize
  if (unit === "vw") return (value / 100) * context.viewportWidth
  if (unit === "vh") return (value / 100) * context.viewportHeight
  return value * (PX_PER_UNIT[unit] ?? 1)
}

export function pxToUnit(
  pixels: number,
  unit: CssUnit,
  context: UnitContext
): number {
  if (unit === "rem" || unit === "em") return pixels / context.rootFontSize
  if (unit === "%") return (pixels / context.parentSize) * 100
  if (unit === "vw") return (pixels / context.viewportWidth) * 100
  if (unit === "vh") return (pixels / context.viewportHeight) * 100
  return pixels / (PX_PER_UNIT[unit] ?? 1)
}

export function convertUnit(
  value: number,
  from: CssUnit,
  context: UnitContext
): Record<CssUnit, number> {
  const pixels = unitToPx(value, from, context)
  const result = {} as Record<CssUnit, number>
  for (const { value: unit } of CSS_UNITS) {
    result[unit] = pxToUnit(pixels, unit, context)
  }
  return result
}

/** Compact number formatting: up to four decimals, no trailing zeros. */
export function formatUnitValue(value: number): string {
  if (!Number.isFinite(value)) return "—"
  if (value === 0) return "0"
  const rounded = Number(value.toFixed(4))
  return String(rounded)
}

export function formatUnit(value: number, unit: CssUnit): string {
  return `${formatUnitValue(value)}${unit}`
}
