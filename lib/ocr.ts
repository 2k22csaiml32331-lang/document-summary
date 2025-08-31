import Tesseract from "tesseract.js"

export async function extractTextFromImage(
  file: File,
  onProgress?: (p: number) => void
): Promise<string> {
  const { data } = await Tesseract.recognize(file, "eng", {
    logger: (m) => {
      if (m.status === "recognizing text" && typeof m.progress === "number" && onProgress) {
        onProgress(m.progress)
      }
    },
  })
  return data.text || ""
}
