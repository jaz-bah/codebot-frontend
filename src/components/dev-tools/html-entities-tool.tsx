"use client"

import * as React from "react"
import { ArrowLeftRight, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  PANE_HEIGHT,
  Segmented,
  ToolHeader,
  ToolPanel,
  codeAreaClass,
} from "@/components/dev-tools/tool-ui"
import { useCopy } from "@/hooks/use-copy"
import {
  ENTITY_REFERENCE,
  decodeEntities,
  encodeEntities,
} from "@/utils/html-entities"

const SAMPLE =
  '<div class="card">Tom & Jerry\'s "quotes" — © 2026 · 5 > 3</div>'

export function HtmlEntitiesTool() {
  const [input, setInput] = React.useState(SAMPLE)
  const [mode, setMode] = React.useState<"encode" | "decode">("encode")
  const [allNonAscii, setAllNonAscii] = React.useState(false)

  const output = React.useMemo(() => {
    if (!input) return ""
    return mode === "encode"
      ? encodeEntities(input, allNonAscii)
      : decodeEntities(input)
  }, [input, mode, allNonAscii])

  const { copied, copy } = useCopy()

  const swap = () => {
    if (!output) return
    setInput(output)
    setMode((current) => (current === "encode" ? "decode" : "encode"))
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader id="html-entities" />

      <ToolPanel
        title="Settings"
        actions={
          <>
            <Button
              variant="ghost"
              size="xs"
              onClick={swap}
              disabled={!output}
            >
              <ArrowLeftRight />
              Swap
            </Button>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setInput("")}
              disabled={!input}
            >
              <Trash2 />
              Clear
            </Button>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 p-3">
          <Segmented
            label="Entity conversion mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: "encode", label: "Encode" },
              { value: "decode", label: "Decode" },
            ]}
          />
          <label className="flex cursor-pointer items-center gap-2 text-[11px] text-foreground/80">
            <input
              type="checkbox"
              checked={allNonAscii}
              disabled={mode === "decode"}
              onChange={(event) => setAllNonAscii(event.target.checked)}
              className="size-3.5 accent-primary"
            />
            Encode all non-ASCII as numeric entities
          </label>
        </div>
      </ToolPanel>

      <div className="grid gap-3 lg:grid-cols-2">
        <ToolPanel
          title="Input"
          meta={`${input.length} chars`}
          className={PANE_HEIGHT}
          bodyClassName="flex min-h-0 flex-col"
        >
          <Textarea
            value={input}
            spellCheck={false}
            aria-label="Input"
            placeholder="Paste HTML or text with entities…"
            onChange={(event) => setInput(event.target.value)}
            className={codeAreaClass}
          />
        </ToolPanel>

        <ToolPanel
          title="Output"
          meta={mode === "encode" ? "Entities" : "Decoded text"}
          className={PANE_HEIGHT}
          bodyClassName="flex min-h-0 flex-col"
          actions={<CopyButton value={output} copyKey="entity-output" />}
        >
          <Textarea
            value={output}
            readOnly
            spellCheck={false}
            aria-label="Output"
            placeholder="The converted value appears here…"
            className={codeAreaClass}
          />
        </ToolPanel>
      </div>

      <ToolPanel title="Entity reference">
        <div className="flex flex-wrap gap-1.5 p-3">
          {ENTITY_REFERENCE.map((item) => (
            <button
              key={item.entity}
              type="button"
              title={`Copy ${item.entity} (${item.name})`}
              onClick={() => copy(item.entity, item.entity)}
              className="flex cursor-pointer items-center gap-1.5 rounded-md border border-border/70 bg-muted/30 px-2 py-1 font-mono text-[10px] transition-colors hover:bg-muted"
            >
              <span className="text-foreground/90">{item.entity}</span>
              <span aria-hidden className="text-muted-foreground">
                {item.char}
              </span>
              <span className="text-muted-foreground">
                {copied === item.entity ? "copied" : ""}
              </span>
            </button>
          ))}
        </div>
      </ToolPanel>
    </div>
  )
}
