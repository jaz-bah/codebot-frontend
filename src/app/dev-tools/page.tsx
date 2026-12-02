import type { Metadata } from "next"

import { DevToolsCatalog } from "@/components/dev-tools/dev-tools-catalog"

export const metadata: Metadata = {
  title: "Dev Tools",
  description:
    "Browser-only utilities for everyday development chores: text, CSS, colour, code and data tools that never upload your input.",
}

// The dashboard shell renders its children only after the client session
// check, so the validation pass never sees this segment. Same opt-out the
// /dashboard pages use.
export const instant = false

export default function DevToolsPage() {
  return <DevToolsCatalog />
}
