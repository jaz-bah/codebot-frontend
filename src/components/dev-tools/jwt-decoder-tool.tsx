"use client"

import * as React from "react"
import { ShieldAlert, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  CodeOutput,
  CopyButton,
  ErrorText,
  ToolHeader,
  ToolPanel,
  codeAreaClass,
} from "@/components/dev-tools/tool-ui"
import { useClientNow } from "@/hooks/use-client-now"
import { decodeJwt, summariseClaims, type ClaimStatus } from "@/utils/jwt"
import { cn } from "cn"

const SAMPLE =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSBMb3ZlbGFjZSIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoyMDAwMDAwMDAwLCJpc3MiOiJjb2RlYm90LmRldiIsInJvbGUiOiJhZG1pbiJ9.c2lnbmF0dXJlLWRlbW8"

const STATUS_CLASS: Record<ClaimStatus, string> = {
  valid: "border-primary/30 bg-primary/10 text-primary",
  warning: "border-border bg-muted text-foreground",
  invalid: "border-destructive/30 bg-destructive/10 text-destructive",
  neutral: "border-border bg-muted/60 text-muted-foreground",
}

export function JwtDecoderTool() {
  const [token, setToken] = React.useState(SAMPLE)
  const now = useClientNow()
  const decoded = React.useMemo(() => decodeJwt(token), [token])
  const claims = React.useMemo(
    () => summariseClaims(decoded.payload, now),
    [decoded.payload, now]
  )

  return (
    <div className="flex flex-col gap-4">
      <ToolHeader
        id="jwt-decoder"
        actions={
          <>
            <Button variant="ghost" size="xs" onClick={() => setToken(SAMPLE)}>
              Load example
            </Button>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => setToken("")}
              disabled={!token}
            >
              <Trash2 />
              Clear
            </Button>
          </>
        }
      />

      <ToolPanel title="Token">
        <div className="space-y-2 p-3">
          <Textarea
            value={token}
            spellCheck={false}
            aria-label="JWT token"
            aria-invalid={Boolean(decoded.error)}
            placeholder="Paste a JWT (three dot-separated parts)…"
            onChange={(event) => setToken(event.target.value)}
            className={`${codeAreaClass} min-h-28 rounded-lg border border-input px-2.5 py-2 text-[11px] break-all`}
          />
          <ErrorText>{decoded.error}</ErrorText>
          <p className="flex items-start gap-1.5 text-[10px] text-muted-foreground">
            <ShieldAlert className="mt-px size-3 shrink-0" />
            Decoding happens locally. The signature is not verified and the
            token is never sent anywhere.
          </p>
        </div>
      </ToolPanel>

      <div className="grid gap-3 lg:grid-cols-2">
        <ToolPanel
          title="Header"
          actions={
            <CopyButton
              value={decoded.headerJson}
              label="Copy"
              copyKey="jwt-header"
            />
          }
        >
          <div className="p-3">
            <CodeOutput
              value={decoded.headerJson}
              placeholder="Decoded header appears here."
              maxHeight="max-h-56"
            />
          </div>
        </ToolPanel>

        <ToolPanel
          title="Payload"
          actions={
            <CopyButton
              value={decoded.payloadJson}
              label="Copy"
              copyKey="jwt-payload"
            />
          }
        >
          <div className="p-3">
            <CodeOutput
              value={decoded.payloadJson}
              placeholder="Decoded payload appears here."
              maxHeight="max-h-56"
            />
          </div>
        </ToolPanel>
      </div>

      <ToolPanel
        title="Claims"
        meta={`${claims.length} standard claims`}
        actions={
          <CopyButton
            value={decoded.signature}
            label="Copy signature"
            copyKey="jwt-signature"
            disabled={!decoded.signature}
          />
        }
      >
        <div className="divide-y">
          {claims.length === 0 ? (
            <p className="p-3 text-[11px] text-muted-foreground">
              No exp, iat, nbf, iss or sub claims found.
            </p>
          ) : (
            claims.map((claim) => (
              <div
                key={claim.label}
                className="flex flex-wrap items-center gap-2 px-3 py-2"
              >
                <span className="w-36 shrink-0 text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                  {claim.label}
                </span>
                <span className="min-w-0 flex-1 font-mono text-[11px] break-words text-foreground/90">
                  {claim.value}
                </span>
                <span
                  className={cn(
                    "rounded border px-1.5 py-px text-[9px] font-medium uppercase",
                    STATUS_CLASS[claim.status]
                  )}
                >
                  {claim.status}
                </span>
              </div>
            ))
          )}
        </div>
        {decoded.signature && (
          <div className="border-t p-3">
            <div className="mb-1 text-[10px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
              Signature (not verified)
            </div>
            <code className="block truncate font-mono text-[10px] text-muted-foreground">
              {decoded.signature}
            </code>
          </div>
        )}
      </ToolPanel>
    </div>
  )
}
