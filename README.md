# Document Summary Assistant (Next.js + TypeScript)

Upload a PDF / image / TXT → extract text (PDF parsing or OCR via Tesseract.js) → generate an extractive summary with key points and suggestions. No glassmorphism; mobile‑friendly; Vercel‑ready.

## Stack
- Next.js 14 (App Router, TypeScript)
- `pdfjs-dist` for PDF text extraction (client-side)
- `tesseract.js` for on-device OCR (client-side, English)
- Simple extractive summarizer (no API key required)
- TailwindCSS for clean, responsive styling

## Run locally
```
npm install
npm run dev
```

## Deploy to Vercel
```
npm i -g vercel
vercel
vercel --prod
```

## Features
- Drag-and-drop or file picker
- PDF parsing + Image OCR
- Summary length options (short / medium / long)
- Key points + keywords
- Improvement suggestions
- Download summary as `.txt`
- Loading states and basic errors

## Notes
- Tesseract.js downloads `eng` model at runtime from its CDN.
- PDF.js worker is loaded from a CDN for compatibility with Vercel/Turbopack.
- If you want LLM-based summaries, you can add an API route that uses your provider key. The app already works without it.
