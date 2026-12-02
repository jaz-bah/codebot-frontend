"use client"

import * as React from "react"
import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  ErrorText,
  Stat,
  ToolHeader,
  ToolPanel,
  codeAreaClass,
} from "@/components/dev-tools/tool-ui"
import {
  REGEX_FLAGS,
  highlightMatches,
  testRegex,
} from "@/utils/regex-tester"
import { cn } from "cn"

const SAMPLE_TEXT = `Contact ada@example.com or grace.hopper@navy.mil.
Invalid: not-an-email@
Also try hello@codebot.dev — and UPPER@EXAMPLE.COM.`

const SAMPLE_PATTERN = "\\b([A-Za-z0-9._%+-]+)@([A-Za-z0-9.-]+\\.[A-Za-z]{2,})\\b"

const FLAG_ORDER = "dgimsuvy"

function sortFlags(flags: string): string {
  return flags
    .split("")
    .filter((flag, index, list) => list.indexOf(flag) === index)
    .sort((a, b) => FLAG_ORDER.indexOf(a) - FLAG_ORDER.indexOf(b))
    .join("")
}

export function RegexTesterTool() {
  const [pattern, setPattern] = React.useState(SAMPLE_PATTERN)
  const [flags, setFlags] = React.useState("gi")
  const [text, setText] = React.useState(SAMPLE_TEXT)

  const deferredText = React.useDeferredValue(text)
  const result = React.useMemo(
    () => testRegex(pattern, flags, deferredText),
    [pattern, flags, deferredText]
  )
  const segments = React.useMemo(
    () => highlightMatches(deferredText, result.matches),
    [deferredText, result.matches]
  )

  const toggleFlag = (flag: string) => {
    setFlags((current) =>
      sortFlags(
        current.includes(flag)
          ? current.replace(flag, "")
          : `${current}${flag}`
      )
    )
  }

  const matchesJson = React.useMemo(
    () =>
      JSON.stringify(
        result.matches.map((match) => ({
          index: match.index,
          value: match.value,
          groups: match.groups,
          named: match.named,
        })),
        null,
        2
      ),
    [result.matches]
  )

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="regex-tester"
        actions={
          <Button
            variant="ghost"
            size="xs"
            onClick={() => {
              setPattern("")
              setText("")
            }}
            disabled={!pattern && !text}
          >
            <Trash2 />
            Clear
          </Button>
        }
      />

      <ToolPanel title="Pattern">
        <div className="space-y-3 p-3">
          <div className="flex min-w-0 items-center gap-1.5 rounded-lg border border-input bg-transparent px-2.5 py-1.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30">
            <span aria-hidden className="font-mono text-sm text-muted-foreground">
              /
            </span>
            <Input
              value={pattern}
              spellCheck={false}
              aria-label="Regular expression pattern"
              aria-invalid={Boolean(result.error)}
              placeholder="Enter a regular expression…"
              onChange={(event) => setPattern(event.target.value)}
              className="h-6 flex-1 rounded-none border-0 bg-transparent px-0 font-mono text-[12px] shadow-none focus-visible:border-0 focus-visible:ring-0 md:text-[12px] dark:bg-transparent"
            />
            <span aria-hidden className="font-mono text-sm text-muted-foreground">
              /
            </span>
            <span className="font-mono text-[12px] text-primary">
              {flags || "—"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Flags
            </span>
            {REGEX_FLAGS.map((flag) => {
              const active = flags.includes(flag.value)
              return (
                <button
                  key={flag.value}
                  type="button"
                  aria-pressed={active}
                  title={flag.title}
                  onClick={() => toggleFlag(flag.value)}
                  className={cn(
                    "cursor-pointer rounded-md border px-2 py-0.5 font-mono text-[11px] leading-5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-muted/40 text-foreground/80 hover:bg-muted"
                  )}
                >
                  {flag.label}
                </button>
              )
            })}
            <span className="ml-1 text-[10px] text-muted-foreground">
              Matches are always scanned globally.
            </span>
          </div>

          <ErrorText>{result.error}</ErrorText>
        </div>
      </ToolPanel>

      <div className="grid gap-3 lg:grid-cols-2">
        <ToolPanel title="Test string" meta={`${text.length} chars`}>
          <div className="flex flex-col">
            <Textarea
              value={text}
              spellCheck={false}
              aria-label="Test string"
              placeholder="Paste text to test against…"
              onChange={(event) => setText(event.target.value)}
              className={cn(codeAreaClass, "h-44")}
            />
            <div className="border-t p-3">
              <div className="mb-1.5 text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                Highlighted matches
              </div>
              <pre className="thin-scrollbar max-h-48 overflow-auto rounded-md border border-border/60 bg-muted/30 p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words">
                {segments.length > 0 ? (
                  segments.map((segment, index) =>
                    segment.match ? (
                      <mark
                        key={index}
                        className="rounded-sm bg-primary/25 px-0.5 text-foreground"
                      >
                        {segment.text || "\u200b"}
                      </mark>
                    ) : (
                      <span key={index}>{segment.text}</span>
                    )
                  )
                ) : (
                  <span className="text-muted-foreground">
                    No matches to highlight.
                  </span>
                )}
              </pre>
            </div>
          </div>
        </ToolPanel>

        <ToolPanel
          title="Matches"
          meta={
            result.error
              ? "Invalid pattern"
              : `${result.matches.length}${result.truncated ? "+" : ""} found`
          }
          actions={
            <CopyButton
              value={matchesJson}
              label="Copy JSON"
              copyKey="regex-matches"
              disabled={result.matches.length === 0}
            />
          }
        >
          <div className="grid grid-cols-3 gap-2 p-3">
            <Stat label="Matches" value={result.matches.length} />
            <Stat
              label="Groups"
              value={result.matches[0]?.groups.length ?? 0}
            />
            <Stat label="Flags" value={flags || "—"} />
          </div>
          <div className="thin-scrollbar max-h-[380px] divide-y overflow-auto border-t">
            {result.matches.length === 0 ? (
              <p className="p-3 text-[11px] text-muted-foreground">
                {result.error
                  ? "Fix the pattern to see matches."
                  : "No matches in this text."}
              </p>
            ) : (
              result.matches.slice(0, 200).map((match, index) => (
                <div key={`${match.index}-${index}`} className="space-y-1 p-2.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-border/70 bg-muted/50 px-1.5 py-px font-mono text-[10px] text-muted-foreground tabular-nums">
                      #{index + 1} @ {match.index}
                    </span>
                    <code className="truncate font-mono text-[11px] text-foreground">
                      {match.value || "(empty match)"}
                    </code>
                  </div>
                  {match.groups.length > 0 && (
                    <div className="space-y-0.5 pl-1">
                      {match.groups.map((group, groupIndex) => (
                        <div
                          key={groupIndex}
                          className="flex gap-2 font-mono text-[10px] text-muted-foreground"
                        >
                          <span className="w-8 shrink-0 text-primary/80">
                            ${groupIndex + 1}
                          </span>
                          <span className="truncate">
                            {group ?? "(not participating)"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {Object.entries(match.named).length > 0 && (
                    <div className="space-y-0.5 pl-1">
                      {Object.entries(match.named).map(([name, value]) => (
                        <div
                          key={name}
                          className="flex gap-2 font-mono text-[10px] text-muted-foreground"
                        >
                          <span className="shrink-0 text-primary/80">
                            {name}
                          </span>
                          <span className="truncate">
                            {value ?? "(not participating)"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
          {result.matches.length > 200 && (
            <p className="border-t px-3 py-2 text-[10px] text-muted-foreground">
              Showing the first 200 matches.
            </p>
          )}
        </ToolPanel>
      </div>
    </div>
  )
}
