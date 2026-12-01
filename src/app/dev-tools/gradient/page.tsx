import type { Metadata } from "next"

import { GradientTool } from "@/components/dev-tools/gradient-tool"

export const metadata: Metadata = {
  title: "Gradient Generator",
  description:
    "Build linear, radial and conic CSS gradients with live preview, reusable colour stops, presets, random generation and PNG export.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function GradientPage() {
  return (
    <>
      <h2 className="sr-only">Gradient Generator</h2>
      <GradientTool />
    </>
  )
}
