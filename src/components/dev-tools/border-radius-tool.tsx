"use client"

import * as React from "react"
import { Link2, Link2Off, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  CodeOutput,
  CopyButton,
  RangeField,
  ToolHeader,
  ToolPanel,
} from "@/components/dev-tools/tool-ui"
import {
  DEFAULT_BORDER_RADIUS,
  RADIUS_LIMIT,
  borderRadiusCss,
  borderRadiusValue,
  type BorderRadiusConfig,
} from "@/utils/border-radius"

const PRESETS: { label: string; value: BorderRadiusConfig }[] = [
  { label: "Circle", value: { topLeft: 112, topRight: 112, bottomRight: 112, bottomLeft: 112 } },
  { label: "Soft", value: { topLeft: 28, topRight: 28, bottomRight: 28, bottomLeft: 28 } },
  { label: "Card", value: { topLeft: 16, topRight: 16, bottomRight: 16, bottomLeft: 16 } },
  { label: "Leaf", value: { topLeft: 80, topRight: 8, bottomRight: 80, bottomLeft: 8 } },
  { label: "Blob", value: { topLeft: 120, topRight: 40, bottomRight: 100, bottomLeft: 60 } },
]

const CORNERS: { key: keyof BorderRadiusConfig; label: string }[] = [
  { key: "topLeft", label: "Top left" },
  { key: "topRight", label: "Top right" },
  { key: "bottomRight", label: "Bottom right" },
  { key: "bottomLeft", label: "Bottom left" },
]

export function BorderRadiusTool() {
  const [config, setConfig] = React.useState<BorderRadiusConfig>(
    DEFAULT_BORDER_RADIUS
  )
  const [linked, setLinked] = React.useState(false)
  const css = borderRadiusCss(config)

  const update = (key: keyof BorderRadiusConfig, value: number) => {
    setConfig((current) =>
      linked
        ? {
            topLeft: value,
            topRight: value,
            bottomRight: value,
            bottomLeft: value,
          }
        : { ...current, [key]: value }
    )
  }

  const toggleLinked = () => {
    setLinked((current) => {
      if (!current) {
        setConfig({
          topLeft: config.topLeft,
          topRight: config.topLeft,
          bottomRight: config.topLeft,
          bottomLeft: config.topLeft,
        })
      }
      return !current
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="border-radius"
        actions={
          <>
            <Button
              variant="outline"
              size="xs"
              onClick={toggleLinked}
              className="gap-1.5"
            >
              {linked ? <Link2 /> : <Link2Off />}
              {linked ? "Linked" : "Link corners"}
            </Button>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => {
                setConfig(DEFAULT_BORDER_RADIUS)
                setLinked(false)
              }}
            >
              <RotateCcw />
              Reset
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-3 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <ToolPanel title="Corners">
          <div className="space-y-3.5 p-3">
            {CORNERS.map((corner) => (
              <RangeField
                key={corner.key}
                label={corner.label}
                value={config[corner.key]}
                min={0}
                max={RADIUS_LIMIT}
                suffix="px"
                onChange={(value) => update(corner.key, value)}
              />
            ))}
            <div className="space-y-1.5 border-t pt-3">
              <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                Presets
              </span>
              <div className="flex flex-wrap gap-1">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setConfig(preset.value)
                      setLinked(false)
                    }}
                    className="cursor-pointer rounded-md border border-border bg-muted/40 px-2 py-1 text-[11px] text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </ToolPanel>

        <div className="flex min-w-0 flex-col gap-3">
          <ToolPanel
            title="Preview"
            actions={
              <CopyButton value={css} label="Copy CSS" copyKey="radius-css" />
            }
          >
            <div className="grid min-h-[340px] place-items-center p-6">
              <div
                className="grid size-56 place-items-center border border-primary/30 bg-gradient-to-br from-primary/20 to-primary/5 text-center"
                style={{ borderRadius: borderRadiusValue(config) }}
              >
                <span className="font-mono text-[10px] text-muted-foreground">
                  224 × 224
                </span>
              </div>
            </div>
          </ToolPanel>

          <ToolPanel title="CSS Output">
            <div className="p-3">
              <CodeOutput value={css} maxHeight="max-h-40" />
            </div>
          </ToolPanel>
        </div>
      </div>
    </div>
  )
}
