"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import { extractTextFromPdf } from "@/lib/pdf"
import { extractTextFromImage } from "@/lib/ocr"
import { summarizeExtractive, improvementSuggestions, type SummaryLength } from "@/lib/summarize"

type Stage = "idle" | "reading" | "summarizing" | "done"

export default function Page() {
  const [fileName, setFileName] = useState<string>("")
  const [rawText, setRawText] = useState<string>("")
  const [progress, setProgress] = useState<number>(0)
  const [stage, setStage] = useState<Stage>("idle")
  const [length, setLength] = useState<SummaryLength>("medium")
  const [summary, setSummary] = useState<string>("")
  const [bullets, setBullets] = useState<string[]>([])
  const [keywords, setKeywords] = useState<string[]>([])
  const [error, setError] = useState<string>("")
  const inputRef = useRef<HTMLInputElement>(null)

  const readableSize = useMemo(() => {
    return rawText.length.toLocaleString()
  }, [rawText])

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files || !files[0]) return
    setError("")
    const file = files[0]
    setFileName(file.name)
    setRawText("")
    setSummary("")
    setBullets([])
    setKeywords([])
    setProgress(0)
    setStage("reading")

    try {
      const type = file.type.toLowerCase()
      let text = ""
      if (type.includes("pdf") || file.name.toLowerCase().endsWith(".pdf")) {
        text = await extractTextFromPdf(file, (p) => setProgress(p))
      } else if (type.startsWith("image/") || /\.(png|jpg|jpeg|bmp)$/i.test(file.name)) {
        text = await extractTextFromImage(file, (p) => setProgress(p))
      } else if (type.includes("text/") || file.name.toLowerCase().endsWith(".txt")) {
        text = await file.text()
        setProgress(1)
      } else {
        throw new Error("Unsupported file type. Please upload a PDF, image, or TXT file.")
      }
      setRawText(text.trim())
      setStage("idle")
    } catch (e: any) {
      setError(e?.message || "Failed to read the file.")
      setStage("idle")
    }
  }, [])

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    handleFiles(e.dataTransfer.files)
  }, [handleFiles])

  const onBrowse = useCallback(() => {
    inputRef.current?.click()
  }, [])

  const onGenerate = useCallback(async () => {
    if (!rawText) return
    setStage("summarizing")
    setError("")
    try {
      const res = summarizeExtractive(rawText, length)
      setSummary(res.summary)
      setBullets(res.bullets)
      setKeywords(res.keywords)
      setStage("done")
    } catch (e: any) {
      setError(e?.message || "Failed to generate summary.")
      setStage("idle")
    }
  }, [rawText, length])

  const onReset = useCallback(() => {
    setFileName("")
    setRawText("")
    setProgress(0)
    setStage("idle")
    setSummary("")
    setBullets([])
    setKeywords([])
    setError("")
  }, [])

  const onDownload = useCallback(() => {
    const blob = new Blob([`Summary (\${length})\n\n${summary}\n\nKey Points:\n- ${bullets.join("\n- ")}\n\nKeywords: ${keywords.join(", ")}`], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "document-summary.txt"
    a.click()
    URL.revokeObjectURL(url)
  }, [summary, bullets, keywords, length])

  return (
    <main className="min-h-screen">
      <header className="border-b border-white/10">
        <div className="container container-max py-6 flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-bold">Document Summary Assistant</h1>
          <a href="https://vercel.com/new" target="_blank" className="btn btn-secondary">Deploy</a>
        </div>
      </header>

      <div className="container container-max py-6 sm:py-10 grid gap-6">
        <section className="card p-4 sm:p-6">
          <h2 className="text-lg font-semibold mb-4">Upload</h2>
          <div
            onDrop={onDrop}
            onDragOver={(e) => e.preventDefault()}
            className="rounded-xl border border-dashed border-white/20 p-6 sm:p-10 text-center cursor-pointer hover:border-white/30 transition"
            onClick={onBrowse}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.bmp,.txt,image/*,application/pdf,text/plain"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <p className="text-sm text-[var(--muted)]">Drag & Drop a PDF / Image / TXT file, or click to browse</p>
            {fileName && <p className="mt-2 text-sm">Selected: <span className="font-mono">{fileName}</span></p>}
          </div>

          {stage === "reading" && (
            <div className="mt-4">
              <div className="h-2 bg-black/30 rounded">
                <div className="h-2 rounded bg-[var(--accent)]" style={{ width: `${Math.round(progress*100)}%` }} />
              </div>
              <p className="text-xs text-[var(--muted)] mt-2">Reading… {Math.round(progress*100)}%</p>
            </div>
          )}

          {error && <p className="mt-3 text-red-400 text-sm">{error}</p>}
        </section>

        <section className="card p-4 sm:p-6 grid gap-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Summarize</h2>
              <p className="text-sm text-[var(--muted)]">Extracted text: {readableSize} chars</p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="len" className="text-sm">Length</label>
              <select
                id="len"
                value={length}
                onChange={(e) => setLength(e.target.value as SummaryLength)}
                className="bg-[#0f1320] border border-white/10 rounded-md px-3 py-2 text-sm"
              >
                <option value="short">short</option>
                <option value="medium">medium</option>
                <option value="long">long</option>
              </select>
              <button className="btn" onClick={onGenerate} disabled={!rawText || stage === "summarizing"}>
                {stage === "summarizing" ? "Summarizing…" : "Generate"}
              </button>
              <button className="btn btn-secondary" onClick={onReset}>Reset</button>
            </div>
          </div>

          {summary && (
            <div className="grid gap-4">
              <div className="flex flex-wrap gap-2 items-center">
                {keywords.map((k) => (
                  <span key={k} className="px-2 py-1 rounded-md text-xs bg-black/30 border border-white/10">{k}</span>
                ))}
              </div>
              <div className="grid gap-2">
                <h3 className="font-semibold">Summary</h3>
                <p className="text-sm leading-6 text-[var(--text)]/90">{summary}</p>
              </div>
              {!!bullets.length && (
                <div>
                  <h3 className="font-semibold mb-1">Key Points</h3>
                  <ul className="list-disc pl-6 text-sm leading-6">
                    {bullets.map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                </div>
              )}
              <div className="flex gap-2">
                <button className="btn" onClick={onDownload}>Download .txt</button>
              </div>
            </div>
          )}
        </section>

        {!!rawText && (
          <section className="card p-4 sm:p-6 grid gap-4">
            <h2 className="text-lg font-semibold">Improvement Suggestions</h2>
            <ul className="list-disc pl-6 text-sm leading-6">
              {improvementSuggestions(rawText).map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </section>
        )}

        {!!rawText && (
          <section className="card p-4 sm:p-6 grid gap-2">
            <details>
              <summary className="cursor-pointer select-none text-sm">Show original text</summary>
              <pre className="mt-3 whitespace-pre-wrap text-xs text-[var(--muted)]">{rawText}</pre>
            </details>
          </section>
        )}
      </div>

      <footer className="py-10 text-center text-xs text-[var(--muted)]">
        Built for the assessment – no external AI key required.
      </footer>
    </main>
  )
}
