import type { Metadata } from "next"

import { JwtDecoderTool } from "@/components/dev-tools/jwt-decoder-tool"

export const metadata: Metadata = {
  title: "JWT Decoder",
  description:
    "Decode a JWT header and payload locally, inspect claims and expiry without sending the token anywhere.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">JWT Decoder</h2>
      <JwtDecoderTool />
    </>
  )
}
