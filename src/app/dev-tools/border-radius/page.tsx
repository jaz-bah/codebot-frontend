import type { Metadata } from "next"

import { BorderRadiusTool } from "@/components/dev-tools/border-radius-tool"

export const metadata: Metadata = {
  title: "Border Radius Generator",
  description:
    "Shape rounded corners with four independent radii, linked mode and copyable CSS.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">Border Radius Generator</h2>
      <BorderRadiusTool />
    </>
  )
}
