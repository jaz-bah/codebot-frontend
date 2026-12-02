"use client"

import * as React from "react"
import { RefreshCw, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  RangeField,
  Segmented,
  ToolHeader,
  ToolPanel,
  codeAreaClass,
} from "@/components/dev-tools/tool-ui"
import {
  generateLorem,
  loremToHtml,
  type LoremUnit,
} from "@/utils/lorem-ipsum"

const DEFAULT_OUTPUT = `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.

Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.`

export function LoremIpsumTool() {
  const [unit, setUnit] = React.useState<LoremUnit>("paragraphs")
  const [count, setCount] = React.useState(3)
  const [startWithLorem, setStartWithLorem] = React.useState(true)
  const [html, setHtml] = React.useState(false)
  const [output, setOutput] = React.useState(DEFAULT_OUTPUT)

  const display = html ? loremToHtml(output, unit) : output
  const words = display ? display.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length : 0
  const paragraphs = display
    ? display.split(/<p>|<\/p>|\n{2,}/).filter((part) => part.trim()).length
    : 0

  const generate = () => {
    setOutput(
      generateLorem({ unit, count, startWithLorem, html: false })
    )
  }

  const changeUnit = (next: LoremUnit) => {
    setUnit(next)
    setOutput(generateLorem({ unit: next, count, startWithLorem, html: false }))
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader id="lorem-ipsum" />

      <ToolPanel
        title="Generator"
        actions={
          <>
            <Button variant="ghost" size="xs" onClick={() => setOutput("")} disabled={!output}>
              <Trash2 />
              Clear
            </Button>
            <Button size="xs" onClick={generate} className="gap-1.5">
              <RefreshCw />
              Generate
            </Button>
          </>
        }
      >
        <div className="space-y-3 p-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Segmented
              label="Output unit"
              value={unit}
              onChange={changeUnit}
              options={[
                { value: "paragraphs", label: "Paragraphs" },
                { value: "sentences", label: "Sentences" },
                { value: "words", label: "Words" },
              ]}
            />
            <label className="flex cursor-pointer items-center gap-2 text-[11px] text-foreground/80">
              <input
                type="checkbox"
                checked={startWithLorem}
                onChange={(event) => setStartWithLorem(event.target.checked)}
                className="size-3.5 accent-primary"
              />
              Start with “Lorem ipsum…”
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-[11px] text-foreground/80">
              <input
                type="checkbox"
                checked={html}
                onChange={(event) => setHtml(event.target.checked)}
                className="size-3.5 accent-primary"
              />
              HTML paragraphs
            </label>
          </div>

          <div className="max-w-xs">
            <RangeField
              label={`${unit === "words" ? "Word" : unit === "sentences" ? "Sentence" : "Paragraph"} count`}
              value={count}
              min={1}
              max={unit === "words" ? 200 : 50}
              onChange={setCount}
              ariaLabel="Amount to generate"
            />
          </div>
        </div>
      </ToolPanel>

      <ToolPanel
        title="Output"
        meta={`${words} words · ${paragraphs} ${unit === "paragraphs" ? "paragraphs" : "blocks"}`}
        actions={<CopyButton value={display} copyKey="lorem-output" />}
      >
        <Textarea
          value={display}
          readOnly
          spellCheck={false}
          aria-label="Generated placeholder text"
          placeholder="Press Generate to create placeholder copy…"
          className={`${codeAreaClass} h-[420px] rounded-none border-0`}
        />
      </ToolPanel>
    </div>
  )
}
