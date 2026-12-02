"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  ColorField,
  CopyButton,
  Stat,
  ToolHeader,
  ToolPanel,
} from "@/components/dev-tools/tool-ui"
import {
  contrastRatio,
  formatHsl,
  formatRgb,
  parseColorInput,
  type ParsedColor,
} from "@/utils/color"

const DEFAULT_COLOR = parseColorInput("#3b82f6")!

function Swatch({ color }: { color: ParsedColor }) {
  return (
    <div
      className="flex min-h-[220px] flex-col justify-end rounded-xl border border-black/10 p-4"
      style={{ backgroundColor: color.hex }}
    >
      <span
        className="font-mono text-sm font-medium uppercase"
        style={{ color: contrastRatio(color.rgb, { r: 0, g: 0, b: 0 }) > 4.5 ? "#0a0a0a" : "#ffffff" }}
      >
        {color.hex}
      </span>
      <span
        className="font-mono text-[10px]"
        style={{ color: contrastRatio(color.rgb, { r: 0, g: 0, b: 0 }) > 4.5 ? "#0a0a0a" : "#ffffff" }}
      >
        {formatRgb(color.rgb)}
      </span>
    </div>
  )
}

export function ColorConverterTool() {
  const [color, setColor] = React.useState<ParsedColor>(DEFAULT_COLOR)
  const [hexDraft, setHexDraft] = React.useState<string | null>(null)
  const [rgbDraft, setRgbDraft] = React.useState<string | null>(null)
  const [hslDraft, setHslDraft] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const rgb = formatRgb(color.rgb)
  const hsl = formatHsl(color.hsl)

  const apply = (raw: string, source: "hex" | "rgb" | "hsl") => {
    const parsed = parseColorInput(raw)
    if (parsed) {
      setColor(parsed)
      setError(null)
    } else if (raw.trim()) {
      setError(`Could not parse “${raw}” as ${source.toUpperCase()}.`)
    } else {
      setError(null)
    }
    if (source === "hex") {
      setRgbDraft(null)
      setHslDraft(null)
    } else if (source === "rgb") {
      setHexDraft(null)
      setHslDraft(null)
    } else {
      setHexDraft(null)
      setRgbDraft(null)
    }
  }

  const reset = () => {
    setColor(DEFAULT_COLOR)
    setHexDraft(null)
    setRgbDraft(null)
    setHslDraft(null)
    setError(null)
  }

  const whiteRatio = contrastRatio(color.rgb, { r: 255, g: 255, b: 255 })
  const blackRatio = contrastRatio(color.rgb, { r: 0, g: 0, b: 0 })

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="color-converter"
        actions={
          <Button variant="ghost" size="xs" onClick={reset}>
            <RotateCcw />
            Reset
          </Button>
        }
      />

      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <div className="flex min-w-0 flex-col gap-3">
          <ToolPanel title="Formats">
            <div className="space-y-3 p-3">
              <div className="flex flex-wrap items-center gap-3">
                <ColorField
                  value={color.hex}
                  onChange={(value) => {
                    const parsed = parseColorInput(value)
                    if (parsed) {
                      setColor(parsed)
                      setError(null)
                    }
                  }}
                  label="Picker"
                />
                <span className="text-[11px] text-muted-foreground">
                  Type in any field — the others update live.
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    HEX
                  </span>
                  <Input
                    value={hexDraft ?? color.hex}
                    spellCheck={false}
                    aria-label="HEX value"
                    aria-invalid={Boolean(error)}
                    onChange={(event) => {
                      setHexDraft(event.target.value)
                      apply(event.target.value, "hex")
                    }}
                    onBlur={() => setHexDraft(null)}
                    className="font-mono text-[12px] uppercase md:text-[12px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    RGB
                  </span>
                  <Input
                    value={rgbDraft ?? rgb}
                    spellCheck={false}
                    aria-label="RGB value"
                    aria-invalid={Boolean(error)}
                    onChange={(event) => {
                      setRgbDraft(event.target.value)
                      apply(event.target.value, "rgb")
                    }}
                    onBlur={() => setRgbDraft(null)}
                    className="font-mono text-[12px] md:text-[12px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                    HSL
                  </span>
                  <Input
                    value={hslDraft ?? hsl}
                    spellCheck={false}
                    aria-label="HSL value"
                    aria-invalid={Boolean(error)}
                    onChange={(event) => {
                      setHslDraft(event.target.value)
                      apply(event.target.value, "hsl")
                    }}
                    onBlur={() => setHslDraft(null)}
                    className="font-mono text-[12px] md:text-[12px]"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="text-[11px] text-destructive">
                  {error}
                </p>
              )}

              <div className="grid gap-2 sm:grid-cols-3">
                <div className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-muted/30 px-2.5 py-2">
                  <span className="font-mono text-[10px] text-muted-foreground uppercase">
                    HEX
                  </span>
                  <CopyButton value={color.hex} label="Copy" copyKey="hex" />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-muted/30 px-2.5 py-2">
                  <span className="font-mono text-[10px] text-muted-foreground uppercase">
                    RGB
                  </span>
                  <CopyButton value={rgb} label="Copy" copyKey="rgb" />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-muted/30 px-2.5 py-2">
                  <span className="font-mono text-[10px] text-muted-foreground uppercase">
                    HSL
                  </span>
                  <CopyButton value={hsl} label="Copy" copyKey="hsl" />
                </div>
              </div>
            </div>
          </ToolPanel>

          <ToolPanel title="Contrast">
            <div className="grid gap-2 p-3 sm:grid-cols-3">
              <Stat
                label="On white"
                value={`${whiteRatio.toFixed(2)} : 1`}
              />
              <Stat
                label="On black"
                value={`${blackRatio.toFixed(2)} : 1`}
              />
              <Stat
                label="WCAG AA"
                value={
                  whiteRatio >= 4.5 || blackRatio >= 4.5
                    ? "Passes"
                    : "Fails"
                }
              />
            </div>
            <p className="border-t px-3 py-2 text-[10px] text-muted-foreground">
              AA needs 4.5:1 for normal text and 3:1 for large text. This is
              guidance, not a full audit.
            </p>
          </ToolPanel>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <ToolPanel title="Preview">
            <div className="p-3">
              <Swatch color={color} />
            </div>
          </ToolPanel>
          <ToolPanel title="Channels">
            <div className="grid grid-cols-3 gap-2 p-3">
              <Stat label="R" value={color.rgb.r} />
              <Stat label="G" value={color.rgb.g} />
              <Stat label="B" value={color.rgb.b} />
              <Stat label="H" value={`${color.hsl.h}°`} />
              <Stat label="S" value={`${color.hsl.s}%`} />
              <Stat label="L" value={`${color.hsl.l}%`} />
            </div>
          </ToolPanel>
        </div>
      </div>
    </div>
  )
}
