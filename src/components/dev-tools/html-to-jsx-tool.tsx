"use client"

import * as React from "react"
import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  PANE_HEIGHT,
  ToolHeader,
  ToolPanel,
  codeAreaClass,
} from "@/components/dev-tools/tool-ui"
import { htmlToJsx } from "@/utils/html-to-jsx"

const SAMPLE = `<div class="card" data-id="42">
  <!-- profile card -->
  <label for="name">Name</label>
  <input id="name" type="text" disabled>
  <img src="avatar.png" alt="Avatar" class="avatar">
  <p style="color: red; font-size: 14px; margin-top: 8px">
    Tom &amp; Jerry&nbsp;are here
  </p>
  <a href="/profile" target="_blank" rel="noopener">View profile</a>
</div>`

export function HtmlToJsxTool() {
  const [input, setInput] = React.useState(SAMPLE)
  const output = React.useMemo(() => htmlToJsx(input), [input])

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="html-to-jsx"
        actions={
          <>
            <Button variant="ghost" size="xs" onClick={() => setInput(SAMPLE)}>
              Load example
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
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <ToolPanel
          title="HTML"
          meta={`${input.length} chars`}
          className={PANE_HEIGHT}
          bodyClassName="flex min-h-0 flex-col"
        >
          <Textarea
            value={input}
            spellCheck={false}
            aria-label="HTML input"
            placeholder="Paste HTML markup here…"
            onChange={(event) => setInput(event.target.value)}
            className={codeAreaClass}
          />
        </ToolPanel>

        <ToolPanel
          title="JSX"
          meta={output ? "Converted" : "Waiting for HTML"}
          className={PANE_HEIGHT}
          bodyClassName="flex min-h-0 flex-col"
          actions={
            <>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setInput(output)}
                disabled={!output}
              >
                Use as input
              </Button>
              <CopyButton value={output} copyKey="jsx-output" />
            </>
          }
        >
          <Textarea
            value={output}
            readOnly
            spellCheck={false}
            aria-label="JSX output"
            placeholder="Converted JSX appears here…"
            className={codeAreaClass}
          />
          <div className="border-t px-3 py-2 text-[10px] text-muted-foreground">
            Converts class/for and common DOM/SVG attributes, inline styles,
            void tags and comments. Review event handlers and custom components
            before shipping.
          </div>
        </ToolPanel>
      </div>
    </div>
  )
}
