"use client"

import * as React from "react"
import { ArrowLeftRight, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  ErrorText,
  PANE_HEIGHT,
  Segmented,
  ToolHeader,
  ToolPanel,
  codeAreaClass,
} from "@/components/dev-tools/tool-ui"
import { transformUrl, type UrlMode, type UrlScope } from "@/utils/url-codec"
import { cn } from "cn"

const SAMPLE =
  "https://example.com/search?q=hello world&tag=css & css grid&lang=en"

export function UrlEncoderTool() {
  const [input, setInput] = React.useState(SAMPLE)
  const [mode, setMode] = React.useState<UrlMode>("encode")
  const [scope, setScope] = React.useState<UrlScope>("component")
  const [form, setForm] = React.useState(false)

  const result = React.useMemo(
    () => transformUrl(input, mode, scope, form),
    [input, mode, scope, form]
  )

  const clear = () => setInput("")

  const swap = () => {
    if (!result.output) return
    setInput(result.output)
    setMode((current) => (current === "encode" ? "decode" : "encode"))
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader id="url-encoder" />

      <ToolPanel
        title="Settings"
        actions={
          <>
            <Button
              variant="ghost"
              size="xs"
              onClick={swap}
              disabled={!result.output}
            >
              <ArrowLeftRight />
              Swap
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
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Mode
            </span>
            <Segmented
              label="Conversion mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: "encode", label: "Encode" },
                { value: "decode", label: "Decode" },
              ]}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Scope
            </span>
            <Segmented
              label="Encoding scope"
              value={scope}
              onChange={setScope}
              options={[
                {
                  value: "component",
                  label: "Component",
                  title: "encodeURIComponent — escapes / ? & = : @",
                },
                {
                  value: "uri",
                  label: "Full URI",
                  title: "encodeURI — keeps URL delimiters intact",
                },
              ]}
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-[11px] text-foreground/80">
            <input
              type="checkbox"
              checked={form}
              onChange={(event) => setForm(event.target.checked)}
              className="size-3.5 accent-primary"
            />
            Form encoding (+ for spaces)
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
            placeholder="Paste a URL, query string or text to encode…"
            onChange={(event) => setInput(event.target.value)}
            className={codeAreaClass}
          />
        </ToolPanel>

        <ToolPanel
          title="Output"
          meta={mode === "encode" ? "Encoded" : "Decoded"}
          className={PANE_HEIGHT}
          bodyClassName="flex min-h-0 flex-col"
          actions={
            <CopyButton
              value={result.output}
              label="Copy"
              copyKey="url-output"
            />
          }
        >
          <Textarea
            value={result.output}
            readOnly
            spellCheck={false}
            aria-label="Output"
            placeholder="The converted value appears here…"
            className={cn(codeAreaClass, "break-all")}
          />
          {result.error && (
            <div className="border-t p-2">
              <ErrorText>{result.error}</ErrorText>
            </div>
          )}
        </ToolPanel>
      </div>
    </div>
  )
}
