"use client"

import * as React from "react"
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  DEFAULT_GRADIENT,
  GRADIENT_LIMITS,
  GRADIENT_PRESETS,
  GRADIENT_TYPES,
  RADIAL_SHAPES,
  RADIAL_SIZES,
  addGradientStop,
  clamp,
  cloneGradient,
  firstColor,
  gradientCss,
  gradientValue,
  moveGradientStop,
  normalizeHex,
  randomGradient,
  sortStops,
  stopPositionBounds,
  type GradientConfig,
  type GradientStop,
  type GradientType,
  type RadialShape,
  type RadialSize,
} from "@/utils/gradient"
import { cn } from "cn"

const EXPORT_WIDTH = 1600
const EXPORT_HEIGHT = 1000

const GEOMETRY_HINT: Record<GradientType, string> = {
  linear: "The angle runs clockwise from 12 o'clock.",
  radial: "Place the focal point and choose how the ending shape is sized.",
  conic: "The sweep starts at this angle and runs clockwise.",
}

const ANGLE_PRESETS = [0, 45, 90, 135, 180, 225, 270, 315] as const

/**
 * /dev-tools/gradient — a live CSS gradient studio.
 *
 * The structured config is the only state: the preview, generated declaration
 * and PNG export are all derived from it, so the three always agree. Stops are
 * kept in position order; the arrow buttons move a colour through that order
 * while the position fields stay as the precise control.
 */
export function GradientTool() {
  const [config, setConfig] = React.useState<GradientConfig>(() =>
    cloneGradient(DEFAULT_GRADIENT)
  )
  const [copied, setCopied] = React.useState(false)
  const [exporting, setExporting] = React.useState(false)
  const [exportError, setExportError] = React.useState<string | null>(null)

  const css = gradientCss(config)
  const value = gradientValue(config)
  const activePreset = GRADIENT_PRESETS.find(
    (preset) => gradientCss(preset.config) === css
  )?.name

  const cssRef = React.useRef<HTMLPreElement>(null)
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current)
    },
    []
  )

  const updateConfig = (patch: Partial<GradientConfig>) => {
    setExportError(null)
    setConfig((prev) => ({ ...prev, ...patch }))
  }

  const updateStop = (id: string, patch: Partial<GradientStop>) => {
    setExportError(null)
    setConfig((prev) => ({
      ...prev,
      stops: prev.stops.map((stop) =>
        stop.id === id ? { ...stop, ...patch } : stop
      ),
    }))
  }

  const updateStopPosition = (index: number, position: number) => {
    setConfig((prev) => {
      const stop = prev.stops[index]
      if (!stop) return prev
      const bounds = stopPositionBounds(prev.stops, index)
      const nextPosition = clamp(position, bounds.min, bounds.max)
      return {
        ...prev,
        stops: prev.stops.map((item) =>
          item.id === stop.id ? { ...item, position: nextPosition } : item
        ),
      }
    })
  }

  const addStop = () => {
    setExportError(null)
    setConfig((prev) => addGradientStop(prev))
  }

  const removeStop = (id: string) => {
    setConfig((prev) =>
      prev.stops.length <= GRADIENT_LIMITS.stops.min
        ? prev
        : { ...prev, stops: prev.stops.filter((stop) => stop.id !== id) }
    )
  }

  const moveStop = (index: number, direction: -1 | 1) => {
    setExportError(null)
    setConfig((prev) => ({
      ...prev,
      stops: moveGradientStop(prev.stops, index, direction),
    }))
  }

  const applyPreset = (preset: GradientConfig) => {
    setExportError(null)
    setCopied(false)
    setConfig(cloneGradient(preset))
  }

  const randomize = () => {
    setExportError(null)
    setCopied(false)
    setConfig(randomGradient())
  }

  const reset = () => {
    setExportError(null)
    setCopied(false)
    setConfig(cloneGradient(DEFAULT_GRADIENT))
  }

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("clipboard unavailable")
      }
      await navigator.clipboard.writeText(css)
    } catch {
      // Insecure context / denied permission: select the declaration so the
      // browser's own copy command still works.
      const node = cssRef.current
      if (node) {
        const selection = window.getSelection()
        const range = document.createRange()
        range.selectNodeContents(node)
        selection?.removeAllRanges()
        selection?.addRange(range)
        document.execCommand("copy")
        selection?.removeAllRanges()
      }
    }
    setCopied(true)
    if (copyTimer.current) clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopied(false), 1600)
  }

  const handleExport = async () => {
    if (exporting) return
    setExporting(true)
    setExportError(null)

    try {
      const blob = await renderGradientPng(config)
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `gradient-${config.type}-${Date.now()}.png`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1500)
    } catch (error) {
      setExportError(
        error instanceof Error
          ? error.message
          : "The image could not be generated."
      )
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="@container flex min-w-0 flex-col gap-3">
      {/* Type + actions ------------------------------------------------- */}
      <Card size="sm" className="gap-0 py-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-[10px] font-semibold tracking-[0.16em] uppercase">
              Type
            </span>
            <div
              role="group"
              aria-label="Gradient type"
              className="flex flex-wrap items-center gap-1"
            >
              {GRADIENT_TYPES.map((type) => (
                <ChoiceChip
                  key={type.value}
                  active={config.type === type.value}
                  onClick={() => updateConfig({ type: type.value })}
                  title={type.hint}
                >
                  {type.label}
                </ChoiceChip>
              ))}
            </div>
          </div>

          <p className="hidden min-w-0 flex-1 text-[11px] text-muted-foreground @2xl:block">
            {GRADIENT_TYPES.find((type) => type.value === config.type)?.hint}
          </p>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
              onClick={randomize}
            >
              <Shuffle />
              Random
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              onClick={reset}
              title="Reset gradient"
              aria-label="Reset gradient"
            >
              <RotateCcw />
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 items-start gap-3 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
        {/* Controls ---------------------------------------------------- */}
        <div className="order-2 flex min-w-0 flex-col gap-3 @4xl:order-1">
          <Card size="sm" className="@container gap-0 py-0">
            <div className="flex min-h-10 items-center gap-2 border-b px-3">
              <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
                Geometry
              </span>
              <p className="truncate text-[11px] text-muted-foreground">
                {GEOMETRY_HINT[config.type]}
              </p>
            </div>

            <div className="space-y-3 p-3">
              {config.type === "linear" && (
                <>
                  <RangeField
                    label="Angle"
                    ariaLabel="Gradient angle"
                    value={config.angle}
                    min={GRADIENT_LIMITS.angle.min}
                    max={GRADIENT_LIMITS.angle.max}
                    suffix="°"
                    onChange={(angle) => updateConfig({ angle })}
                  />
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="mr-1 text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                      Quick
                    </span>
                    {ANGLE_PRESETS.map((angle) => (
                      <ChoiceChip
                        key={angle}
                        active={config.angle === angle}
                        onClick={() => updateConfig({ angle })}
                        className="px-2 py-0.5 font-mono text-[10px]"
                        title={`Set angle to ${angle} degrees`}
                      >
                        {angle}°
                      </ChoiceChip>
                    ))}
                  </div>
                </>
              )}

              {config.type === "radial" && (
                <>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    <OptionGroup label="Shape">
                      {RADIAL_SHAPES.map((shape) => (
                        <ChoiceChip
                          key={shape.value}
                          active={config.shape === shape.value}
                          onClick={() =>
                            updateConfig({ shape: shape.value as RadialShape })
                          }
                        >
                          {shape.label}
                        </ChoiceChip>
                      ))}
                    </OptionGroup>

                    <OptionGroup label="Size">
                      {RADIAL_SIZES.map((size) => (
                        <ChoiceChip
                          key={size.value}
                          active={config.size === size.value}
                          onClick={() =>
                            updateConfig({ size: size.value as RadialSize })
                          }
                        >
                          {size.label}
                        </ChoiceChip>
                      ))}
                    </OptionGroup>
                  </div>

                  <CenterFields
                    centerX={config.centerX}
                    centerY={config.centerY}
                    onChange={(patch) => updateConfig(patch)}
                  />
                </>
              )}

              {config.type === "conic" && (
                <>
                  <RangeField
                    label="From"
                    ariaLabel="Conic start angle"
                    value={config.angle}
                    min={GRADIENT_LIMITS.angle.min}
                    max={GRADIENT_LIMITS.angle.max}
                    suffix="°"
                    onChange={(angle) => updateConfig({ angle })}
                  />
                  <CenterFields
                    centerX={config.centerX}
                    centerY={config.centerY}
                    onChange={(patch) => updateConfig(patch)}
                  />
                </>
              )}
            </div>
          </Card>

          <Card size="sm" className="gap-0 py-0">
            <div className="flex min-h-10 flex-wrap items-center gap-x-2 gap-y-1 border-b px-3 py-1.5">
              <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
                Colour stops
              </span>
              <span className="rounded border border-border/70 bg-muted/60 px-1.5 py-px font-mono text-[10px] leading-4 text-muted-foreground tabular-nums">
                {config.stops.length}
              </span>
              <p className="hidden text-[11px] text-muted-foreground @md:block">
                Positions order the list; arrows reorder stops.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="ml-auto gap-1.5 border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
                onClick={addStop}
                disabled={config.stops.length >= GRADIENT_LIMITS.stops.max}
              >
                <Plus />
                Add stop
              </Button>
            </div>

            <div className="border-b px-4 py-3">
              <div className="relative mx-1 h-4">
                <div
                  aria-hidden
                  className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 rounded-full border border-border/70 shadow-inner"
                  style={{
                    backgroundColor: firstColor(config),
                    backgroundImage: value,
                  }}
                />
                {config.stops.map((stop, index) => (
                  <span
                    key={stop.id}
                    aria-hidden
                    title={`Stop ${index + 1}: ${stop.color.toUpperCase()} at ${stop.position}%`}
                    className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background ring-1 ring-foreground/30 shadow-sm"
                    style={{
                      left: `${stop.position}%`,
                      backgroundColor: stop.color,
                    }}
                  />
                ))}
              </div>
              <div className="mt-0.5 flex justify-between font-mono text-[9px] text-muted-foreground tabular-nums">
                <span>0%</span>
                <span>100%</span>
              </div>
            </div>

            <div className="divide-y divide-border/60">
              {config.stops.map((stop, index) => {
                const bounds = stopPositionBounds(config.stops, index)
                return (
                  <div
                    key={stop.id}
                    className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5"
                  >
                    <div className="flex items-center gap-1">
                      <span className="w-5 text-center font-mono text-[10px] text-muted-foreground tabular-nums">
                        {index + 1}
                      </span>
                      <div className="-mr-1 flex items-center gap-px">
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          className="text-muted-foreground"
                          onClick={() => moveStop(index, -1)}
                          disabled={index === 0}
                          aria-label={`Move stop ${index + 1} up`}
                        >
                          <ChevronUp />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          className="text-muted-foreground"
                          onClick={() => moveStop(index, 1)}
                          disabled={index === config.stops.length - 1}
                          aria-label={`Move stop ${index + 1} down`}
                        >
                          <ChevronDown />
                        </Button>
                      </div>
                    </div>

                    <ColorField
                      color={stop.color}
                      ariaLabel={`Stop ${index + 1}`}
                      onChange={(color) => updateStop(stop.id, { color })}
                    />

                    <RangeField
                      className="min-w-[160px] flex-1"
                      label="Pos"
                      ariaLabel={`Stop ${index + 1} position`}
                      value={stop.position}
                      min={bounds.min}
                      max={bounds.max}
                      suffix="%"
                      onChange={(position) =>
                        updateStopPosition(index, position)
                      }
                    />

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => removeStop(stop.id)}
                      disabled={
                        config.stops.length <= GRADIENT_LIMITS.stops.min
                      }
                      aria-label={`Remove stop ${index + 1}`}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>

        {/* Preview + CSS ----------------------------------------------- */}
        <div className="order-1 flex min-w-0 flex-col gap-3 @4xl:sticky @4xl:top-4 @4xl:order-2 @4xl:self-start">
          <Card size="sm" className="gap-0 py-0">
            <div className="flex h-10 items-center gap-2 border-b px-3">
              <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
                Preview
              </span>
              <span className="hidden text-[9px] font-semibold tracking-[0.12em] text-muted-foreground uppercase @sm:inline">
                {EXPORT_WIDTH} × {EXPORT_HEIGHT} PNG
              </span>
              <Button
                variant="outline"
                size="xs"
                className="ml-auto gap-1.5"
                onClick={handleExport}
                disabled={exporting}
              >
                <Download />
                {exporting ? "Exporting…" : "Export PNG"}
              </Button>
            </div>

            <div className="p-3">
              <div
                className="aspect-[16/10] min-h-[220px] overflow-hidden rounded-lg border border-border/70 shadow-inner ring-1 ring-foreground/5 ring-inset"
                style={{
                  backgroundColor: firstColor(config),
                  backgroundImage: value,
                }}
                role="img"
                aria-label={`${config.type} gradient preview with ${config.stops.length} colour stops`}
              />

              {exportError && (
                <p className="mt-2 text-[11px] text-destructive" role="alert">
                  {exportError}
                </p>
              )}
            </div>
          </Card>

          <Card size="sm" className="gap-0 py-0">
            <div className="flex h-10 items-center gap-2 border-b px-3">
              <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
                CSS Output
              </span>
              <Button
                variant="outline"
                size="xs"
                className="ml-auto gap-1.5"
                onClick={handleCopy}
              >
                {copied ? (
                  <>
                    <Check />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy />
                    Copy CSS
                  </>
                )}
              </Button>
            </div>
            <div className="p-3">
              <pre
                ref={cssRef}
                className="thin-scrollbar max-h-48 overflow-auto rounded-md border border-border/60 bg-muted/40 p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] text-foreground/90"
              >
                {css}
              </pre>
            </div>
          </Card>
        </div>
      </div>

      {/* Presets ------------------------------------------------------- */}
      <Card size="sm" className="gap-0 py-0">
        <div className="flex h-10 items-center gap-2 border-b px-3">
          <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
            Presets
          </span>
          <p className="text-[11px] text-muted-foreground">
            Click a swatch to load its stops and geometry.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4 xl:grid-cols-8">
          {GRADIENT_PRESETS.map((preset) => {
            const active = activePreset === preset.name
            return (
              <button
                key={preset.name}
                type="button"
                aria-pressed={active}
                onClick={() => applyPreset(preset.config)}
                className={cn(
                  "group/swatch cursor-pointer overflow-hidden rounded-lg border bg-card text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  active
                    ? "border-primary ring-1 ring-primary"
                    : "border-border hover:border-foreground/30"
                )}
              >
                <span
                  aria-hidden
                  className="block h-14 w-full"
                  style={{
                    backgroundColor: firstColor(preset.config),
                    backgroundImage: gradientValue(preset.config),
                  }}
                />
                <span className="flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium">
                  {preset.name}
                  {active && (
                    <Check className="ml-auto size-3 text-primary" />
                  )}
                </span>
              </button>
            )
          })}
        </div>
      </Card>

      <p aria-live="polite" className="sr-only">
        {copied ? "CSS copied to clipboard" : ""}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Fields                                                              */
/* ------------------------------------------------------------------ */

const LABEL_WIDTH = "w-10"

function ChoiceChip({
  active,
  onClick,
  children,
  className,
  title,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
  className?: string
  title?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      title={title}
      className={cn(
        "cursor-pointer rounded-md border px-2.5 py-1 text-[11px] leading-5 font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-muted/40 text-foreground/80 hover:bg-muted hover:text-foreground",
        className
      )}
    >
      {children}
    </button>
  )
}

function OptionGroup({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
        {label}
      </span>
      {children}
    </div>
  )
}

function CenterFields({
  centerX,
  centerY,
  onChange,
}: {
  centerX: number
  centerY: number
  onChange: (patch: { centerX?: number; centerY?: number }) => void
}) {
  return (
    <div className="grid gap-x-6 gap-y-3 @lg:grid-cols-2">
      <RangeField
        label="X"
        ariaLabel="Gradient centre horizontal position"
        value={centerX}
        min={GRADIENT_LIMITS.position.min}
        max={GRADIENT_LIMITS.position.max}
        suffix="%"
        onChange={(value) => onChange({ centerX: value })}
      />
      <RangeField
        label="Y"
        ariaLabel="Gradient centre vertical position"
        value={centerY}
        min={GRADIENT_LIMITS.position.min}
        max={GRADIENT_LIMITS.position.max}
        suffix="%"
        onChange={(value) => onChange({ centerY: value })}
      />
    </div>
  )
}

function RangeField({
  label,
  ariaLabel,
  value,
  min,
  max,
  suffix,
  className,
  onChange,
}: {
  label: string
  ariaLabel: string
  value: number
  min: number
  max: number
  suffix?: string
  className?: string
  onChange: (value: number) => void
}) {
  // Text draft so empty values and intermediate keystrokes stay editable.
  const [draft, setDraft] = React.useState<string | null>(null)

  const commit = (raw: string) => {
    const next = Number(raw)
    if (Number.isFinite(next)) onChange(clamp(Math.round(next), min, max))
    setDraft(null)
  }

  return (
    <div className={cn("flex min-w-0 items-center gap-2", className)}>
      <span
        className={cn(
          "shrink-0 text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase",
          LABEL_WIDTH
        )}
      >
        {label}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={ariaLabel}
        onChange={(event) =>
          onChange(clamp(Math.round(Number(event.target.value)), min, max))
        }
        className="h-4 min-w-0 flex-1 cursor-pointer accent-primary"
      />
      <div className="flex shrink-0 items-center">
        <Input
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={draft ?? String(value)}
          aria-label={`${ariaLabel} value`}
          onChange={(event) => {
            setDraft(event.target.value)
            if (event.target.value.trim() === "") return
            const next = Number(event.target.value)
            if (Number.isFinite(next)) {
              onChange(clamp(Math.round(next), min, max))
            }
          }}
          onBlur={() => {
            if (draft !== null) commit(draft)
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              if (draft !== null) commit(draft)
              event.currentTarget.blur()
            }
          }}
          className="h-7 w-14 rounded-md px-1 text-right font-mono text-[11px] tabular-nums md:text-[11px]"
        />
        {suffix && (
          <span className="w-3 pl-0.5 text-[10px] text-muted-foreground">
            {suffix}
          </span>
        )}
      </div>
    </div>
  )
}

function ColorField({
  color,
  ariaLabel,
  onChange,
}: {
  color: string
  ariaLabel: string
  onChange: (color: string) => void
}) {
  const [draft, setDraft] = React.useState<string | null>(null)

  const commit = (raw: string) => {
    const hex = normalizeHex(raw)
    if (hex) onChange(hex)
    setDraft(null)
  }

  return (
    <div className="flex items-center gap-1.5">
      <label className="relative size-6 shrink-0 cursor-pointer overflow-hidden rounded-md border border-input shadow-xs focus-within:ring-2 focus-within:ring-ring/50">
        <span
          aria-hidden
          className="absolute inset-0 ring-1 ring-foreground/20 ring-inset"
          style={{ backgroundColor: color }}
        />
        <input
          type="color"
          value={color}
          onChange={(event) => onChange(event.target.value)}
          aria-label={`${ariaLabel} colour picker`}
          className="absolute inset-0 size-8 cursor-pointer opacity-0"
        />
      </label>
      <Input
        value={draft ?? color}
        maxLength={7}
        spellCheck={false}
        aria-label={`${ariaLabel} hex value`}
        onChange={(event) => {
          setDraft(event.target.value)
          const hex = normalizeHex(event.target.value)
          if (hex) onChange(hex)
        }}
        onBlur={() => {
          if (draft !== null) commit(draft)
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            if (draft !== null) commit(draft)
            event.currentTarget.blur()
          }
          if (event.key === "Escape") {
            setDraft(null)
            event.currentTarget.blur()
          }
        }}
        className="h-7 w-[82px] rounded-md px-1.5 font-mono text-[11px] uppercase md:text-[11px]"
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* PNG export                                                          */
/* ------------------------------------------------------------------ */

function addCanvasStops(
  gradient: CanvasGradient,
  stops: GradientStop[]
): void {
  for (const stop of sortStops(stops)) {
    const color = normalizeHex(stop.color) ?? "#000000"
    gradient.addColorStop(clamp(stop.position, 0, 100) / 100, color)
  }
}

function drawLinear(
  context: CanvasRenderingContext2D,
  config: GradientConfig
): void {
  const width = EXPORT_WIDTH
  const height = EXPORT_HEIGHT
  const radians = (clamp(config.angle, 0, 360) * Math.PI) / 180
  const dx = Math.sin(radians)
  const dy = -Math.cos(radians)
  const length = Math.abs(width * dx) + Math.abs(height * dy)
  const cx = width / 2
  const cy = height / 2

  const gradient = context.createLinearGradient(
    cx - (dx * length) / 2,
    cy - (dy * length) / 2,
    cx + (dx * length) / 2,
    cy + (dy * length) / 2
  )
  addCanvasStops(gradient, config.stops)
  context.fillStyle = gradient
  context.fillRect(0, 0, width, height)
}

function radialRadii(
  config: GradientConfig
): { cx: number; cy: number; rx: number; ry: number } {
  const width = EXPORT_WIDTH
  const height = EXPORT_HEIGHT
  const cx = (clamp(config.centerX, 0, 100) / 100) * width
  const cy = (clamp(config.centerY, 0, 100) / 100) * height
  const corner = config.size.includes("corner")

  if (config.shape === "circle") {
    let radius: number
    if (corner) {
      const distances = [
        Math.hypot(cx, cy),
        Math.hypot(width - cx, cy),
        Math.hypot(cx, height - cy),
        Math.hypot(width - cx, height - cy),
      ]
      radius =
        config.size === "closest-corner"
          ? Math.min(...distances)
          : Math.max(...distances)
    } else {
      const distances = [cx, width - cx, cy, height - cy]
      radius =
        config.size === "closest-side"
          ? Math.min(...distances)
          : Math.max(...distances)
    }
    return { cx, cy, rx: Math.max(radius, 0.01), ry: Math.max(radius, 0.01) }
  }

  if (!corner) {
    const horizontal = [cx, width - cx]
    const vertical = [cy, height - cy]
    const rx =
      config.size === "closest-side"
        ? Math.min(...horizontal)
        : Math.max(...horizontal)
    const ry =
      config.size === "closest-side"
        ? Math.min(...vertical)
        : Math.max(...vertical)
    return {
      cx,
      cy,
      rx: Math.max(rx, 0.01),
      ry: Math.max(ry, 0.01),
    }
  }

  const corners = [
    { dx: cx, dy: cy },
    { dx: width - cx, dy: cy },
    { dx: cx, dy: height - cy },
    { dx: width - cx, dy: height - cy },
  ]
  const chosen =
    config.size === "closest-corner"
      ? corners.reduce((best, item) =>
          Math.hypot(item.dx, item.dy) < Math.hypot(best.dx, best.dy)
            ? item
            : best
        )
      : corners.reduce((best, item) =>
          Math.hypot(item.dx, item.dy) > Math.hypot(best.dx, best.dy)
            ? item
            : best
        )

  return {
    cx,
    cy,
    rx: Math.max(chosen.dx, 0.01),
    ry: Math.max(chosen.dy, 0.01),
  }
}

function drawRadial(
  context: CanvasRenderingContext2D,
  config: GradientConfig
): void {
  const { cx, cy, rx, ry } = radialRadii(config)

  context.save()
  context.translate(cx, cy)
  context.scale(rx, ry)

  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1)
  addCanvasStops(gradient, config.stops)
  context.fillStyle = gradient
  context.fillRect(
    -cx / rx,
    -cy / ry,
    EXPORT_WIDTH / rx,
    EXPORT_HEIGHT / ry
  )
  context.restore()
}

function drawConic(
  context: CanvasRenderingContext2D,
  config: GradientConfig
): void {
  if (typeof context.createConicGradient !== "function") {
    throw new Error("This browser cannot export conic gradients as PNG.")
  }

  const cx = (clamp(config.centerX, 0, 100) / 100) * EXPORT_WIDTH
  const cy = (clamp(config.centerY, 0, 100) / 100) * EXPORT_HEIGHT
  // CSS measures from 12 o'clock; Canvas measures from 3 o'clock.
  const startAngle = ((clamp(config.angle, 0, 360) - 90) * Math.PI) / 180
  const gradient = context.createConicGradient(startAngle, cx, cy)
  addCanvasStops(gradient, config.stops)
  context.fillStyle = gradient
  context.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT)
}

async function renderGradientPng(config: GradientConfig): Promise<Blob> {
  const canvas = document.createElement("canvas")
  canvas.width = EXPORT_WIDTH
  canvas.height = EXPORT_HEIGHT
  const context = canvas.getContext("2d")
  if (!context) throw new Error("A 2D canvas is not available.")

  // Solid fallback under the gradient, matching what CSS does before the
  // first stop and after the last one.
  context.fillStyle = firstColor(config)
  context.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT)

  if (config.type === "radial") {
    drawRadial(context, config)
  } else if (config.type === "conic") {
    drawConic(context, config)
  } else {
    drawLinear(context, config)
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error("The PNG could not be encoded."))
    }, "image/png")
  })
}
