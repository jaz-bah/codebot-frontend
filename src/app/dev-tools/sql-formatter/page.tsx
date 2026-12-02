import type { Metadata } from "next"

import { SqlFormatterTool } from "@/components/dev-tools/sql-formatter-tool"

export const metadata: Metadata = {
  title: "SQL Formatter",
  description:
    "Format SQL with keyword casing and indentation, or collapse it into a compact statement.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">SQL Formatter</h2>
      <SqlFormatterTool />
    </>
  )
}
