import type { Metadata } from "next"

import { HtmlToJsxTool } from "@/components/dev-tools/html-to-jsx-tool"

export const metadata: Metadata = {
  title: "HTML to JSX Converter",
  description:
    "Convert HTML markup to JSX attributes, inline style objects, self-closing tags and comments.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">HTML to JSX Converter</h2>
      <HtmlToJsxTool />
    </>
  )
}
