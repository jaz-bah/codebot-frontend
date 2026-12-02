import type { Metadata } from "next"

import { HtmlEntitiesTool } from "@/components/dev-tools/html-entities-tool"

export const metadata: Metadata = {
  title: "HTML Entity Converter",
  description:
    "Escape HTML special characters to named or numeric entities, or decode entities back to text.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">HTML Entity Converter</h2>
      <HtmlEntitiesTool />
    </>
  )
}
