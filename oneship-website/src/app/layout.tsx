import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Oneship - We Source, We Fulfill, You Grow',
  description: 'One-stop cross-border e-commerce dropshipping solution. Product sourcing, warehousing, fulfillment, and global shipping.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
