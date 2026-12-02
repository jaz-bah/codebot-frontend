import type { Metadata } from "next"

import { ColorPaletteTool } from "@/components/dev-tools/color-palette-tool"

export const metadata: Metadata = {
  title: "Color Palette Generator",
  description:
    "Generate harmonious palettes from a base colour and copy swatches or CSS variables.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">Color Palette Generator</h2>
      <ColorPaletteTool />
    </>
  )
}
