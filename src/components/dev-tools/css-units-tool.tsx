"use client"

import * as React from "react"

import { Input } from "@/components/ui/input"
import {
  CopyButton,
  Field,
  ResetButton,
  SelectField,
  ToolHeader,
  ToolPanel,
} from "@/components/dev-tools/tool-ui"
import {
  CSS_UNITS,
  DEFAULT_UNIT_CONTEXT,
  convertUnit,
  formatUnitValue,
  type CssUnit,
  type UnitContext,
} from "@/utils/css-units"

export function CssUnitsTool() {
  const [value, setValue] = React.useState("16")
  const [from, setFrom] = React.useState<CssUnit>("px")
  const [context, setContext] = React.useState<UnitContext>(DEFAULT_UNIT_CONTEXT)

  const numeric = Number(value)
  const valid = Number.isFinite(numeric)
  const converted = valid ? convertUnit(numeric, from, context) : null

  const updateContext = (key: keyof UnitContext, raw: string) => {
    const next = Number(raw)
    setContext((current) => ({
      ...current,
      [key]: Number.isFinite(next) && next > 0 ? next : 0,
    }))
  }

  const reset = () => {
    setValue("16")
    setFrom("px")
    setContext(DEFAULT_UNIT_CONTEXT)
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="css-units"
        actions={<ResetButton onClick={reset} />}
      />

      <div className="grid items-start gap-3 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-3">
          <ToolPanel title="Value">
            <div className="space-y-3 p-3">
              <Field label="Amount" hint={valid ? "" : "Enter a number"}>
                <Input
                  type="number"
                  inputMode="decimal"
                  value={value}
                  aria-label="Value to convert"
                  aria-invalid={!valid}
                  onChange={(event) => setValue(event.target.value)}
                  className="font-mono text-[12px] md:text-[12px]"
                />
              </Field>
              <SelectField
                label="From unit"
                value={from}
                onChange={(next) => setFrom(next as CssUnit)}
                options={CSS_UNITS}
              />
            </div>
          </ToolPanel>

          <ToolPanel title="Context">
            <div className="grid grid-cols-2 gap-3 p-3">
              <Field label="Root font" hint="px">
                <Input
                  type="number"
                  min={1}
                  value={context.rootFontSize}
                  onChange={(event) => updateContext("rootFontSize", event.target.value)}
                  className="font-mono text-[11px] md:text-[11px]"
                />
              </Field>
              <Field label="Parent size" hint="px">
                <Input
                  type="number"
                  min={1}
                  value={context.parentSize}
                  onChange={(event) => updateContext("parentSize", event.target.value)}
                  className="font-mono text-[11px] md:text-[11px]"
                />
              </Field>
              <Field label="Viewport width" hint="px">
                <Input
                  type="number"
                  min={1}
                  value={context.viewportWidth}
                  onChange={(event) => updateContext("viewportWidth", event.target.value)}
                  className="font-mono text-[11px] md:text-[11px]"
                />
              </Field>
              <Field label="Viewport height" hint="px">
                <Input
                  type="number"
                  min={1}
                  value={context.viewportHeight}
                  onChange={(event) => updateContext("viewportHeight", event.target.value)}
                  className="font-mono text-[11px] md:text-[11px]"
                />
              </Field>
            </div>
            <p className="border-t px-3 py-2 text-[10px] text-muted-foreground">
              rem/em use the root font size; % uses the parent size; vw/vh use
              the viewport. 1in = 96px.
            </p>
          </ToolPanel>
        </div>

        <ToolPanel
          title="Conversions"
          meta={valid ? `${formatUnitValue(numeric)}${from}` : "Invalid value"}
          actions={
            <CopyButton
              value={
                converted
                  ? CSS_UNITS.map(
                      (unit) =>
                        `${formatUnitValue(converted[unit.value])}${unit.value}`
                    ).join("\n")
                  : ""
              }
              label="Copy all"
              copyKey="units-all"
              disabled={!converted}
            />
          }
        >
          <div className="divide-y">
            {CSS_UNITS.map((unit) => {
              const output = converted ? converted[unit.value] : null
              const text =
                output === null ? "—" : `${formatUnitValue(output)}${unit.value}`
              return (
                <div
                  key={unit.value}
                  className="flex items-center gap-2 px-3 py-2"
                >
                  <span className="w-10 shrink-0 rounded border border-border/70 bg-muted/50 px-1.5 py-px text-center font-mono text-[10px] text-muted-foreground">
                    {unit.value}
                  </span>
                  <span className="min-w-0 flex-1 text-[11px] text-muted-foreground">
                    {unit.label.split(" — ")[1]}
                  </span>
                  <code className="font-mono text-[12px] text-foreground tabular-nums">
                    {text}
                  </code>
                  <CopyButton
                    value={output === null ? "" : String(output)}
                    label="Copy"
                    copyKey={`unit-${unit.value}`}
                    size="icon-xs"
                    variant="ghost"
                    disabled={output === null}
                  />
                </div>
              )
            })}
          </div>
        </ToolPanel>
      </div>
    </div>
  )
}
