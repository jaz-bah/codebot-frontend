import type { Metadata } from "next"

import { SvgOptimizerTool } from "@/components/dev-tools/svg-optimizer-tool"

export const metadata: Metadata = {
  title: "SVG Optimizer",
  description:
    "Strip comments, metadata and empty groups, round precision and minify SVG with a live preview.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">SVG Optimizer</h2>
      <SvgOptimizerTool />
    </>
  )
}
