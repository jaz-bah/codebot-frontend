"use client"

import * as React from "react"
import { RefreshCw, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  CopyButton,
  RangeField,
  Stat,
  ToolHeader,
  ToolPanel,
} from "@/components/dev-tools/tool-ui"
import {
  DEFAULT_UUID_OPTIONS,
  SAMPLE_UUIDS,
  formatUuid,
  generateUuids,
  type UuidOptions,
} from "@/utils/uuid"

export function UuidTool() {
  const [count, setCount] = React.useState(5)
  const [options, setOptions] = React.useState<UuidOptions>(DEFAULT_UUID_OPTIONS)
  const [uuids, setUuids] = React.useState<string[]>([...SAMPLE_UUIDS])

  const display = uuids.map((uuid) => formatUuid(uuid, options))
  const joined = display.join("\n")

  const generate = () => {
    setUuids(
      generateUuids(count, { uppercase: false, hyphens: true, braces: false })
    )
  }

  const update = <K extends keyof UuidOptions>(
    key: K,
    value: UuidOptions[K]
  ) => setOptions((current) => ({ ...current, [key]: value }))

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="uuid"
        actions={
          <Button size="xs" onClick={generate} className="gap-1.5">
            <RefreshCw />
            Generate
          </Button>
        }
      />

      <ToolPanel title="Options">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3 p-3">
          <div className="w-52">
            <RangeField
              label="How many"
              value={count}
              min={1}
              max={100}
              onChange={setCount}
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-1">
            <label className="flex cursor-pointer items-center gap-2 text-[11px] text-foreground/80">
              <input
                type="checkbox"
                checked={options.uppercase}
                onChange={(event) => update("uppercase", event.target.checked)}
                className="size-3.5 accent-primary"
              />
              Uppercase
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[11px] text-foreground/80">
              <input
                type="checkbox"
                checked={options.hyphens}
                onChange={(event) => update("hyphens", event.target.checked)}
                className="size-3.5 accent-primary"
              />
              Hyphens
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[11px] text-foreground/80">
              <input
                type="checkbox"
                checked={options.braces}
                onChange={(event) => update("braces", event.target.checked)}
                className="size-3.5 accent-primary"
              />
              Braces
            </label>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setUuids([])}
              disabled={uuids.length === 0}
            >
              <Trash2 />
              Clear
            </Button>
            <CopyButton
              value={joined}
              label="Copy all"
              copyKey="uuid-all"
              variant="secondary"
            />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="UUIDs"
        meta={`${display.length} generated · v4`}
      >
        <div className="grid grid-cols-3 gap-2 border-b p-3">
          <Stat label="Count" value={display.length} />
          <Stat label="Version" value="4 (random)" />
          <Stat label="Format" value={options.braces ? "braced" : options.hyphens ? "canonical" : "compact"} />
        </div>
        <div className="thin-scrollbar max-h-[520px] divide-y overflow-auto">
          {display.length === 0 ? (
            <p className="p-3 text-[11px] text-muted-foreground">
              Press Generate to create UUIDs.
            </p>
          ) : (
            display.map((uuid, index) => (
              <div
                key={`${uuid}-${index}`}
                className="flex items-center gap-2 px-3 py-2"
              >
                <span className="w-6 shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
                  {index + 1}
                </span>
                <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-foreground/90">
                  {uuid}
                </code>
                <CopyButton
                  value={uuid}
                  label="Copy"
                  copyKey={`uuid-${index}`}
                  size="icon-xs"
                  variant="ghost"
                />
              </div>
            ))
          )}
        </div>
      </ToolPanel>
    </div>
  )
}
