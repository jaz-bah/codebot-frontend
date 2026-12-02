"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  CodeOutput,
  CopyButton,
  ErrorText,
  RangeField,
  Segmented,
  ToolHeader,
  ToolPanel,
  codeAreaClass,
} from "@/components/dev-tools/tool-ui"
import {
  CLIP_SHAPES,
  DEFAULT_CLIP_PATH,
  POLYGON_PRESETS,
  clipPathCss,
  clipPathValue,
  type ClipPathConfig,
  type ClipShape,
} from "@/utils/clip-path"

export function ClipPathTool() {
  const [config, setConfig] = React.useState<ClipPathConfig>(DEFAULT_CLIP_PATH)
  const result = clipPathValue(config)
  const css = clipPathCss(config)

  const update = <K extends keyof ClipPathConfig>(
    key: K,
    value: ClipPathConfig[K]
  ) => setConfig((current) => ({ ...current, [key]: value }))

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="clip-path"
        actions={
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setConfig(DEFAULT_CLIP_PATH)}
          >
            <RotateCcw />
            Reset
          </Button>
        }
      />

      <div className="grid items-start gap-3 xl:grid-cols-[24rem_minmax(0,1fr)]">
        <ToolPanel title="Shape">
          <div className="space-y-3.5 p-3">
            <Segmented
              label="Clip shape"
              value={config.shape}
              onChange={(value: ClipShape) => update("shape", value)}
              options={CLIP_SHAPES}
            />

            {config.shape === "polygon" && (
              <>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    Presets
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {POLYGON_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => update("polygon", preset.value)}
                        className={
                          config.polygon === preset.value
                            ? "cursor-pointer rounded-md border border-primary bg-primary px-2 py-1 text-[11px] text-primary-foreground"
                            : "cursor-pointer rounded-md border border-border bg-muted/40 px-2 py-1 text-[11px] text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
                        }
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    Points
                  </span>
                  <Textarea
                    value={config.polygon}
                    spellCheck={false}
                    aria-label="Polygon coordinates"
                    onChange={(event) => update("polygon", event.target.value)}
                    className={`${codeAreaClass} min-h-24 rounded-lg border border-input px-2.5 py-2 text-[11px]`}
                  />
                  <p className="text-[10px] text-muted-foreground">
                    Comma-separated “x y” pairs, e.g. <code>50% 0%, 100% 100%</code>.
                  </p>
                </div>
              </>
            )}

            {config.shape === "circle" && (
              <>
                <RangeField label="Radius" value={config.circleRadius} min={0} max={100} suffix="%" onChange={(value) => update("circleRadius", value)} />
                <RangeField label="Center X" value={config.circleX} min={0} max={100} suffix="%" onChange={(value) => update("circleX", value)} />
                <RangeField label="Center Y" value={config.circleY} min={0} max={100} suffix="%" onChange={(value) => update("circleY", value)} />
              </>
            )}

            {config.shape === "ellipse" && (
              <>
                <RangeField label="Radius X" value={config.ellipseRx} min={0} max={100} suffix="%" onChange={(value) => update("ellipseRx", value)} />
                <RangeField label="Radius Y" value={config.ellipseRy} min={0} max={100} suffix="%" onChange={(value) => update("ellipseRy", value)} />
                <RangeField label="Center X" value={config.ellipseX} min={0} max={100} suffix="%" onChange={(value) => update("ellipseX", value)} />
                <RangeField label="Center Y" value={config.ellipseY} min={0} max={100} suffix="%" onChange={(value) => update("ellipseY", value)} />
              </>
            )}

            {config.shape === "inset" && (
              <>
                <RangeField label="Top" value={config.insetTop} min={0} max={50} suffix="%" onChange={(value) => update("insetTop", value)} />
                <RangeField label="Right" value={config.insetRight} min={0} max={50} suffix="%" onChange={(value) => update("insetRight", value)} />
                <RangeField label="Bottom" value={config.insetBottom} min={0} max={50} suffix="%" onChange={(value) => update("insetBottom", value)} />
                <RangeField label="Left" value={config.insetLeft} min={0} max={50} suffix="%" onChange={(value) => update("insetLeft", value)} />
                <RangeField label="Round" value={config.insetRound} min={0} max={100} suffix="px" onChange={(value) => update("insetRound", value)} />
              </>
            )}

            <ErrorText>{result.error}</ErrorText>
          </div>
        </ToolPanel>

        <div className="flex min-w-0 flex-col gap-3">
          <ToolPanel
            title="Preview"
            actions={
              <CopyButton value={css} label="Copy CSS" copyKey="clip-css" disabled={Boolean(result.error)} />
            }
          >
            <div className="grid min-h-[380px] place-items-center rounded-lg bg-muted/20 p-6">
              <div
                className="grid size-64 place-items-center bg-gradient-to-br from-primary to-primary/40"
                style={result.error ? undefined : { clipPath: result.value }}
              >
                {result.error && (
                  <span className="px-4 text-center text-[11px] text-primary-foreground">
                    Fix the polygon points to preview.
                  </span>
                )}
              </div>
            </div>
          </ToolPanel>

          <ToolPanel title="CSS Output">
            <div className="p-3">
              <CodeOutput value={css} maxHeight="max-h-48" />
            </div>
          </ToolPanel>
        </div>
      </div>
    </div>
  )
}
