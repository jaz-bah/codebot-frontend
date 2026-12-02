import type { Metadata } from "next"

import { CronBuilderTool } from "@/components/dev-tools/cron-builder-tool"

export const metadata: Metadata = {
  title: "Cron Expression Builder",
  description:
    "Compose five-field cron expressions with presets, descriptions and upcoming run times.",
}

// See app/dev-tools/page.tsx — the shell's client auth gate hides this
// segment from the instant-navigation validation pass.
export const instant = false

export default function Page() {
  return (
    <>
      <h2 className="sr-only">Cron Expression Builder</h2>
      <CronBuilderTool />
    </>
  )
}
