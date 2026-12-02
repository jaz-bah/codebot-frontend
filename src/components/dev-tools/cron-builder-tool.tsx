"use client"

import * as React from "react"
import { RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  CopyButton,
  ErrorText,
  Field,
  ToolHeader,
  ToolPanel,
} from "@/components/dev-tools/tool-ui"
import { useClientNow } from "@/hooks/use-client-now"
import {
  CRON_FIELD_HINTS,
  CRON_PRESETS,
  DEFAULT_CRON_FIELDS,
  cronExpression,
  describeCron,
  nextCronRuns,
  validateCron,
  type CronFields,
} from "@/utils/cron"

const FIELD_LABELS: { key: keyof CronFields; label: string }[] = [
  { key: "minute", label: "Minute" },
  { key: "hour", label: "Hour" },
  { key: "dayOfMonth", label: "Day of month" },
  { key: "month", label: "Month" },
  { key: "dayOfWeek", label: "Day of week" },
]

export function CronBuilderTool() {
  const [fields, setFields] = React.useState<CronFields>(DEFAULT_CRON_FIELDS)
  const now = useClientNow()
  const mounted = now > 0

  const error = validateCron(fields)
  const expression = cronExpression(fields)
  const description = describeCron(fields)
  const runs = React.useMemo(
    () => (error || !mounted ? [] : nextCronRuns(fields, now, 5)),
    [fields, error, mounted, now]
  )

  const update = (key: keyof CronFields, value: string) =>
    setFields((current) => ({ ...current, [key]: value }))

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="cron-builder"
        actions={
          <Button
            variant="ghost"
            size="xs"
            onClick={() => setFields(DEFAULT_CRON_FIELDS)}
          >
            <RotateCcw />
            Reset
          </Button>
        }
      />

      <div className="grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="flex min-w-0 flex-col gap-3">
          <ToolPanel title="Schedule fields">
            <div className="grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-3">
              {FIELD_LABELS.map((field) => (
                <Field
                  key={field.key}
                  label={field.label}
                  hint={CRON_FIELD_HINTS[field.key]}
                >
                  <Input
                    value={fields[field.key]}
                    spellCheck={false}
                    aria-label={field.label}
                    aria-invalid={Boolean(error)}
                    onChange={(event) => update(field.key, event.target.value)}
                    className="font-mono text-[12px] md:text-[12px]"
                  />
                </Field>
              ))}
            </div>
            <div className="space-y-2 border-t p-3">
              <span className="text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                Presets
              </span>
              <div className="flex flex-wrap gap-1">
                {CRON_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setFields({ ...preset.fields })}
                    className="cursor-pointer rounded-md border border-border bg-muted/40 px-2 py-1 text-[11px] text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="border-t p-3">
              <ErrorText>{error}</ErrorText>
            </div>
          </ToolPanel>

          <ToolPanel title="Expression">
            <div className="flex flex-wrap items-center gap-2 p-3">
              <code className="min-w-0 flex-1 rounded-md border border-border/60 bg-muted/40 px-3 py-2 font-mono text-[13px] break-all text-foreground">
                {expression}
              </code>
              <CopyButton
                value={expression}
                label="Copy"
                copyKey="cron-expression"
                variant="secondary"
              />
            </div>
          </ToolPanel>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <ToolPanel title="Description">
            <p className="p-3 text-[12px] leading-relaxed text-foreground/90">
              {description}
            </p>
            <p className="border-t px-3 py-2 text-[10px] text-muted-foreground">
              Five fields: minute, hour, day of month, month, day of week.
            </p>
          </ToolPanel>

          <ToolPanel title="Next runs" meta={mounted ? "Local time" : "calculating…"}>
            <div className="divide-y">
              {!mounted ? (
                <p className="p-3 text-[11px] text-muted-foreground">
                  Calculating the next five runs…
                </p>
              ) : error ? (
                <p className="p-3 text-[11px] text-muted-foreground">
                  Fix the fields to see upcoming runs.
                </p>
              ) : runs.length === 0 ? (
                <p className="p-3 text-[11px] text-muted-foreground">
                  No runs found in the next two years.
                </p>
              ) : (
                runs.map((run, index) => (
                  <div
                    key={`${run.getTime()}-${index}`}
                    className="flex items-center gap-2 px-3 py-2"
                  >
                    <span className="w-5 shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 font-mono text-[11px] text-foreground/90">
                      {run.toLocaleString()}
                    </span>
                    <CopyButton
                      value={run.toISOString()}
                      label="Copy ISO"
                      copyKey={`cron-run-${index}`}
                      size="icon-xs"
                      variant="ghost"
                    />
                  </div>
                ))
              )}
            </div>
          </ToolPanel>
        </div>
      </div>
    </div>
  )
}
