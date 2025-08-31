export const metadata = {
  title: "Document Summary Assistant",
  description: "Upload a PDF or image, extract text (OCR), and generate a smart summary."
}

import "./(styles)/globals.css"
import { ReactNode } from "react"

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}
