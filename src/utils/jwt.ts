/**
 * JWT decoding for /dev-tools/jwt-decoder. Decoding is local: no signature
 * verification is attempted, and the token is never sent over the network.
 */

export interface DecodedJwt {
  header: Record<string, unknown> | null
  payload: Record<string, unknown> | null
  signature: string
  headerJson: string
  payloadJson: string
  error: string | null
}

function base64UrlDecode(input: string): string {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/")
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "="
  )
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

function parseSegment(segment: string): Record<string, unknown> {
  const value = JSON.parse(base64UrlDecode(segment)) as unknown
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Segment did not decode to a JSON object.")
  }
  return value as Record<string, unknown>
}

export function decodeJwt(token: string): DecodedJwt {
  const empty: DecodedJwt = {
    header: null,
    payload: null,
    signature: "",
    headerJson: "",
    payloadJson: "",
    error: null,
  }

  const trimmed = token.trim()
  if (!trimmed) return empty

  const parts = trimmed.split(".")
  if (parts.length !== 3) {
    return {
      ...empty,
      error: `A JWT needs three dot-separated parts; found ${parts.length}.`,
    }
  }

  try {
    const header = parseSegment(parts[0])
    const payload = parseSegment(parts[1])
    return {
      header,
      payload,
      signature: parts[2],
      headerJson: JSON.stringify(header, null, 2),
      payloadJson: JSON.stringify(payload, null, 2),
      error: null,
    }
  } catch (error) {
    return {
      ...empty,
      error:
        error instanceof Error
          ? `Could not decode the token: ${error.message}`
          : "Could not decode the token.",
    }
  }
}

export type ClaimStatus = "valid" | "warning" | "invalid" | "neutral"

export interface ClaimSummary {
  label: string
  value: string
  status: ClaimStatus
}

function formatDate(seconds: number): string {
  if (!Number.isFinite(seconds)) return "Invalid date"
  return new Date(seconds * 1000).toLocaleString()
}

function relative(target: number, now: number): string {
  const diff = Math.abs(target - now)
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return "moments"
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"}`
  const hours = Math.round(minutes / 60)
  if (hours < 48) return `${hours} hour${hours === 1 ? "" : "s"}`
  const days = Math.round(hours / 24)
  return `${days} day${days === 1 ? "" : "s"}`
}

/** Human-readable summary of the standard time claims. */
export function summariseClaims(
  payload: Record<string, unknown> | null,
  now: number
): ClaimSummary[] {
  if (!payload) return []

  const claims: ClaimSummary[] = []
  const exp = typeof payload.exp === "number" ? payload.exp : null
  const iat = typeof payload.iat === "number" ? payload.iat : null
  const nbf = typeof payload.nbf === "number" ? payload.nbf : null

  if (exp !== null) {
    const expires = exp * 1000
    const expired = now > expires
    claims.push({
      label: "Expires (exp)",
      value: `${formatDate(exp)} · ${expired ? `expired ${relative(expires, now)} ago` : `in ${relative(expires, now)}`}`,
      status: expired ? "invalid" : "valid",
    })
  }
  if (iat !== null) {
    claims.push({
      label: "Issued at (iat)",
      value: `${formatDate(iat)} · ${relative(iat * 1000, now)} ago`,
      status: "neutral",
    })
  }
  if (nbf !== null) {
    const active = now >= nbf * 1000
    claims.push({
      label: "Not before (nbf)",
      value: `${formatDate(nbf)} · ${active ? "active" : `valid in ${relative(nbf * 1000, now)}`}`,
      status: active ? "valid" : "warning",
    })
  }

  const issuer = payload.iss
  if (typeof issuer === "string") {
    claims.push({ label: "Issuer (iss)", value: issuer, status: "neutral" })
  }
  const subject = payload.sub
  if (typeof subject === "string") {
    claims.push({ label: "Subject (sub)", value: subject, status: "neutral" })
  }

  return claims
}
