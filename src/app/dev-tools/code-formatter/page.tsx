import type { Metadata } from "next"

import { CodeFormatterTool } from "@/components/dev-tools/code-formatter-tool"

export const metadata: Metadata = {
  title: "Code Formatter & Minifier",
  description:
    "Lightweight formatting and minification for CSS, JavaScript and HTML with byte counts.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">Code Formatter & Minifier</h2>
      <CodeFormatterTool />
    </>
  )
}
