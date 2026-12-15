import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Mei ID Photo Tool",
  description: "MEI 证件照制作与 AI 换装",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
