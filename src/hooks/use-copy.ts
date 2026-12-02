"use client"

import * as React from "react"

/**
 * Clipboard helper shared by the dev tools.
 *
 * `copied` holds the key of the value most recently copied (or `null`), so a
 * page with several copy buttons can show feedback on just one of them.
 */
export function useCopy(resetMs = 1600) {
  const [copied, setCopied] = React.useState<string | null>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    []
  )

  const copy = React.useCallback(
    async (value: string, key = "default") => {
      if (!value) return
      try {
        if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable")
        await navigator.clipboard.writeText(value)
      } catch {
        // Insecure context / denied permission: use a temporary textarea so
        // the browser's own copy command still works.
        const node = document.createElement("textarea")
        node.value = value
        node.setAttribute("readonly", "")
        node.style.position = "fixed"
        node.style.opacity = "0"
        document.body.appendChild(node)
        node.select()
        document.execCommand("copy")
        document.body.removeChild(node)
      }
      setCopied(key)
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(null), resetMs)
    },
    [resetMs]
  )

  return { copied, copy }
}
