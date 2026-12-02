"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  CodeOutput,
  CopyButton,
  RangeField,
  Segmented,
  ToolHeader,
  ToolPanel,
} from "@/components/dev-tools/tool-ui"
import {
  DEFAULT_CSS_GRID,
  GRID_ALIGNMENT_OPTIONS,
  GRID_LIMITS,
  cssGridCss,
  gridStyle,
  type CssGridConfig,
  type GridAlignment,
} from "@/utils/css-grid"

export function CssGridTool() {
  const [config, setConfig] = React.useState<CssGridConfig>(DEFAULT_CSS_GRID)
  const css = cssGridCss(config)

  const update = <K extends keyof CssGridConfig>(
    key: K,
    value: CssGridConfig[K]
  ) => setConfig((current) => ({ ...current, [key]: value }))

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="css-grid"
        actions={
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setConfig(DEFAULT_CSS_GRID)}
          >
            <RotateCcw />
            Reset
          </Button>
        }
      />

      <div className="grid items-start gap-3 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <ToolPanel title="Controls">
          <div className="space-y-3.5 p-3">
            <RangeField
              label="Columns"
              value={config.columns}
              min={GRID_LIMITS.columns.min}
              max={GRID_LIMITS.columns.max}
              onChange={(value) => update("columns", value)}
            />
            <RangeField
              label="Rows"
              value={config.rows}
              min={GRID_LIMITS.rows.min}
              max={GRID_LIMITS.rows.max}
              onChange={(value) => update("rows", value)}
            />
            <RangeField
              label="Column gap"
              value={config.columnGap}
              min={GRID_LIMITS.gap.min}
              max={GRID_LIMITS.gap.max}
              suffix="px"
              onChange={(value) => update("columnGap", value)}
            />
            <RangeField
              label="Row gap"
              value={config.rowGap}
              min={GRID_LIMITS.gap.min}
              max={GRID_LIMITS.gap.max}
              suffix="px"
              onChange={(value) => update("rowGap", value)}
            />
            <div className="space-y-1.5">
              <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                justify-items
              </span>
              <Segmented
                label="Justify items"
                value={config.justifyItems}
                onChange={(value: GridAlignment) => update("justifyItems", value)}
                options={GRID_ALIGNMENT_OPTIONS}
              />
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                align-items
              </span>
              <Segmented
                label="Align items"
                value={config.alignItems}
                onChange={(value: GridAlignment) => update("alignItems", value)}
                options={GRID_ALIGNMENT_OPTIONS}
              />
            </div>
          </div>
        </ToolPanel>

        <div className="flex min-w-0 flex-col gap-3">
          <ToolPanel
            title="Preview"
            meta={`${config.columns} × ${config.rows}`}
            actions={<CopyButton value={css} label="Copy CSS" copyKey="grid-css" />}
          >
            <div className="p-3">
              <div
                className="rounded-lg border border-dashed border-border bg-muted/20 p-3"
                style={gridStyle(config)}
              >
                {Array.from(
                  { length: config.columns * config.rows },
                  (_, index) => (
                    <div
                      key={index}
                      className="grid min-h-10 place-items-center rounded-md border border-primary/30 bg-primary/10 px-2 font-mono text-[11px] text-primary"
                    >
                      {index + 1}
                    </div>
                  )
                )}
              </div>
            </div>
          </ToolPanel>

          <ToolPanel title="CSS Output">
            <div className="p-3">
              <CodeOutput value={css} maxHeight="max-h-56" />
            </div>
          </ToolPanel>
        </div>
      </div>
    </div>
  )
}
