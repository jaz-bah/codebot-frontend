import type { Metadata } from "next"

import { CssGridTool } from "@/components/dev-tools/css-grid-tool"

export const metadata: Metadata = {
  title: "CSS Grid Generator",
  description:
    "Build a grid with configurable tracks, gaps and alignment, preview it live and copy the CSS.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">CSS Grid Generator</h2>
      <CssGridTool />
    </>
  )
}
