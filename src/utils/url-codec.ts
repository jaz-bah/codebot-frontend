/**
 * URL percent-encoding helpers for /dev-tools/url-encoder.
 *
 * Encoding/decoding is delegated to the native URI functions; this module only
 * adds the form-encoding (`+` for spaces) variant and turns the URIError thrown
 * by malformed escapes into a readable message.
 */

export type UrlMode = "encode" | "decode"
export type UrlScope = "component" | "uri"

export interface UrlResult {
  output: string
  error: string | null
}

export function transformUrl(
  input: string,
  mode: UrlMode,
  scope: UrlScope,
  form = false
): UrlResult {
  if (!input) return { output: "", error: null }

  try {
    if (mode === "encode") {
      const encoded =
        scope === "component" ? encodeURIComponent(input) : encodeURI(input)
      return {
        output: form ? encoded.replace(/%20/g, "+") : encoded,
        error: null,
      }
    }

    const source = form ? input.replace(/\+/g, " ") : input
    const decoded =
      scope === "component" ? decodeURIComponent(source) : decodeURI(source)
    return { output: decoded, error: null }
  } catch (error) {
    return {
      output: "",
      error:
        error instanceof Error
          ? error.message
          : "The input contains a malformed escape sequence.",
    }
  }
}
