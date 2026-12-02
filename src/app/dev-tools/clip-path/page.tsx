import type { Metadata } from "next"

import { ClipPathTool } from "@/components/dev-tools/clip-path-tool"

export const metadata: Metadata = {
  title: "CSS Clip-path Generator",
  description:
    "Create polygon, circle, ellipse and inset clip paths with presets, a live preview and copyable CSS.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">CSS Clip-path Generator</h2>
      <ClipPathTool />
    </>
  )
}
