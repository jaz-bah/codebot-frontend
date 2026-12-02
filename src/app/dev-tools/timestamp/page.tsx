import type { Metadata } from "next"

import { TimestampTool } from "@/components/dev-tools/timestamp-tool"

export const metadata: Metadata = {
  title: "Timestamp Converter",
  description:
    "Convert Unix seconds or milliseconds to ISO, UTC and local dates, and back.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">Timestamp Converter</h2>
      <TimestampTool />
    </>
  )
}
