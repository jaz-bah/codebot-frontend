import type { Metadata } from "next"

import { RegexTesterTool } from "@/components/dev-tools/regex-tester-tool"

export const metadata: Metadata = {
  title: "Regex Tester",
  description:
    "Test regular expressions with live highlighting, flags, capture groups and immediate error reporting.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">Regex Tester</h2>
      <RegexTesterTool />
    </>
  )
}
