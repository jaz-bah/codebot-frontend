"use client"

import * as React from "react"
import { Shuffle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  CodeOutput,
  ColorField,
  CopyButton,
  RangeField,
  ResetButton,
  ToolHeader,
  ToolPanel,
} from "@/components/dev-tools/tool-ui"
import { useCopy } from "@/hooks/use-copy"
import {
  PALETTE_HARMONIES,
  formatHsl,
  formatRgb,
  generatePalette,
  paletteCss,
  relativeLuminance,
  type PaletteHarmony,
} from "@/utils/color"
import { cn } from "cn"

function randomHex(): string {
  return `#${Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, "0")}`
}

export function ColorPaletteTool() {
  const [base, setBase] = React.useState("#3b82f6")
  const [harmony, setHarmony] = React.useState<PaletteHarmony>("analogous")
  const [count, setCount] = React.useState(5)
  const { copied, copy } = useCopy()

  const swatches = React.useMemo(
    () => generatePalette(base, harmony, count),
    [base, harmony, count]
  )
  const css = paletteCss(swatches)
  const json = JSON.stringify(swatches.map((swatch) => swatch.hex), null, 2)

  const reset = () => {
    setBase("#3b82f6")
    setHarmony("analogous")
    setCount(5)
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="color-palette"
        actions={
          <>
            <ResetButton onClick={reset} />
            <Button
              variant="outline"
              size="xs"
              onClick={() => setBase(randomHex())}
              className="gap-1.5"
            >
              <Shuffle />
              Random base
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-3 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <ToolPanel title="Palette">
          <div className="space-y-3.5 p-3">
            <div className="space-y-1.5">
              <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                Base colour
              </span>
              <ColorField value={base} onChange={setBase} label="Base" />
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                Harmony
              </span>
              <div className="flex flex-wrap gap-1">
                {PALETTE_HARMONIES.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={harmony === option.value}
                    onClick={() => setHarmony(option.value)}
                    className={cn(
                      "cursor-pointer rounded-md border px-2 py-1 text-[11px] transition-colors",
                      harmony === option.value
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-muted/40 text-foreground/80 hover:bg-muted"
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            <RangeField
              label="Swatches"
              value={count}
              min={2}
              max={10}
              onChange={setCount}
            />
          </div>
        </ToolPanel>

        <div className="flex min-w-0 flex-col gap-3">
          <ToolPanel
            title="Preview"
            meta={`${swatches.length} colours`}
            actions={
              <>
                <CopyButton value={json} label="Copy HEX" copyKey="palette-hex" />
                <CopyButton
                  value={css}
                  label="Copy CSS"
                  copyKey="palette-css"
                  variant="secondary"
                />
              </>
            }
          >
            <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 lg:grid-cols-5">
              {swatches.map((swatch, index) => {
                const light = relativeLuminance(swatch.rgb) > 0.55
                const key = `${swatch.hex}-${index}`
                return (
                  <button
                    key={key}
                    type="button"
                    title={`Copy ${swatch.hex}`}
                    onClick={() => copy(swatch.hex, key)}
                    className="group/swatch relative flex min-h-32 cursor-pointer flex-col justify-end rounded-lg border border-black/10 p-2.5 text-left transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    style={{
                      backgroundColor: swatch.hex,
                      color: light ? "#0a0a0a" : "#ffffff",
                    }}
                  >
                    <span className="font-mono text-[11px] font-medium uppercase">
                      {swatch.hex}
                    </span>
                    <span className="font-mono text-[9px] opacity-70">
                      {formatHsl(swatch.hsl)}
                    </span>
                    <span className="font-mono text-[9px] opacity-70">
                      {formatRgb(swatch.rgb)}
                    </span>
                    <span className="absolute top-2 right-2 rounded bg-black/10 px-1.5 py-0.5 text-[9px] font-medium opacity-0 transition-opacity group-hover/swatch:opacity-100">
                      {copied === key ? "Copied" : "Copy"}
                    </span>
                  </button>
                )
              })}
            </div>
          </ToolPanel>

          <ToolPanel title="CSS Variables">
            <div className="p-3">
              <CodeOutput value={css} maxHeight="max-h-52" />
            </div>
          </ToolPanel>
        </div>
      </div>
    </div>
  )
}
