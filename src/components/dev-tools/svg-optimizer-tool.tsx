"use client"

import * as React from "react"
import { Download, RotateCcw, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  ErrorText,
  RangeField,
  Stat,
  ToolHeader,
  ToolPanel,
  codeAreaClass,
} from "@/components/dev-tools/tool-ui"
import {
  DEFAULT_SVG_OPTIONS,
  optimizeSvg,
  savingsPercent,
  svgPreviewUrl,
  type SvgOptions,
} from "@/utils/svg-optimizer"

const SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <!-- Decorative badge -->
  <metadata>Created by Codebot</metadata>
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#8b5cf6" />
    </linearGradient>
  </defs>
  <g>
  </g>
  <rect x="20.12345" y="20.98765" width="199.87654" height="199.87654" rx="32.5555" fill="url(#g)" />
  <circle cx="120.0000" cy="105.5000" r="38.2500" fill="#ffffff" fill-opacity="0.92" />
  <path d="M 82.1234 154.9876 L 120 178.4567 L 157.8766 154.9876" fill="none" stroke="#ffffff" stroke-width="8.0000" stroke-linecap="round" stroke-linejoin="round" />
</svg>`

const OPTIONS: { key: keyof Omit<SvgOptions, "precision">; label: string }[] = [
  { key: "removeComments", label: "Remove comments" },
  { key: "removeMetadata", label: "Remove metadata, title and desc" },
  { key: "removeEmptyGroups", label: "Remove empty groups" },
  { key: "removeDimensions", label: "Remove width and height" },
]

export function SvgOptimizerTool() {
  const [input, setInput] = React.useState(SAMPLE)
  const [options, setOptions] = React.useState<SvgOptions>(DEFAULT_SVG_OPTIONS)

  const result = React.useMemo(
    () => optimizeSvg(input, options),
    [input, options]
  )
  const saved = savingsPercent(result.originalBytes, result.outputBytes)

  const update = <K extends keyof SvgOptions>(
    key: K,
    value: SvgOptions[K]
  ) => setOptions((current) => ({ ...current, [key]: value }))

  const download = () => {
    if (!result.output) return
    const blob = new Blob([result.output], { type: "image/svg+xml" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "optimized.svg"
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="svg-optimizer"
        actions={
          <>
            <Button
              variant="outline"
              size="xs"
              onClick={() => setInput(SAMPLE)}
              className="gap-1.5"
            >
              <RotateCcw />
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

      <div className="grid items-start gap-3 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <ToolPanel title="Options">
          <div className="space-y-3 p-3">
            {OPTIONS.map((option) => (
              <label
                key={option.key}
                className="flex cursor-pointer items-center gap-2 text-[11px] text-foreground/80"
              >
                <input
                  type="checkbox"
                  checked={options[option.key]}
                  onChange={(event) => update(option.key, event.target.checked)}
                  className="size-3.5 accent-primary"
                />
                {option.label}
              </label>
            ))}
            <div className="border-t pt-3">
              <RangeField
                label="Decimal precision"
                value={options.precision}
                min={0}
                max={4}
                onChange={(value) => update("precision", value)}
              />
              <p className="mt-1 text-[10px] text-muted-foreground">
                Rounds numbers in paths, points, viewBox and geometry attributes.
              </p>
            </div>
          </div>
        </ToolPanel>

        <div className="flex min-w-0 flex-col gap-3">
          <ToolPanel
            title="Preview"
            meta={`${result.outputBytes.toLocaleString()} bytes`}
            actions={
              <>
                <CopyButton
                  value={result.output}
                  label="Copy SVG"
                  copyKey="svg-output"
                  disabled={Boolean(result.error)}
                />
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={download}
                  disabled={!result.output}
                >
                  <Download />
                  Download
                </Button>
              </>
            }
          >
            <div className="grid min-h-[300px] place-items-center bg-muted/20 p-6">
              {result.output && !result.error ? (
                // SVG preview must stay isolated in an <img>; inline SVG from
                // pasted markup could run scripts.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={svgPreviewUrl(result.output)}
                  alt="Optimised SVG preview"
                  className="max-h-64 max-w-full"
                />
              ) : (
                <p className="text-[11px] text-muted-foreground">
                  {result.error
                    ? "Fix the SVG markup to see a preview."
                    : "Paste SVG markup to see a preview."}
                </p>
              )}
            </div>
            {result.error && (
              <div className="border-t p-2">
                <ErrorText>{result.error}</ErrorText>
              </div>
            )}
            <div className="grid grid-cols-3 gap-2 border-t p-2">
              <Stat label="Original" value={`${result.originalBytes.toLocaleString()} B`} />
              <Stat label="Optimised" value={`${result.outputBytes.toLocaleString()} B`} />
              <Stat label="Saved" value={`${saved}%`} />
            </div>
          </ToolPanel>

          <ToolPanel
            title="Source"
            actions={
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setInput(result.output)}
                disabled={!result.output}
              >
                Use output as input
              </Button>
            }
          >
            <Textarea
              value={input}
              spellCheck={false}
              aria-label="SVG source"
              placeholder="Paste SVG markup here…"
              onChange={(event) => setInput(event.target.value)}
              className={`${codeAreaClass} h-56`}
            />
          </ToolPanel>
        </div>
      </div>

      <ToolPanel title="Optimised SVG">
        <div className="p-3">
          <pre className="thin-scrollbar max-h-72 overflow-auto rounded-md border border-border/60 bg-muted/40 p-3 font-mono text-[11px] leading-relaxed break-all whitespace-pre-wrap text-foreground/90">
            {result.output || (
              <span className="text-muted-foreground">Nothing to show yet.</span>
            )}
          </pre>
        </div>
      </ToolPanel>
    </div>
  )
}
