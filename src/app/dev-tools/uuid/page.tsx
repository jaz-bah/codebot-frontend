import type { Metadata } from "next"

import { UuidTool } from "@/components/dev-tools/uuid-tool"

export const metadata: Metadata = {
  title: "UUID Generator",
  description:
    "Generate cryptographically random v4 UUIDs in bulk with format options.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">UUID Generator</h2>
      <UuidTool />
    </>
  )
}
