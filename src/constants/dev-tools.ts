import type { LucideIcon } from "lucide-react"
import {
  Braces,
  CalendarClock,
  CaseUpper,
  Circle,
  Clock3,
  Code2,
  CodeXml,
  Database,
  FileCode2,
  Fingerprint,
  GitCompareArrows,
  Grid3x3,
  KeyRound,
  Layers,
  LayoutPanelLeft,
  Link2,
  Move3d,
  Palette,
  Pipette,
  Regex,
  Ruler,
  Scissors,
  Shapes,
  SwatchBook,
  Text,
} from "lucide-react"

import { ROUTES } from "@/constants/routes"

export type DevToolCategoryId = "text" | "css" | "color" | "code" | "data"

export interface DevToolCategory {
  id: DevToolCategoryId
  label: string
  description: string
}

/** Display order of the landing-page groups and filter chips. */
export const DEV_TOOL_CATEGORIES: readonly DevToolCategory[] = [
  {
    id: "text",
    label: "Text",
    description: "Encode, inspect and generate text without leaving the browser.",
  },
  {
    id: "css",
    label: "CSS",
    description: "Visual generators for everyday layout and styling.",
  },
  {
    id: "color",
    label: "Color",
    description: "Build palettes and translate between colour formats.",
  },
  {
    id: "code",
    label: "Code",
    description: "Format, validate, convert and inspect code.",
  },
  {
    id: "data",
    label: "Data",
    description: "Convert values, generate identifiers and decode schedules.",
  },
] as const

export interface DevToolDefinition {
  id: string
  title: string
  description: string
  href: string
  icon: LucideIcon
  category: DevToolCategoryId
  /** Extra words used by landing-page search. */
  keywords: string[]
}

/**
 * Single source of truth for the Dev Tools catalogue: the landing page, the
 * sidebar sub-list, breadcrumbs and the recent/favourite stores all read it.
 * A tool only appears here once its route and component exist.
 */
export const DEV_TOOLS: readonly DevToolDefinition[] = [
  // Text utilities ---------------------------------------------------
  {
    id: "text-transform",
    title: "Text Transform",
    description:
      "Convert text between uppercase, lowercase, camelCase, snake_case and more. Clean up spacing, drop duplicate lines, reverse text, and count characters, words and lines — all in real time.",
    href: ROUTES.devTools.textTransform,
    icon: CaseUpper,
    category: "text",
    keywords: ["case", "uppercase", "lowercase", "camel", "snake", "reverse"],
  },
  {
    id: "text-compare",
    title: "Text Compare",
    description:
      "Compare two blocks of text and highlight every addition, removal and modification. Switch between side-by-side and inline views, ignore whitespace or case, and get instant difference statistics.",
    href: ROUTES.devTools.textCompare,
    icon: GitCompareArrows,
    category: "text",
    keywords: ["diff", "compare", "difference", "merge"],
  },
  {
    id: "url-encoder",
    title: "URL Encoder / Decoder",
    description:
      "Percent-encode or decode URLs, query strings and path segments. Choose component or full-URI rules and catch malformed escapes before they break a request.",
    href: ROUTES.devTools.urlEncoder,
    icon: Link2,
    category: "text",
    keywords: ["url", "uri", "percent", "encode", "decode", "escape"],
  },
  {
    id: "html-entities",
    title: "HTML Entity Converter",
    description:
      "Escape HTML special characters to named or numeric entities, or decode entities back to readable text. Handles reserved characters, symbols and numeric escapes.",
    href: ROUTES.devTools.htmlEntities,
    icon: CodeXml,
    category: "text",
    keywords: ["html", "entity", "escape", "amp", "nbsp", "decode"],
  },
  {
    id: "regex-tester",
    title: "Regex Tester",
    description:
      "Test regular expressions against sample text with live highlighting, flag toggles, capture groups and named groups. Invalid patterns report their error immediately.",
    href: ROUTES.devTools.regexTester,
    icon: Regex,
    category: "text",
    keywords: ["regex", "regexp", "pattern", "match", "groups"],
  },
  {
    id: "lorem-ipsum",
    title: "Lorem Ipsum Generator",
    description:
      "Generate placeholder copy by paragraph, sentence or word count. Start with the classic opening and export plain text or ready-to-paste HTML.",
    href: ROUTES.devTools.loremIpsum,
    icon: Text,
    category: "text",
    keywords: ["lorem", "ipsum", "placeholder", "dummy", "filler", "text"],
  },

  // CSS generators ---------------------------------------------------
  {
    id: "box-shadow",
    title: "Box Shadow Generator",
    description:
      "Design CSS box shadows with live preview: horizontal and vertical offsets, blur, spread, colour, opacity, inset or outset, and as many stacked layers as you need. Copy the generated CSS when it looks right.",
    href: ROUTES.devTools.boxShadow,
    icon: Layers,
    category: "css",
    keywords: ["shadow", "box", "elevation", "css"],
  },
  {
    id: "gradient",
    title: "Gradient Generator",
    description:
      "Compose linear, radial and conic CSS gradients with multiple colour stops, precise angles and focal points. Start from a preset or roll a random palette, then copy the CSS or export a PNG.",
    href: ROUTES.devTools.gradient,
    icon: Palette,
    category: "css",
    keywords: ["gradient", "linear", "radial", "conic", "css"],
  },
  {
    id: "flexbox",
    title: "Flexbox Playground",
    description:
      "Experiment with flex direction, wrapping, justification, alignment and gaps on a live preview, then copy the container CSS.",
    href: ROUTES.devTools.flexbox,
    icon: LayoutPanelLeft,
    category: "css",
    keywords: ["flex", "flexbox", "justify", "align", "gap", "layout"],
  },
  {
    id: "css-grid",
    title: "CSS Grid Generator",
    description:
      "Build a grid with equal or custom tracks, row and column gaps, and alignment controls. See the layout update live and copy the declarations.",
    href: ROUTES.devTools.cssGrid,
    icon: Grid3x3,
    category: "css",
    keywords: ["grid", "layout", "tracks", "columns", "rows", "gap"],
  },
  {
    id: "border-radius",
    title: "Border Radius Generator",
    description:
      "Shape rounded corners with independent horizontal and vertical radii. Link all four corners for simple cards or unlink them for organic shapes.",
    href: ROUTES.devTools.borderRadius,
    icon: Circle,
    category: "css",
    keywords: ["border", "radius", "rounded", "corner", "css"],
  },
  {
    id: "clip-path",
    title: "CSS Clip-path Generator",
    description:
      "Create polygon, circle, ellipse and inset clip paths from presets or custom coordinates, with a live preview and copyable CSS.",
    href: ROUTES.devTools.clipPath,
    icon: Scissors,
    category: "css",
    keywords: ["clip", "path", "polygon", "shape", "mask", "css"],
  },
  {
    id: "css-transform",
    title: "CSS Transform Generator",
    description:
      "Combine translate, rotate, scale and skew transforms, choose the origin and preview the result before copying the CSS.",
    href: ROUTES.devTools.cssTransform,
    icon: Move3d,
    category: "css",
    keywords: ["transform", "translate", "rotate", "scale", "skew", "css"],
  },

  // Color utilities --------------------------------------------------
  {
    id: "color-palette",
    title: "Color Palette Generator",
    description:
      "Generate harmonious palettes from a base colour — analogous, complementary, triadic, tetradic, monochrome and shades — then copy swatches or CSS variables.",
    href: ROUTES.devTools.colorPalette,
    icon: SwatchBook,
    category: "color",
    keywords: ["palette", "color", "colour", "harmony", "swatch", "css"],
  },
  {
    id: "color-converter",
    title: "HEX / RGB / HSL Converter",
    description:
      "Translate colours between HEX, RGB and HSL, with a picker, live preview and copy buttons for every format.",
    href: ROUTES.devTools.colorConverter,
    icon: Pipette,
    category: "color",
    keywords: ["hex", "rgb", "hsl", "color", "colour", "convert"],
  },

  // Code utilities ---------------------------------------------------
  {
    id: "json-formatter",
    title: "JSON Formatter & Validator",
    description:
      "Validate JSON, format it with your preferred indentation, sort keys or minify it. Parse errors point at the exact line and column.",
    href: ROUTES.devTools.jsonFormatter,
    icon: Braces,
    category: "code",
    keywords: ["json", "format", "validate", "minify", "pretty", "sort"],
  },
  {
    id: "code-formatter",
    title: "Code Formatter & Minifier",
    description:
      "Lightweight formatting and minification for CSS, JavaScript and HTML, with byte counts before and after.",
    href: ROUTES.devTools.codeFormatter,
    icon: FileCode2,
    category: "code",
    keywords: ["format", "minify", "css", "javascript", "html", "beautify"],
  },
  {
    id: "svg-optimizer",
    title: "SVG Optimizer",
    description:
      "Strip comments, metadata and empty groups, trim numeric precision and minify markup while keeping a live SVG preview and byte-savings report.",
    href: ROUTES.devTools.svgOptimizer,
    icon: Shapes,
    category: "code",
    keywords: ["svg", "optimize", "minify", "vector", "path"],
  },
  {
    id: "html-to-jsx",
    title: "HTML to JSX Converter",
    description:
      "Convert HTML markup to JSX: className, htmlFor, camelCased attributes, inline style objects, self-closing tags and JSX comments.",
    href: ROUTES.devTools.htmlToJsx,
    icon: Code2,
    category: "code",
    keywords: ["html", "jsx", "react", "convert", "className"],
  },
  {
    id: "jwt-decoder",
    title: "JWT Decoder",
    description:
      "Decode a JSON Web Token header and payload locally. Inspect claims, expiry, issued-at and not-before times without sending the token anywhere.",
    href: ROUTES.devTools.jwtDecoder,
    icon: KeyRound,
    category: "code",
    keywords: ["jwt", "token", "decode", "claims", "auth", "expiry"],
  },
  {
    id: "sql-formatter",
    title: "SQL Formatter",
    description:
      "Format SQL with keyword casing and indentation options, or collapse it to a compact one-line statement.",
    href: ROUTES.devTools.sqlFormatter,
    icon: Database,
    category: "code",
    keywords: ["sql", "query", "format", "minify", "database"],
  },

  // Data utilities ---------------------------------------------------
  {
    id: "timestamp",
    title: "Timestamp Converter",
    description:
      "Convert Unix seconds or milliseconds to ISO, UTC and local dates — and back. Shows relative time and supports one-click “now”.",
    href: ROUTES.devTools.timestamp,
    icon: Clock3,
    category: "data",
    keywords: ["timestamp", "unix", "epoch", "date", "time", "iso"],
  },
  {
    id: "uuid",
    title: "UUID Generator",
    description:
      "Generate cryptographically random v4 UUIDs in bulk, with optional uppercase, hyphen removal and brace wrapping.",
    href: ROUTES.devTools.uuid,
    icon: Fingerprint,
    category: "data",
    keywords: ["uuid", "guid", "id", "random", "v4", "identifier"],
  },
  {
    id: "css-units",
    title: "CSS Unit Converter",
    description:
      "Convert between px, rem, em, pt, pc, in, cm, mm, percent, vw and vh with a configurable root font size and viewport.",
    href: ROUTES.devTools.cssUnits,
    icon: Ruler,
    category: "data",
    keywords: ["css", "unit", "px", "rem", "em", "convert", "viewport"],
  },
  {
    id: "cron-builder",
    title: "Cron Expression Builder",
    description:
      "Compose five-field cron expressions with presets, plain-English descriptions and the next scheduled run times.",
    href: ROUTES.devTools.cronBuilder,
    icon: CalendarClock,
    category: "data",
    keywords: ["cron", "schedule", "expression", "jobs", "next run"],
  },
] as const

const DEV_TOOL_MAP = new Map(DEV_TOOLS.map((tool) => [tool.id, tool]))

export function getDevTool(id: string): DevToolDefinition | undefined {
  return DEV_TOOL_MAP.get(id)
}

export function getCategory(id: DevToolCategoryId): DevToolCategory {
  return (
    DEV_TOOL_CATEGORIES.find((category) => category.id === id) ??
    DEV_TOOL_CATEGORIES[0]
  )
}
