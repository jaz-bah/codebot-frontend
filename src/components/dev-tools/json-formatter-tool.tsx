"use client"

import * as React from "react"
import { CheckCircle2, Trash2, TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  ErrorText,
  PANE_HEIGHT,
  Segmented,
  Stat,
  ToolHeader,
  ToolPanel,
  codeAreaClass,
} from "@/components/dev-tools/tool-ui"
import {
  countJsonNodes,
  jsonByteSize,
  processJson,
  type JsonIndent,
} from "@/utils/json-tool"
import { cn } from "cn"

const SAMPLE = `{
  "name": "codebot",
  "version": "1.0.0",
  "private": true,
  "tools": ["json", "regex", "jwt", "svg"],
  "settings": {
    "theme": "dark",
    "beta": false,
    "retries": 3
  }
}`

export function JsonFormatterTool() {
  const [input, setInput] = React.useState(SAMPLE)
  const [indent, setIndent] = React.useState<JsonIndent>("2")
  const [sortKeys, setSortKeys] = React.useState(false)
  const [minify, setMinify] = React.useState(false)

  const deferredInput = React.useDeferredValue(input)
  const result = React.useMemo(
    () => processJson(deferredInput, { indent, sortKeys, minify }),
    [deferredInput, indent, sortKeys, minify]
  )

  const nodeCount = React.useMemo(() => {
    if (result.error || !deferredInput.trim()) return null
    try {
      return countJsonNodes(JSON.parse(deferredInput))
    } catch {
      return null
    }
  }, [deferredInput, result.error])

  const inputBytes = jsonByteSize(input)
  const outputBytes = jsonByteSize(result.output)
  const saving =
    inputBytes > 0 && outputBytes > 0
      ? Math.round(((inputBytes - outputBytes) / inputBytes) * 100)
      : 0

  const clear = () => setInput("")

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader id="json-formatter" />

      <ToolPanel
        title="Formatting"
        actions={
          <>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setInput(SAMPLE)}
            >
              Load example
            </Button>
            <Button
              variant="ghost"
              size="xs"
              onClick={clear}
              disabled={!input}
            >
              <Trash2 />
              Clear
            </Button>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 p-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Indent
            </span>
            <Segmented
              label="Indentation"
              value={indent}
              onChange={setIndent}
              options={[
                { value: "2", label: "2 spaces" },
                { value: "4", label: "4 spaces" },
                { value: "tab", label: "Tab" },
              ]}
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-[11px] text-foreground/80">
            <input
              type="checkbox"
              checked={sortKeys}
              onChange={(event) => setSortKeys(event.target.checked)}
              className="size-3.5 accent-primary"
            />
            Sort object keys
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-[11px] text-foreground/80">
            <input
              type="checkbox"
              checked={minify}
              onChange={(event) => setMinify(event.target.checked)}
              className="size-3.5 accent-primary"
            />
            Minify
          </label>
          <span className="ml-auto inline-flex items-center gap-1.5 text-[11px]">
            {result.error ? (
              <span className="inline-flex items-center gap-1.5 text-destructive">
                <TriangleAlert className="size-3.5" />
                Invalid JSON
              </span>
            ) : input.trim() ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <CheckCircle2 className="size-3.5" />
                Valid JSON
              </span>
            ) : (
              <span className="text-muted-foreground">Waiting for input</span>
            )}
          </span>
        </div>
      </ToolPanel>

      <div className="grid gap-3 lg:grid-cols-2">
        <ToolPanel
          title="Input"
          meta={`${inputBytes.toLocaleString()} bytes`}
          className={PANE_HEIGHT}
          bodyClassName="flex min-h-0 flex-col"
        >
          <Textarea
            value={input}
            spellCheck={false}
            aria-label="JSON input"
            aria-invalid={Boolean(result.error)}
            placeholder='Paste JSON here, e.g. {"hello":"world"}'
            onChange={(event) => setInput(event.target.value)}
            className={codeAreaClass}
          />
          {result.error && (
            <div className="border-t p-2">
              <ErrorText>{result.error}</ErrorText>
            </div>
          )}
        </ToolPanel>

        <ToolPanel
          title="Output"
          meta={
            result.output
              ? `${outputBytes.toLocaleString()} bytes${saving > 0 ? ` · ${saving}% smaller` : ""}`
              : "Formatted JSON"
          }
          className={PANE_HEIGHT}
          bodyClassName="flex min-h-0 flex-col"
          actions={
            <>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setInput(result.output)}
                disabled={!result.output}
              >
                Use as input
              </Button>
              <CopyButton value={result.output} copyKey="json-output" />
            </>
          }
        >
          <Textarea
            value={result.output}
            readOnly
            spellCheck={false}
            aria-label="Formatted JSON output"
            placeholder="Formatted JSON appears here…"
            className={cn(codeAreaClass, "text-[11px]")}
          />
          <div className="grid grid-cols-3 gap-2 border-t p-2">
            <Stat label="Nodes" value={nodeCount ?? "—"} />
            <Stat label="Bytes" value={outputBytes.toLocaleString()} />
            <Stat label="Indent" value={minify ? "minified" : indent === "tab" ? "tab" : `${indent} spaces`} />
          </div>
        </ToolPanel>
      </div>
    </div>
  )
}
