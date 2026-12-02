/**
 * CSS Grid model for /dev-tools/css-grid.
 */

import type { CSSProperties } from "react"

export type GridAlignment = "stretch" | "start" | "center" | "end"

export interface CssGridConfig {
  columns: number
  rows: number
  columnGap: number
  rowGap: number
  justifyItems: GridAlignment
  alignItems: GridAlignment
}

export const DEFAULT_CSS_GRID: CssGridConfig = {
  columns: 3,
  rows: 2,
  columnGap: 12,
  rowGap: 12,
  justifyItems: "stretch",
  alignItems: "stretch",
}

export const GRID_LIMITS = {
  columns: { min: 1, max: 8 },
  rows: { min: 1, max: 6 },
  gap: { min: 0, max: 48 },
} as const

export const GRID_ALIGNMENT_OPTIONS = [
  { value: "stretch", label: "Stretch" },
  { value: "start", label: "Start" },
  { value: "center", label: "Center" },
  { value: "end", label: "End" },
] as const

export function gridStyle(config: CssGridConfig): CSSProperties {
  return {
    display: "grid",
    gridTemplateColumns: `repeat(${config.columns}, minmax(0, 1fr))`,
    gridTemplateRows: `repeat(${config.rows}, 56px)`,
    columnGap: `${config.columnGap}px`,
    rowGap: `${config.rowGap}px`,
    justifyItems: config.justifyItems,
    alignItems: config.alignItems,
  }
}

export function cssGridCss(config: CssGridConfig): string {
  return [
    ".grid-container {",
    "  display: grid;",
    `  grid-template-columns: repeat(${config.columns}, minmax(0, 1fr));`,
    `  grid-template-rows: repeat(${config.rows}, 56px);`,
    `  column-gap: ${config.columnGap}px;`,
    `  row-gap: ${config.rowGap}px;`,
    `  justify-items: ${config.justifyItems};`,
    `  align-items: ${config.alignItems};`,
    "}",
  ].join("\n")
}
