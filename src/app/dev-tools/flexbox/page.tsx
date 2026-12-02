import type { Metadata } from "next"

import { FlexboxTool } from "@/components/dev-tools/flexbox-tool"

export const metadata: Metadata = {
  title: "Flexbox Playground",
  description:
    "Experiment with flex direction, wrapping, justification, alignment and gaps on a live preview.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">Flexbox Playground</h2>
      <FlexboxTool />
    </>
  )
}
