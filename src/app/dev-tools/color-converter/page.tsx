import type { Metadata } from "next"

import { ColorConverterTool } from "@/components/dev-tools/color-converter-tool"

export const metadata: Metadata = {
  title: "HEX / RGB / HSL Converter",
  description:
    "Convert colours between HEX, RGB and HSL with a picker, contrast readout and copy buttons.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">HEX / RGB / HSL Converter</h2>
      <ColorConverterTool />
    </>
  )
}
