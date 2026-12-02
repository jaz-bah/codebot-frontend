import type { Metadata } from "next"

import { CssTransformTool } from "@/components/dev-tools/css-transform-tool"

export const metadata: Metadata = {
  title: "CSS Transform Generator",
  description:
    "Combine translate, rotate, scale and skew transforms with a configurable origin and live preview.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">CSS Transform Generator</h2>
      <CssTransformTool />
    </>
  )
}
