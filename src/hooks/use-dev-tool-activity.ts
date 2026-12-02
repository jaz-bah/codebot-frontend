"use client"

import { useSyncExternalStore } from "react"

import { DEV_TOOLS } from "@/constants/dev-tools"

const FAVORITES_KEY = "codebot:dev-tools:favorites"
const RECENT_KEY = "codebot:dev-tools:recent"
const RECENT_LIMIT = 8

export interface DevToolActivity {
  favorites: string[]
  recent: string[]
}

const EMPTY: DevToolActivity = { favorites: [], recent: [] }
const VALID_IDS = new Set(DEV_TOOLS.map((tool) => tool.id))

let snapshot: DevToolActivity = EMPTY
let loaded = false
const listeners = new Set<() => void>()
let storageBound = false

function uniqueValid(ids: unknown): string[] {
  if (!Array.isArray(ids)) return []
  const seen = new Set<string>()
  const result: string[] = []
  for (const value of ids) {
    if (typeof value !== "string" || !VALID_IDS.has(value) || seen.has(value)) {
      continue
    }
    seen.add(value)
    result.push(value)
  }
  return result
}

function readList(key: string): string[] {
  if (typeof window === "undefined") return []
  try {
    return uniqueValid(JSON.parse(window.localStorage.getItem(key) ?? "[]"))
  } catch {
    return []
  }
}

function read(): DevToolActivity {
  return {
    favorites: readList(FAVORITES_KEY),
    recent: readList(RECENT_KEY).slice(0, RECENT_LIMIT),
  }
}

function emit(next: DevToolActivity) {
  snapshot = next
  listeners.forEach((listener) => listener())
}

function write(key: string, value: string[]) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be unavailable (private mode / quota); the in-memory
    // snapshot still works for this session.
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!storageBound && typeof window !== "undefined") {
    storageBound = true
    window.addEventListener("storage", (event) => {
      if (event.key === FAVORITES_KEY || event.key === RECENT_KEY) {
        emit(read())
      }
    })
  }
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  if (!loaded) {
    loaded = true
    snapshot = read()
  }
  return snapshot
}

function getServerSnapshot() {
  return EMPTY
}

/** Persisted favourite/recent tool ids, shared across every component. */
export function useDevToolActivity(): DevToolActivity {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function toggleDevToolFavorite(id: string) {
  const current = read()
  const favorites = current.favorites.includes(id)
    ? current.favorites.filter((item) => item !== id)
    : [id, ...current.favorites]
  write(FAVORITES_KEY, favorites)
  emit({ ...current, favorites })
}

export function recordDevToolVisit(id: string) {
  if (!VALID_IDS.has(id)) return
  const current = read()
  if (current.recent[0] === id) return
  const recent = [id, ...current.recent.filter((item) => item !== id)].slice(
    0,
    RECENT_LIMIT
  )
  write(RECENT_KEY, recent)
  emit({ ...current, recent })
}

export function clearRecentDevTools() {
  const current = read()
  write(RECENT_KEY, [])
  emit({ ...current, recent: [] })
}
