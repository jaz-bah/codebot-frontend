"use client"

import { useSyncExternalStore } from "react"

/**
 * A client-only clock. Returns `0` during SSR and the first hydration render,
 * then the current epoch milliseconds, ticking every second. Tools that show
 * "now" or future dates use this to avoid server/client text mismatches.
 */
let current = 0
let timer: ReturnType<typeof setInterval> | null = null
const listeners = new Set<() => void>()

function emit() {
  current = Date.now()
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (timer === null) {
    current = Date.now()
    timer = setInterval(emit, 1000)
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && timer !== null) {
      clearInterval(timer)
      timer = null
    }
  }
}

function getSnapshot() {
  return current
}

function getServerSnapshot() {
  return 0
}

export function useClientNow(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
