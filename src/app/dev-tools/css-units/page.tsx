import type { Metadata } from "next"

import { CssUnitsTool } from "@/components/dev-tools/css-units-tool"

export const metadata: Metadata = {
  title: "CSS Unit Converter",
  description:
    "Convert between px, rem, em, pt, pc, in, cm, mm, percent, vw and vh.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">CSS Unit Converter</h2>
      <CssUnitsTool />
    </>
  )
}
