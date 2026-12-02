import type { Metadata } from "next"

import { LoremIpsumTool } from "@/components/dev-tools/lorem-ipsum-tool"

export const metadata: Metadata = {
  title: "Lorem Ipsum Generator",
  description:
    "Generate placeholder paragraphs, sentences or words, with optional classic opening and HTML output.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">Lorem Ipsum Generator</h2>
      <LoremIpsumTool />
    </>
  )
}
