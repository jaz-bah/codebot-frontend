"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  CodeOutput,
  CopyButton,
  RangeField,
  ToolHeader,
  ToolPanel,
} from "@/components/dev-tools/tool-ui"
import {
  DEFAULT_TRANSFORM,
  TRANSFORM_LIMITS,
  TRANSFORM_ORIGINS,
  transformCss,
  transformOrigin,
  transformValue,
  type CssTransformConfig,
} from "@/utils/css-transform"
import { cn } from "cn"

export function CssTransformTool() {
  const [config, setConfig] = React.useState<CssTransformConfig>(
    DEFAULT_TRANSFORM
  )
  const css = transformCss(config)

  const update = <K extends keyof CssTransformConfig>(
    key: K,
    value: CssTransformConfig[K]
  ) => setConfig((current) => ({ ...current, [key]: value }))

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="css-transform"
        actions={
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setConfig(DEFAULT_TRANSFORM)}
          >
            <RotateCcw />
            Reset
          </Button>
        }
      />

      <div className="grid items-start gap-3 xl:grid-cols-[24rem_minmax(0,1fr)]">
        <ToolPanel title="Transform">
          <div className="space-y-3.5 p-3">
            <div className="grid grid-cols-2 gap-3">
              <RangeField label="Translate X" value={config.translateX} min={TRANSFORM_LIMITS.translate.min} max={TRANSFORM_LIMITS.translate.max} suffix="px" onChange={(value) => update("translateX", value)} />
              <RangeField label="Translate Y" value={config.translateY} min={TRANSFORM_LIMITS.translate.min} max={TRANSFORM_LIMITS.translate.max} suffix="px" onChange={(value) => update("translateY", value)} />
              <RangeField label="Rotate" value={config.rotate} min={TRANSFORM_LIMITS.rotate.min} max={TRANSFORM_LIMITS.rotate.max} suffix="deg" onChange={(value) => update("rotate", value)} />
              <RangeField label="Scale" value={config.scale} min={TRANSFORM_LIMITS.scale.min} max={TRANSFORM_LIMITS.scale.max} step={0.05} suffix="×" onChange={(value) => update("scale", value)} />
              <RangeField label="Skew X" value={config.skewX} min={TRANSFORM_LIMITS.skew.min} max={TRANSFORM_LIMITS.skew.max} suffix="deg" onChange={(value) => update("skewX", value)} />
              <RangeField label="Skew Y" value={config.skewY} min={TRANSFORM_LIMITS.skew.min} max={TRANSFORM_LIMITS.skew.max} suffix="deg" onChange={(value) => update("skewY", value)} />
            </div>

            <div className="space-y-1.5 border-t pt-3">
              <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                transform-origin
              </span>
              <div className="grid grid-cols-3 gap-1">
                {TRANSFORM_ORIGINS.map((origin) => {
                  const active =
                    config.originX === origin.x && config.originY === origin.y
                  return (
                    <button
                      key={origin.label}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        update("originX", origin.x)
                        update("originY", origin.y)
                      }}
                      className={cn(
                        "cursor-pointer rounded-md border px-1.5 py-1 text-[10px] transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-muted/40 text-foreground/80 hover:bg-muted"
                      )}
                    >
                      {origin.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <RangeField label="Origin X" value={config.originX} min={TRANSFORM_LIMITS.origin.min} max={TRANSFORM_LIMITS.origin.max} suffix="%" onChange={(value) => update("originX", value)} />
              <RangeField label="Origin Y" value={config.originY} min={TRANSFORM_LIMITS.origin.min} max={TRANSFORM_LIMITS.origin.max} suffix="%" onChange={(value) => update("originY", value)} />
            </div>
          </div>
        </ToolPanel>

        <div className="flex min-w-0 flex-col gap-3">
          <ToolPanel
            title="Preview"
            actions={
              <CopyButton value={css} label="Copy CSS" copyKey="transform-css" />
            }
          >
            <div className="grid min-h-[380px] place-items-center overflow-hidden bg-muted/20 p-8">
              <div
                className="grid size-44 place-items-center rounded-xl border border-primary/30 bg-gradient-to-br from-primary/25 to-primary/5 text-center"
                style={{
                  transform: transformValue(config),
                  transformOrigin: transformOrigin(config),
                }}
              >
                <span className="font-mono text-[10px] text-muted-foreground">
                  transform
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
