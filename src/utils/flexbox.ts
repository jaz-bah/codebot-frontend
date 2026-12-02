/**
 * Flexbox model for /dev-tools/flexbox. The structured config drives both the
 * live preview style and the generated container rule.
 */

import type { CSSProperties } from "react"

export type FlexDirection = "row" | "row-reverse" | "column" | "column-reverse"
export type FlexJustify =
  | "flex-start"
  | "flex-end"
  | "center"
  | "space-between"
  | "space-around"
  | "space-evenly"
export type FlexAlign =
  | "stretch"
  | "flex-start"
  | "flex-end"
  | "center"
  | "baseline"
export type FlexWrap = "nowrap" | "wrap" | "wrap-reverse"

export interface FlexboxConfig {
  direction: FlexDirection
  justify: FlexJustify
  align: FlexAlign
  wrap: FlexWrap
  gap: number
  itemCount: number
}

export const DEFAULT_FLEXBOX: FlexboxConfig = {
  direction: "row",
  justify: "center",
  align: "center",
  wrap: "wrap",
  gap: 12,
  itemCount: 5,
}

export const FLEX_OPTIONS = {
  direction: [
    { value: "row", label: "Row" },
    { value: "row-reverse", label: "Row reverse" },
    { value: "column", label: "Column" },
    { value: "column-reverse", label: "Column reverse" },
  ],
  justify: [
    { value: "flex-start", label: "Start" },
    { value: "center", label: "Center" },
    { value: "flex-end", label: "End" },
    { value: "space-between", label: "Between" },
    { value: "space-around", label: "Around" },
    { value: "space-evenly", label: "Evenly" },
  ],
  align: [
    { value: "stretch", label: "Stretch" },
    { value: "flex-start", label: "Start" },
    { value: "center", label: "Center" },
    { value: "flex-end", label: "End" },
    { value: "baseline", label: "Baseline" },
  ],
  wrap: [
    { value: "nowrap", label: "No wrap" },
    { value: "wrap", label: "Wrap" },
    { value: "wrap-reverse", label: "Wrap reverse" },
  ],
} as const

export function flexboxStyle(config: FlexboxConfig): CSSProperties {
  return {
    display: "flex",
    flexDirection: config.direction,
    justifyContent: config.justify,
    alignItems: config.align,
    flexWrap: config.wrap,
    gap: `${config.gap}px`,
  }
}

export function flexboxCss(config: FlexboxConfig): string {
  return [
    ".flex-container {",
    "  display: flex;",
    `  flex-direction: ${config.direction};`,
    `  justify-content: ${config.justify};`,
    `  align-items: ${config.align};`,
    `  flex-wrap: ${config.wrap};`,
    `  gap: ${config.gap}px;`,
    "}",
  ].join("\n")
}
