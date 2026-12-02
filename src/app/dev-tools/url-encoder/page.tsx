import type { Metadata } from "next"

import { UrlEncoderTool } from "@/components/dev-tools/url-encoder-tool"

export const metadata: Metadata = {
  title: "URL Encoder / Decoder",
  description:
    "Percent-encode or decode URLs, query strings and path segments with component or full-URI rules.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">URL Encoder / Decoder</h2>
      <UrlEncoderTool />
    </>
  )
}
