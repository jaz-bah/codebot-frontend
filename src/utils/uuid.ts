/**
 * UUID v4 generation for /dev-tools/uuid. Uses the Web Crypto API when
 * available and falls back to a Math.random implementation in old browsers.
 */

export interface UuidOptions {
  uppercase: boolean
  hyphens: boolean
  braces: boolean
}

export const DEFAULT_UUID_OPTIONS: UuidOptions = {
  uppercase: false,
  hyphens: true,
  braces: false,
}

function randomUuid(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID()
  }

  const bytes = new Uint8Array(16)
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(bytes)
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }

  // RFC 4122 version 4 + variant bits.
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"))
  return [
    hex.slice(0, 4).join(""),
    hex.slice(4, 6).join(""),
    hex.slice(6, 8).join(""),
    hex.slice(8, 10).join(""),
    hex.slice(10, 16).join(""),
  ].join("-")
}

export function formatUuid(uuid: string, options: UuidOptions): string {
  let value = options.hyphens ? uuid : uuid.replace(/-/g, "")
  if (options.uppercase) value = value.toUpperCase()
  return options.braces ? `{${value}}` : value
}

export function generateUuids(
  count: number,
  options: UuidOptions
): string[] {
  const total = Math.max(1, Math.min(200, Math.round(count)))
  return Array.from({ length: total }, () => formatUuid(randomUuid(), options))
}

/** Stable sample values used for the first render (avoids hydration drift). */
export const SAMPLE_UUIDS = [
  "3f2a8c1e-9b4d-4e7a-8c5f-1d2e3a4b5c6d",
  "7c9e2f4a-1b3d-4f6e-9a8c-2e4d6f8a0b1c",
  "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
] as const
