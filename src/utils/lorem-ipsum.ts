/**
 * Placeholder-copy generator for /dev-tools/lorem-ipsum.
 *
 * Words are drawn from a classic Latin word bank. Generation is intentionally
 * client-side and random: callers regenerate on demand rather than on every
 * keystroke.
 */

export type LoremUnit = "paragraphs" | "sentences" | "words"

export interface LoremOptions {
  unit: LoremUnit
  /** Number of paragraphs, sentences or words. */
  count: number
  startWithLorem: boolean
  /** Wrap the result in `<p>` elements. */
  html: boolean
}

const WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing",
  "elit", "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore",
  "et", "dolore", "magna", "aliqua", "enim", "ad", "minim", "veniam",
  "quis", "nostrud", "exercitation", "ullamco", "laboris", "nisi", "aliquip",
  "ex", "ea", "commodo", "consequat", "duis", "aute", "irure", "in",
  "reprehenderit", "voluptate", "velit", "esse", "cillum", "fugiat", "nulla",
  "pariatur", "excepteur", "sint", "occaecat", "cupidatat", "non", "proident",
  "sunt", "culpa", "qui", "officia", "deserunt", "mollit", "anim", "id",
  "est", "laborum", "perspiciatis", "unde", "omnis", "iste", "natus",
  "error", "accusantium", "doloremque", "laudantium", "totam", "rem",
  "aperiam", "eaque", "ipsa", "quae", "ab", "illo", "inventore", "veritatis",
  "quasi", "architecto", "beatae", "vitae", "dicta", "sunt", "explicabo",
] as const

const CLASSIC =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit."

function pick(max: number): number {
  return Math.floor(Math.random() * max)
}

function word(): string {
  return WORDS[pick(WORDS.length)]
}

function sentence(): string {
  const length = 6 + pick(9)
  const words = Array.from({ length }, () => word())
  return `${capitalise(words.join(" "))}.`
}

function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function paragraph(startClassic: boolean): string {
  const length = 3 + pick(4)
  const sentences = Array.from({ length }, () => sentence())
  if (startClassic) sentences[0] = CLASSIC
  return sentences.join(" ")
}

export function generateLorem(options: LoremOptions): string {
  const count = Math.max(1, Math.min(100, Math.round(options.count)))
  let blocks: string[]

  if (options.unit === "words") {
    const words = Array.from({ length: count }, () => word())
    if (options.startWithLorem) {
      const classic = CLASSIC.replace(/\.$/, "").split(" ")
      words.splice(0, Math.min(words.length, classic.length), ...classic)
    }
    blocks = [capitalise(words.join(" ")) + "."]
  } else if (options.unit === "sentences") {
    blocks = Array.from({ length: count }, () => sentence())
    if (options.startWithLorem) blocks[0] = CLASSIC
  } else {
    blocks = Array.from({ length: count }, (_, index) =>
      paragraph(options.startWithLorem && index === 0)
    )
  }

  if (!options.html) {
    return options.unit === "paragraphs" ? blocks.join("\n\n") : blocks.join(" ")
  }

  if (options.unit === "paragraphs") {
    return blocks.map((block) => `<p>${block}</p>`).join("\n")
  }
  return `<p>${blocks.join(" ")}</p>`
}

/** Wraps already-generated plain copy in paragraph markup. */
export function loremToHtml(text: string, unit: LoremUnit): string {
  if (!text) return ""
  if (unit === "paragraphs") {
    return text
      .split(/\n{2,}/)
      .map((block) => `<p>${block.trim()}</p>`)
      .join("\n")
  }
  return `<p>${text}</p>`
}
