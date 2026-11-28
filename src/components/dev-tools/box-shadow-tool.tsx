"use client"

import * as React from "react"
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  DEFAULT_BACKGROUND,
  DEFAULT_LAYERS,
  SHADOW_LIMITS,
  clamp,
  declarationsCss,
  normalizeHex,
  shadowValue,
  type ShadowLayer,
} from "@/utils/box-shadow"
import { cn } from "cn"

function createLayer(): ShadowLayer {
  // Called from event handlers only, so `crypto` is always available.
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `layer-${Date.now()}-${Math.random().toString(36).slice(2)}`

  return {
    id,
    inset: false,
    offsetX: 0,
    offsetY: 6,
    blur: 12,
    spread: 0,
    color: "#0f172a",
    opacity: 0.2,
  }
}

/**
 * /dev-tools/box-shadow — a live CSS box-shadow generator.
 *
 * Every control writes into the same structured layer list, so the preview,
 * the generated declaration and the copyable CSS never drift apart. Layers
 * are ordered top-first, matching how CSS paints them.
 */
export function BoxShadowTool() {
  const [layers, setLayers] = React.useState<ShadowLayer[]>(() =>
    DEFAULT_LAYERS.map((layer) => ({ ...layer }))
  )
  const [background, setBackground] = React.useState(DEFAULT_BACKGROUND)
  const [copied, setCopied] = React.useState(false)

  const css = declarationsCss({ layers, background })
  const previewShadow = shadowValue(layers)

  const cssRef = React.useRef<HTMLPreElement>(null)
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current)
    },
    []
  )

  const updateLayer = React.useCallback(
    (id: string, patch: Partial<ShadowLayer>) => {
      setLayers((prev) =>
        prev.map((layer) => (layer.id === id ? { ...layer, ...patch } : layer))
      )
    },
    []
  )

  const moveLayer = (index: number, direction: -1 | 1) => {
    setLayers((prev) => {
      const target = index + direction
      if (target < 0 || target >= prev.length) return prev
      const next = prev.slice()
      const moved = next[index]
      next[index] = next[target]
      next[target] = moved
      return next
    })
  }

  const removeLayer = (id: string) => {
    setLayers((prev) =>
      prev.length === 1 ? prev : prev.filter((layer) => layer.id !== id)
    )
  }

  const reset = () => {
    setLayers(DEFAULT_LAYERS.map((layer) => ({ ...layer })))
    setBackground(DEFAULT_BACKGROUND)
    setCopied(false)
  }

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable")
      await navigator.clipboard.writeText(css)
    } catch {
      // Insecure context / denied permission: select the code block so the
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

  return (
    <div className="@container min-w-0">
      <div className="grid grid-cols-1 items-start gap-3 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        {/* Layer editors — second on mobile, wide left column on desktop.
            The toolbar sits in this column so it lines up with the preview. */}
        <div className="@container order-2 flex min-w-0 flex-col gap-3 @3xl:order-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
              Layers
            </span>
            <span className="rounded border border-border/70 bg-muted/60 px-1.5 py-px font-mono text-[10px] leading-4 text-muted-foreground tabular-nums">
              {layers.length}
            </span>
            <p className="hidden text-[11px] text-muted-foreground @md:block">
              Earlier layers paint on top.
            </p>
            <div className="ml-auto flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground"
                onClick={reset}
                title="Reset configuration"
                aria-label="Reset configuration"
              >
                <RotateCcw />
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
                onClick={() => setLayers((prev) => [...prev, createLayer()])}
              >
                <Plus />
                Add layer
              </Button>
            </div>
          </div>

          {layers.map((layer, index) => (
            <LayerCard
              key={layer.id}
              layer={layer}
              index={index}
              total={layers.length}
              onChange={(patch) => updateLayer(layer.id, patch)}
              onMove={moveLayer}
              onRemove={removeLayer}
            />
          ))}
        </div>

        {/* Preview + CSS — first on mobile, sticky right column on desktop */}
        <div className="order-1 flex min-w-0 flex-col gap-3 @3xl:sticky @3xl:top-4 @3xl:order-2 @3xl:self-start">
          <Card size="sm" className="gap-0 py-0">
            <div className="flex h-10 items-center gap-2 border-b px-3">
              <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
                Preview
              </span>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-[9px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  Background
                </span>
                <ColorField
                  label={null}
                  ariaLabel="Background"
                  dense
                  color={background}
                  onChange={setBackground}
                />
              </div>
            </div>
            {/* Fixed light stage: shadows read the same in light and dark
                themes, and the element colour stays user-controlled. */}
            <div className="p-3">
              <div className="grid min-h-[15rem] place-items-center rounded-lg border border-black/5 bg-[#f3f5f9] p-6">
                <div
                  aria-hidden
                  className="size-28 rounded-[22px] sm:size-32"
                  style={{ backgroundColor: background, boxShadow: previewShadow }}
                />
              </div>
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
                className="thin-scrollbar max-h-60 overflow-auto rounded-md border border-border/60 bg-muted/40 p-3 font-mono text-[11px] leading-relaxed whitespace-pre text-foreground/90"
              >
                {css}
              </pre>
            </div>
          </Card>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {copied ? "CSS copied to clipboard" : ""}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Layer editor                                                        */
/* ------------------------------------------------------------------ */

const OFFSET_LIMIT = SHADOW_LIMITS.offsetX

function LayerCard({
  layer,
  index,
  total,
  onChange,
  onMove,
  onRemove,
}: {
  layer: ShadowLayer
  index: number
  total: number
  onChange: (patch: Partial<ShadowLayer>) => void
  onMove: (index: number, direction: -1 | 1) => void
  onRemove: (id: string) => void
}) {
  return (
    <Card size="sm" className="@container gap-0 py-0">
      <div className="flex h-10 items-center gap-2 border-b px-3">
        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" />
        <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
          Layer {index + 1}
        </span>
        <div className="-mr-1 flex items-center gap-px ml-auto">
          <Button
            variant="ghost"
            size="icon-xs"
            className="text-muted-foreground"
            onClick={() => onMove(index, -1)}
            disabled={index === 0}
            aria-label={`Move layer ${index + 1} up`}
          >
            <ChevronUp />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            className="text-muted-foreground"
            onClick={() => onMove(index, 1)}
            disabled={index === total - 1}
            aria-label={`Move layer ${index + 1} down`}
          >
            <ChevronDown />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onRemove(layer.id)}
            disabled={total === 1}
            aria-label={`Remove layer ${index + 1}`}
          >
            <Trash2 />
          </Button>
        </div>
      </div>

      <div className="space-y-2.5 p-3">
        {/* Offsets and radii: two field groups per row once the card is wide
            enough, with labels and value boxes kept in their own columns. */}
        <div className="grid gap-x-6 gap-y-2.5 @lg:grid-cols-2">
          <RangeField
            label="X"
            ariaLabel={`Layer ${index + 1} horizontal offset`}
            value={layer.offsetX}
            min={OFFSET_LIMIT.min}
            max={OFFSET_LIMIT.max}
            onChange={(offsetX) => onChange({ offsetX })}
          />
          <RangeField
            label="Y"
            ariaLabel={`Layer ${index + 1} vertical offset`}
            value={layer.offsetY}
            min={SHADOW_LIMITS.offsetY.min}
            max={SHADOW_LIMITS.offsetY.max}
            onChange={(offsetY) => onChange({ offsetY })}
          />
          <RangeField
            label="Blur"
            ariaLabel={`Layer ${index + 1} blur radius`}
            value={layer.blur}
            min={SHADOW_LIMITS.blur.min}
            max={SHADOW_LIMITS.blur.max}
            onChange={(blur) => onChange({ blur })}
          />
          <RangeField
            label="Spread"
            ariaLabel={`Layer ${index + 1} spread radius`}
            value={layer.spread}
            min={SHADOW_LIMITS.spread.min}
            max={SHADOW_LIMITS.spread.max}
            onChange={(spread) => onChange({ spread })}
          />
        </div>

        {/* Same two-column grid as the sliders, so Opacity lines up with Y. */}
        <div className="grid gap-x-6 gap-y-2.5 @lg:grid-cols-2">
          <ColorField
            color={layer.color}
            onChange={(color) => onChange({ color })}
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
            <div className="min-w-[160px] flex-1">
              <RangeField
                label="Opacity"
                ariaLabel={`Layer ${index + 1} opacity`}
                value={Math.round(layer.opacity * 100)}
                min={0}
                max={100}
                onChange={(value) => onChange({ opacity: value / 100 })}
              />
            </div>
            <ModeToggle
              inset={layer.inset}
              onChange={(inset) => onChange({ inset })}
            />
          </div>
        </div>
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------------ */
/* Fields                                                              */
/* ------------------------------------------------------------------ */

/** Shared label column so sliders line up across every row of a card. */
const LABEL_WIDTH = "w-14"

function RangeField({
  label,
  ariaLabel,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  ariaLabel: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  // Text input drafts so `-` and empty values can be typed mid-edit; the
  // number is still propagated as soon as it parses.
  const [draft, setDraft] = React.useState<string | null>(null)

  const commit = (raw: string) => {
    const next = Number(raw)
    if (Number.isFinite(next)) onChange(clamp(Math.round(next), min, max))
    setDraft(null)
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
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
        className="h-7 w-[52px] shrink-0 rounded-md px-1 text-right font-mono text-[11px] tabular-nums md:text-[11px]"
      />
    </div>
  )
}

function ColorField({
  label = "Color",
  ariaLabel,
  color,
  dense = false,
  onChange,
}: {
  /** `null` renders the swatch and hex input on their own. */
  label?: string | null
  /** Accessible name when `label` is hidden. Defaults to the label. */
  ariaLabel?: string
  color: string
  /** Slightly smaller controls, used in the preview header. */
  dense?: boolean
  onChange: (color: string) => void
}) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const fieldName = ariaLabel ?? label ?? "Color"

  const commit = (raw: string) => {
    const hex = normalizeHex(raw)
    if (hex) onChange(hex)
    setDraft(null)
  }

  return (
    <div className="flex min-w-0 items-center gap-2">
      {label !== null && (
        <span
          className={cn(
            "shrink-0 text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase",
            LABEL_WIDTH
          )}
        >
          {label}
        </span>
      )}
      <label className="relative size-5 shrink-0 cursor-pointer overflow-hidden rounded border border-input shadow-xs focus-within:ring-2 focus-within:ring-ring/50">
        <span
          aria-hidden
          className="absolute inset-0 ring-1 ring-foreground/20 ring-inset"
          style={{ backgroundColor: color }}
        />
        <input
          type="color"
          value={color}
          onChange={(event) => onChange(event.target.value)}
          aria-label={`${fieldName} colour picker`}
          className="absolute inset-0 size-7 cursor-pointer opacity-0"
        />
      </label>
      <Input
        value={draft ?? color}
        maxLength={7}
        spellCheck={false}
        aria-label={`${fieldName} hex value`}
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
        }}
        className={cn(
          "rounded-md px-1.5 font-mono uppercase md:text-[11px]",
          dense
            ? "h-6 w-[78px] text-[10px]"
            : "h-7 w-[86px] text-[11px]"
        )}
      />
    </div>
  )
}

function ModeToggle({
  inset,
  onChange,
}: {
  inset: boolean
  onChange: (inset: boolean) => void
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
        Mode
      </span>
      <div role="group" aria-label="Shadow mode" className="flex items-center gap-1">
        <ModeChip active={!inset} onClick={() => onChange(false)}>
          Outset
        </ModeChip>
        <ModeChip active={inset} onClick={() => onChange(true)}>
          Inset
        </ModeChip>
      </div>
    </div>
  )
}

function ModeChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-md border px-2.5 py-1 text-[10px] leading-4 font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-muted/40 text-foreground/80 hover:bg-muted hover:text-foreground"
      )}
    >
      {children}
    </button>
  )
}
