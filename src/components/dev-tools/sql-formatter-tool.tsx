"use client"

import * as React from "react"
import { Trash2 } from "lucide-react"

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
  formatSql,
  minifySql,
  type SqlKeywordCase,
} from "@/utils/sql-formatter"

const SAMPLE = `select u.id, u.name, count(o.id) as orders, sum(o.total) as revenue from users u left join orders o on o.user_id = u.id where u.created_at >= '2025-01-01' and u.active = true group by u.id, u.name having count(o.id) > 2 order by revenue desc limit 20;`

export function SqlFormatterTool() {
  const [input, setInput] = React.useState(SAMPLE)
  const [keywordCase, setKeywordCase] = React.useState<SqlKeywordCase>("upper")
  const [indent, setIndent] = React.useState(2)
  const [mode, setMode] = React.useState<"format" | "minify">("format")

  const result = React.useMemo(() => {
    if (mode === "minify") return minifySql(input, keywordCase)
    return formatSql(input, { keywordCase, indent })
  }, [input, keywordCase, indent, mode])

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader id="sql-formatter" />

      <ToolPanel
        title="Options"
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
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 p-3">
          <Segmented
            label="Action"
            value={mode}
            onChange={setMode}
            options={[
              { value: "format", label: "Format" },
              { value: "minify", label: "Minify" },
            ]}
          />
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Keywords
            </span>
            <Segmented
              label="Keyword case"
              value={keywordCase}
              onChange={setKeywordCase}
              options={[
                { value: "upper", label: "UPPER" },
                { value: "lower", label: "lower" },
                { value: "preserve", label: "Preserve" },
              ]}
            />
          </div>
          {mode === "format" && (
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                Indent
              </span>
              <Segmented
                label="Indentation"
                value={String(indent)}
                onChange={(value) => setIndent(Number(value))}
                options={[
                  { value: "2", label: "2" },
                  { value: "4", label: "4" },
                ]}
              />
            </div>
          )}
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
            aria-label="SQL input"
            placeholder="Paste a SQL query here…"
            onChange={(event) => setInput(event.target.value)}
            className={codeAreaClass}
          />
        </ToolPanel>

        <ToolPanel
          title="Output"
          meta={`${result.output.length} chars`}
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
              <CopyButton value={result.output} copyKey="sql-output" />
            </>
          }
        >
          <Textarea
            value={result.output}
            readOnly
            spellCheck={false}
            aria-label="Formatted SQL output"
            placeholder="Formatted SQL appears here…"
            className={codeAreaClass}
          />
          {result.error && (
            <div className="border-t p-2">
              <ErrorText>{result.error}</ErrorText>
            </div>
          )}
          <div className="grid grid-cols-3 gap-2 border-t p-2">
            <Stat label="Mode" value={mode} />
            <Stat label="Keywords" value={keywordCase} />
            <Stat label="Characters" value={result.output.length.toLocaleString()} />
          </div>
        </ToolPanel>
      </div>
    </div>
  )
}
