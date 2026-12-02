import type { Metadata } from "next"

import { JsonFormatterTool } from "@/components/dev-tools/json-formatter-tool"

export const metadata: Metadata = {
  title: "JSON Formatter & Validator",
  description:
    "Validate, format, sort or minify JSON with precise parse errors and byte counts.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">JSON Formatter & Validator</h2>
      <JsonFormatterTool />
    </>
  )
}
