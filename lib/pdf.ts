import * as pdfjsLib from "pdfjs-dist"

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"

export async function extractTextFromPdf(file: File, onProgress?: (p: number) => void): Promise<string> {
  const ab = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: ab }).promise
  let out: string[] = []
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const text = (content.items as any[]).map((it: any) => it.str).join(" ")
    out.push(text)
    if (onProgress) onProgress(i / pdf.numPages)
  }
  return out.join("\n\n")
}
