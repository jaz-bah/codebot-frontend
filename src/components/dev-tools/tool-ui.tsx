"use client"

import * as React from "react"
import Link from "next/link"
import { Check, ChevronRight, Copy, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ROUTES } from "@/constants/routes"
import { getCategory, getDevTool } from "@/constants/dev-tools"
import { recordDevToolVisit } from "@/hooks/use-dev-tool-activity"
import { useCopy } from "@/hooks/use-copy"
import { normalizeHex } from "@/utils/box-shadow"
import { cn } from "cn"

/* ------------------------------------------------------------------ */
/* Page header                                                         */
/* ------------------------------------------------------------------ */

export function ToolHeader({
  id,
  actions,
}: {
  /** Id from the DEV_TOOLS catalogue. */
  id: string
  actions?: React.ReactNode
}) {
  const tool = getDevTool(id)
  const category = tool ? getCategory(tool.category) : null

  React.useEffect(() => {
    recordDevToolVisit(id)
  }, [id])

  if (!tool || !category) return null

  return (
    <header className="flex flex-col gap-2.5">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1 text-[11px] text-muted-foreground"
      >
        <Link
          href={ROUTES.devTools.root}
          className="transition-colors hover:text-foreground"
        >
          Dev Tools
        </Link>
        <ChevronRight className="size-3 shrink-0 opacity-60" aria-hidden />
        <span>{category.label}</span>
        <ChevronRight className="size-3 shrink-0 opacity-60" aria-hidden />
        <span aria-current="page" className="text-foreground/80">
          {tool.title}
        </span>
      </nav>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <h1 className="font-heading text-lg font-semibold tracking-tight">
            {tool.title}
          </h1>
          <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">
            {tool.description}
          </p>
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {actions}
          </div>
        ) : null}
      </div>
    </header>
  )
}

/* ------------------------------------------------------------------ */
/* Panels                                                              */
/* ------------------------------------------------------------------ */

export function ToolPanel({
  title,
  meta,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode
  meta?: React.ReactNode
  actions?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClassName?: string
}) {
  const hasHeader = Boolean(title ?? meta ?? actions)
  return (
    <Card
      size="sm"
      className={cn(
        "flex min-w-0 flex-col gap-0 overflow-hidden py-0",
        className
      )}
    >
      {hasHeader && (
        <div className="flex min-h-10 shrink-0 flex-wrap items-center gap-2 border-b px-3 py-1.5">
          {title && (
            <span className="text-[10px] font-semibold tracking-[0.16em] uppercase">
              {title}
            </span>
          )}
          {meta && (
            <span className="truncate text-[11px] text-muted-foreground">
              {meta}
            </span>
          )}
          {actions && (
            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              {actions}
            </div>
          )}
        </div>
      )}
      <div className={cn("min-h-0 flex-1", bodyClassName)}>{children}</div>
    </Card>
  )
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  size = "xs",
  variant = "outline",
  className,
  copyKey = "default",
  disabled,
}: {
  value: string
  label?: string
  copiedLabel?: string
  size?: "xs" | "sm" | "default" | "icon-xs" | "icon-sm"
  variant?: "outline" | "secondary" | "ghost" | "default"
  className?: string
  copyKey?: string
  disabled?: boolean
}) {
  const { copied, copy } = useCopy()
  const active = copied === copyKey
  const iconOnly = size === "icon-xs" || size === "icon-sm"

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={() => copy(value, copyKey)}
      disabled={disabled || !value}
      aria-label={active ? copiedLabel : label}
      title={active ? copiedLabel : label}
    >
      {active ? <Check /> : <Copy />}
      {!iconOnly && (active ? copiedLabel : label)}
    </Button>
  )
}

export function ResetButton({
  onClick,
  disabled,
  label = "Reset",
}: {
  onClick: () => void
  disabled?: boolean
  label?: string
}) {
  return (
    <Button
      variant="ghost"
      size="xs"
      className="text-muted-foreground"
      onClick={onClick}
      disabled={disabled}
    >
      <RotateCcw />
      {label}
    </Button>
  )
}

/* ------------------------------------------------------------------ */
/* Controls                                                            */
/* ------------------------------------------------------------------ */

export type SegmentOption<T extends string> = {
  value: T
  label: React.ReactNode
  title?: string
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T
  onChange: (value: T) => void
  options: readonly SegmentOption<T>[]
  label: string
  className?: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex flex-wrap items-center gap-1", className)}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            title={option.title}
            onClick={() => onChange(option.value)}
            className={cn(
              "cursor-pointer rounded-md border px-2.5 py-1 text-[11px] leading-5 font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-muted/40 text-foreground/80 hover:bg-muted hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export function Field({
  label,
  hint,
  children,
  className,
  htmlFor,
}: {
  label: React.ReactNode
  hint?: React.ReactNode
  children: React.ReactNode
  className?: string
  htmlFor?: string
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase"
        >
          {label}
        </label>
        {hint != null && (
          <span className="text-[10px] text-muted-foreground tabular-nums">
            {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  )
}

export function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  suffix,
  onChange,
  ariaLabel,
}: {
  label: React.ReactNode
  value: number
  min: number
  max: number
  step?: number
  suffix?: string
  onChange: (value: number) => void
  ariaLabel?: string
}) {
  const [draft, setDraft] = React.useState<string | null>(null)

  const clampValue = (next: number) =>
    Math.min(max, Math.max(min, next))

  const commit = (raw: string) => {
    const next = Number(raw)
    if (Number.isFinite(next)) onChange(clampValue(next))
    setDraft(null)
  }

  return (
    <div className="min-w-0 space-y-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
          {label}
        </span>
        <div className="flex items-center gap-1">
          <Input
            type="number"
            inputMode="decimal"
            min={min}
            max={max}
            step={step}
            value={draft ?? String(value)}
            aria-label={`${ariaLabel ?? label} value`}
            onChange={(event) => {
              setDraft(event.target.value)
              if (event.target.value.trim() === "") return
              const next = Number(event.target.value)
              if (Number.isFinite(next)) onChange(clampValue(next))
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
            className="h-6 w-[62px] rounded-md px-1 text-right font-mono text-[11px] tabular-nums md:text-[11px]"
          />
          {suffix && (
            <span className="w-6 text-[10px] text-muted-foreground">
              {suffix}
            </span>
          )}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={ariaLabel ?? String(label)}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-4 w-full cursor-pointer accent-primary"
      />
    </div>
  )
}

export function ColorField({
  value,
  onChange,
  label = "Color",
  ariaLabel,
  className,
}: {
  value: string
  onChange: (value: string) => void
  label?: React.ReactNode
  ariaLabel?: string
  className?: string
}) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const name = ariaLabel ?? (typeof label === "string" ? label : "Color")

  const commit = (raw: string) => {
    const hex = normalizeHex(raw)
    if (hex) onChange(hex)
    setDraft(null)
  }

  return (
    <div className={cn("flex min-w-0 items-center gap-2", className)}>
      <label className="relative size-6 shrink-0 cursor-pointer overflow-hidden rounded-md border border-input shadow-xs focus-within:ring-2 focus-within:ring-ring/50">
        <span
          aria-hidden
          className="absolute inset-0 ring-1 ring-foreground/20 ring-inset"
          style={{ backgroundColor: value }}
        />
        <input
          type="color"
          value={normalizeHex(value) ?? "#000000"}
          onChange={(event) => onChange(event.target.value)}
          aria-label={`${name} picker`}
          className="absolute inset-0 size-8 cursor-pointer opacity-0"
        />
      </label>
      <Input
        value={draft ?? value}
        maxLength={7}
        spellCheck={false}
        aria-label={`${name} hex value`}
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
        className="h-7 w-[92px] rounded-md px-1.5 font-mono text-[11px] uppercase md:text-[11px]"
      />
    </div>
  )
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  className,
  id,
}: {
  label: React.ReactNode
  value: string
  onChange: (value: string) => void
  options: readonly { value: string; label: string }[]
  className?: string
  id?: string
}) {
  return (
    <Field label={label} htmlFor={id} className={className}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2 text-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  )
}

/* ------------------------------------------------------------------ */
/* Output                                                              */
/* ------------------------------------------------------------------ */

export const codeAreaClass =
  "thin-scrollbar min-h-0 flex-1 resize-none rounded-none border-0 bg-transparent px-3 py-2.5 font-mono text-[12px] leading-relaxed shadow-none focus-visible:border-0 focus-visible:ring-0 md:text-[12px] dark:bg-transparent"

export const PANE_HEIGHT = "h-[clamp(320px,calc(100svh-19rem),680px)]"

export function CodeOutput({
  value,
  placeholder = "Nothing to show yet",
  className,
  maxHeight = "max-h-72",
}: {
  value: string
  placeholder?: string
  className?: string
  maxHeight?: string
}) {
  return (
    <pre
      className={cn(
        "thin-scrollbar overflow-auto rounded-md border border-border/60 bg-muted/40 p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words text-foreground/90",
        maxHeight,
        className
      )}
    >
      {value || (
        <span className="text-muted-foreground">{placeholder}</span>
      )}
    </pre>
  )
}

export function ErrorText({ children }: { children?: React.ReactNode }) {
  if (!children) return null
  return (
    <p
      role="alert"
      className="rounded-md border border-destructive/30 bg-destructive/10 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-destructive"
    >
      {children}
    </p>
  )
}

export function Stat({
  label,
  value,
}: {
  label: React.ReactNode
  value: React.ReactNode
}) {
  return (
    <div className="min-w-0 rounded-md border border-border/60 bg-muted/30 px-2.5 py-2">
      <div className="text-[9px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
        {label}
      </div>
      <div className="mt-0.5 truncate font-mono text-[12px] text-foreground tabular-nums">
        {value}
      </div>
    </div>
  )
}
