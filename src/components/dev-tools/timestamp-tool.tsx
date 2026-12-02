"use client"

import * as React from "react"
import { Clock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  CopyButton,
  ErrorText,
  ResetButton,
  Segmented,
  ToolHeader,
  ToolPanel,
} from "@/components/dev-tools/tool-ui"
import { useClientNow } from "@/hooks/use-client-now"
import {
  describeTimestamp,
  parseDateInput,
  parseTimestamp,
  type TimestampParts,
  type TimestampUnit,
} from "@/utils/timestamp"

const DEFAULT_TIMESTAMP = "1735689600"
const DEFAULT_DATE = "2025-01-01T00:00:00Z"

const ROWS: { key: keyof TimestampParts; label: string }[] = [
  { key: "seconds", label: "Unix seconds" },
  { key: "milliseconds", label: "Unix milliseconds" },
  { key: "iso", label: "ISO 8601" },
  { key: "utc", label: "UTC" },
  { key: "local", label: "Local time" },
  { key: "relative", label: "Relative" },
]

export function TimestampTool() {
  const [mode, setMode] = React.useState<"timestamp" | "date">("timestamp")
  const [unit, setUnit] = React.useState<TimestampUnit>("seconds")
  const [input, setInput] = React.useState(DEFAULT_TIMESTAMP)
  const now = useClientNow()
  const mounted = now > 0

  const parsed = React.useMemo(() => {
    return mode === "timestamp"
      ? parseTimestamp(input, unit)
      : parseDateInput(input)
  }, [mode, input, unit])

  const parts = parsed.date ? describeTimestamp(parsed.date, now) : null

  const switchMode = (next: "timestamp" | "date") => {
    setMode(next)
    setInput(next === "timestamp" ? DEFAULT_TIMESTAMP : DEFAULT_DATE)
  }

  const useNow = () => {
    const current = Date.now()
    if (mode === "timestamp") {
      setInput(
        String(unit === "seconds" ? Math.floor(current / 1000) : current)
      )
    } else {
      setInput(new Date(current).toISOString())
    }
  }

  const copyValue = (key: keyof TimestampParts): string => {
    if (!parts) return ""
    if (key === "local" || key === "relative") {
      return mounted ? String(parts[key]) : ""
    }
    return String(parts[key])
  }

  const reset = () => {
    setMode("timestamp")
    setUnit("seconds")
    setInput(DEFAULT_TIMESTAMP)
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="timestamp"
        actions={
          <>
            <ResetButton onClick={reset} />
            <Button variant="outline" size="xs" onClick={useNow} className="gap-1.5">
              <Clock />
              Use current time
            </Button>
          </>
        }
      />

      <ToolPanel title="Input">
        <div className="space-y-3 p-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Segmented
              label="Input type"
              value={mode}
              onChange={switchMode}
              options={[
                { value: "timestamp", label: "Timestamp" },
                { value: "date", label: "Date string" },
              ]}
            />
            {mode === "timestamp" && (
              <Segmented
                label="Timestamp unit"
                value={unit}
                onChange={setUnit}
                options={[
                  { value: "seconds", label: "Seconds" },
                  { value: "milliseconds", label: "Milliseconds" },
                ]}
              />
            )}
          </div>
          <Input
            value={input}
            spellCheck={false}
            aria-label={mode === "timestamp" ? "Unix timestamp" : "Date string"}
            aria-invalid={Boolean(parsed.error)}
            placeholder={
              mode === "timestamp"
                ? "e.g. 1735689600"
                : "e.g. 2025-01-01T00:00:00Z"
            }
            onChange={(event) => setInput(event.target.value)}
            className="font-mono text-[12px] md:text-[12px]"
          />
          <ErrorText>{parsed.error}</ErrorText>
          <p className="text-[10px] text-muted-foreground">
            Dates are interpreted in your browser&apos;s local timezone unless
            an offset is included.
          </p>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Converted"
        meta={parsed.date ? (mounted ? parts?.relative : "calculating…") : "No valid input"}
      >
        <div className="divide-y">
          {ROWS.map((row) => {
            const value =
              row.key === "local" || row.key === "relative"
                ? mounted
                  ? String(parts?.[row.key] ?? "—")
                  : "—"
                : String(parts?.[row.key] ?? "—")
            return (
              <div
                key={row.key}
                className="flex flex-wrap items-center gap-2 px-3 py-2"
              >
                <span className="w-36 shrink-0 text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                  {row.label}
                </span>
                <code className="min-w-0 flex-1 font-mono text-[11px] break-all text-foreground/90">
                  {value}
                </code>
                <CopyButton
                  value={copyValue(row.key)}
                  label="Copy"
                  copyKey={row.key}
                  size="icon-xs"
                  variant="ghost"
                  disabled={!parts || !copyValue(row.key)}
                />
              </div>
            )
          })}
        </div>
      </ToolPanel>

      <ToolPanel title="Live clock" meta="Updates every second">
        <div className="grid gap-2 p-3 sm:grid-cols-3">
          <div className="rounded-md border border-border/60 bg-muted/30 px-2.5 py-2">
            <div className="text-[9px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Unix seconds
            </div>
            <div className="mt-0.5 font-mono text-[13px] tabular-nums">
              {mounted ? Math.floor(now / 1000) : "—"}
            </div>
          </div>
          <div className="rounded-md border border-border/60 bg-muted/30 px-2.5 py-2">
            <div className="text-[9px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Unix milliseconds
            </div>
            <div className="mt-0.5 font-mono text-[13px] tabular-nums">
              {mounted ? now : "—"}
            </div>
          </div>
          <div className="rounded-md border border-border/60 bg-muted/30 px-2.5 py-2">
            <div className="text-[9px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              ISO 8601
            </div>
            <div className="mt-0.5 truncate font-mono text-[11px]">
              {mounted ? new Date(now).toISOString() : "—"}
            </div>
          </div>
        </div>
      </ToolPanel>
    </div>
  )
}
