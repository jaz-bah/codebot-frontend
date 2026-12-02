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
  byteSize,
  processCode,
  type CodeLanguage,
  type CodeMode,
} from "@/utils/code-format"

const SAMPLES: Record<CodeLanguage, string> = {
  css: `.card{display:flex;gap:12px;padding:16px;border:1px solid #e5e7eb;border-radius:12px;background:#ffffff}.card:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(15,23,42,.12)}@media (max-width: 640px){.card{flex-direction:column}}`,
  js: `// Build a greeting for the current user
function greet(name) {
  const message = "Hello, " + name + "!";
  if (!name) {
    return "Hello, stranger!";
  }
  return message;
}

const users = ["Ada", "Grace", "Linus"];
users.forEach((user) => console.log(greet(user)));`,
  html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Codebot</title>
  </head>
  <body>
    <!-- main content -->
    <main class="page">
      <h1>Hello, world</h1>
      <p>Build something useful.</p>
      <img src="logo.png" alt="Codebot" />
    </main>
  </body>
</html>`,
}

export function CodeFormatterTool() {
  const [language, setLanguage] = React.useState<CodeLanguage>("css")
  const [mode, setMode] = React.useState<CodeMode>("format")
  const [input, setInput] = React.useState(SAMPLES.css)

  const deferredInput = React.useDeferredValue(input)
  const result = React.useMemo(
    () => processCode(deferredInput, language, mode),
    [deferredInput, language, mode]
  )

  const inputBytes = byteSize(input)
  const outputBytes = byteSize(result.output)
  const saving =
    inputBytes > 0 && outputBytes > 0
      ? Math.round(((inputBytes - outputBytes) / inputBytes) * 100)
      : 0

  const changeLanguage = (next: CodeLanguage) => {
    setLanguage(next)
    setInput(SAMPLES[next])
  }

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader id="code-formatter" />

      <ToolPanel
        title="Options"
        actions={
          <>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setInput(SAMPLES[language])}
            >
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
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Language
            </span>
            <Segmented
              label="Code language"
              value={language}
              onChange={changeLanguage}
              options={[
                { value: "css", label: "CSS" },
                { value: "js", label: "JavaScript" },
                { value: "html", label: "HTML" },
              ]}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Action
            </span>
            <Segmented
              label="Formatting action"
              value={mode}
              onChange={setMode}
              options={[
                { value: "format", label: "Format" },
                { value: "minify", label: "Minify" },
              ]}
            />
          </div>
          <span className="ml-auto text-[10px] text-muted-foreground">
            Lightweight, string-safe transforms — review complex JavaScript.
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
            aria-label="Code input"
            placeholder="Paste CSS, JavaScript or HTML…"
            onChange={(event) => setInput(event.target.value)}
            className={codeAreaClass}
          />
        </ToolPanel>

        <ToolPanel
          title="Output"
          meta={
            result.output
              ? `${outputBytes.toLocaleString()} bytes${saving !== 0 ? ` · ${saving > 0 ? `${saving}% smaller` : `${Math.abs(saving)}% larger`}` : ""}`
              : mode === "format"
                ? "Formatted code"
                : "Minified code"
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
              <CopyButton value={result.output} copyKey="code-output" />
            </>
          }
        >
          <Textarea
            value={result.output}
            readOnly
            spellCheck={false}
            aria-label="Formatted code output"
            placeholder="Your result appears here…"
            className={codeAreaClass}
          />
          {result.error && (
            <div className="border-t p-2">
              <ErrorText>{result.error}</ErrorText>
            </div>
          )}
          <div className="grid grid-cols-3 gap-2 border-t p-2">
            <Stat label="Language" value={language.toUpperCase()} />
            <Stat label="Mode" value={mode} />
            <Stat label="Bytes" value={outputBytes.toLocaleString()} />
          </div>
        </ToolPanel>
      </div>
    </div>
  )
}
