import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'My Todo',
  description: 'Next.js Todo App',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="h-full">
      <body>{children}</body>
    </html>
  )
}
