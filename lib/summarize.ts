const STOP = new Set([
  "a","an","the","and","or","but","if","while","with","for","to","of","in","on","at","by","as","is","are","was","were","be","been","it","this","that","these","those","from","we","you","they","i","he","she","them","his","her","their","our","us","your"
])

function normalize(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, " ")
}

function splitSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, " ").trim()
  const split = cleaned.split(/(?<=[\.!?])\s+/)
  return split.filter(Boolean)
}

function tokenize(text: string): string[] {
  return normalize(text).split(/\s+/).filter(Boolean)
}

function wordFreq(tokens: string): Map<string, number>
function wordFreq(tokens: string[]): Map<string, number>
function wordFreq(arg: any): Map<string, number> {
  const toks = Array.isArray(arg) ? arg : tokenize(arg)
  const freq = new Map<string, number>()
  for (const t of toks) {
    if (STOP.has(t) || /\d+/.test(t)) continue
    freq.set(t, (freq.get(t) || 0) + 1)
  }
  return freq
}

export type SummaryLength = "short" | "medium" | "long"

export function summarizeExtractive(text: string, length: SummaryLength) {
  const sentences = splitSentences(text)
  const tokens = tokenize(text)
  const freq = wordFreq(tokens)

  if (sentences.length === 0) return { summary: "", bullets: [] as string[], keywords: [] as string[] }

  const desiredPct = length === "short" ? 0.05 : length === "medium" ? 0.10 : 0.15
  const minSent = length === "short" ? 3 : length === "medium" ? 5 : 8
  const n = Math.max(minSent, Math.ceil(sentences.length * desiredPct))

  const scores: number[] = []
  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i]
    const ts = tokenize(s)
    let score = 0
    for (const t of ts) {
      if (freq.has(t)) score += freq.get(t)!
    }
    scores.push(score)
  }

  const idx = sentences.map((_, i) => i)
  idx.sort((a, b) => scores[b] - scores[a])
  const chosenIdx = idx.slice(0, n).sort((a, b) => a - b)
  const chosen = chosenIdx.map(i => sentences[i].trim())

  const keywords = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([w]) => w)

  const bullets = chosen.slice(0, Math.min(6, chosen.length))

  return {
    summary: chosen.join(" "),
    bullets,
    keywords,
  }
}

export function improvementSuggestions(text: string) {
  const s = text || ""
  const out: string[] = []
  if (!/abstract|overview/i.test(s)) out.push("Add an 'Abstract' or 'Overview' at the top summarizing the document in 3–4 lines.")
  if (!/conclusion|summary/i.test(s)) out.push("End with a 'Conclusion' that states the key takeaway and next steps.")
  const avgLen = s.length / Math.max(1, s.split(/\n+/).length)
  if (avgLen > 800) out.push("Break long paragraphs into shorter ones for readability.")
  if ((s.match(/\n\n/g) || []).length < 4) out.push("Use clear section headings and spacing to structure the content.")
  if (!/\d+%|\btable\b|\bfigure\b/i.test(s)) out.push("Consider adding data points or examples to support key claims.")
  return out
}
