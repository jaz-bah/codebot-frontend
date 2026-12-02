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
  DEFAULT_FLEXBOX,
  FLEX_OPTIONS,
  flexboxCss,
  flexboxStyle,
  type FlexAlign,
  type FlexboxConfig,
  type FlexDirection,
  type FlexJustify,
  type FlexWrap,
} from "@/utils/flexbox"

export function FlexboxTool() {
  const [config, setConfig] = React.useState<FlexboxConfig>(DEFAULT_FLEXBOX)
  const css = flexboxCss(config)

  const update = <K extends keyof FlexboxConfig>(
    key: K,
    value: FlexboxConfig[K]
  ) => setConfig((current) => ({ ...current, [key]: value }))

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="flexbox"
        actions={
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setConfig(DEFAULT_FLEXBOX)}
          >
            <RotateCcw />
            Reset
          </Button>
        }
      />

      <div className="grid items-start gap-3 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <ToolPanel title="Controls">
          <div className="space-y-3.5 p-3">
            <div className="space-y-1.5">
              <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                flex-direction
              </span>
              <Segmented
                label="Flex direction"
                value={config.direction}
                onChange={(value: FlexDirection) => update("direction", value)}
                options={FLEX_OPTIONS.direction}
              />
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                justify-content
              </span>
              <Segmented
                label="Justify content"
                value={config.justify}
                onChange={(value: FlexJustify) => update("justify", value)}
                options={FLEX_OPTIONS.justify}
              />
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                align-items
              </span>
              <Segmented
                label="Align items"
                value={config.align}
                onChange={(value: FlexAlign) => update("align", value)}
                options={FLEX_OPTIONS.align}
              />
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                flex-wrap
              </span>
              <Segmented
                label="Flex wrap"
                value={config.wrap}
                onChange={(value: FlexWrap) => update("wrap", value)}
                options={FLEX_OPTIONS.wrap}
              />
            </div>
            <RangeField
              label="Gap"
              value={config.gap}
              min={0}
              max={64}
              suffix="px"
              onChange={(value) => update("gap", value)}
            />
            <RangeField
              label="Items"
              value={config.itemCount}
              min={1}
              max={12}
              onChange={(value) => update("itemCount", value)}
            />
          </div>
        </ToolPanel>

        <div className="flex min-w-0 flex-col gap-3">
          <ToolPanel
            title="Preview"
            meta={`${config.itemCount} items`}
            actions={<CopyButton value={css} label="Copy CSS" copyKey="flex-css" />}
          >
            <div className="p-3">
              <div
                className="min-h-[320px] rounded-lg border border-dashed border-border bg-muted/20 p-3"
                style={flexboxStyle(config)}
              >
                {Array.from({ length: config.itemCount }, (_, index) => (
                  <div
                    key={index}
                    className="grid min-h-14 min-w-14 place-items-center rounded-md border border-primary/30 bg-primary/10 px-3 font-mono text-[11px] text-primary"
                  >
                    {index + 1}
                  </div>
                ))}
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
