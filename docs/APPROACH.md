**Approach (<=200 words)**

I built a simple, production-ready Next.js 14 (TypeScript) app that runs entirely in the browser for the heavy work, so it deploys cleanly to Vercel without native dependencies. PDFs are parsed client‑side via `pdfjs-dist` and images use `tesseract.js` (WASM) for OCR. Both libraries load their workers/models from CDNs, keeping the serverless footprint small and consistent across environments.

For summarization, I implemented an extractive method: the document is split into sentences, tokenized, and scored using word-frequency weighting while ignoring stopwords and numbers. The top‑scoring sentences are selected in the original order. Length presets (short/medium/long) map to a percentage of the total with sensible minimums, and we also surface keywords and “key points” as quick bullets. Simple heuristics generate improvement suggestions (e.g., recommend adding an Abstract/Conclusion, breaking paragraphs, or using headings) to satisfy the UX requirement.

The UI avoids glassmorphism and uses Tailwind for a clean, responsive layout. The app shows loading states for reading/OCR and handles common errors (unsupported formats, empty text). No external keys are required; however, the design allows swapping in an API route for LLM summaries if desired.
