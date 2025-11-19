import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Kindle Book Generator AI',
  description: 'Generate professional Kindle books with AI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
