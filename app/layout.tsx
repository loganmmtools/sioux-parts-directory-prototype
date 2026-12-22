import type { Metadata, Viewport } from 'next'
import './globals.css'
export const metadata: Metadata = { title: 'Sioux Replacement Parts | M&M Tool Parts', description: 'Private sample parts directory for Datta.', robots: { index: false, follow: false } }
export const viewport: Viewport = { themeColor: '#102637', colorScheme: 'light' }
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en" className="bg-background"><body className="font-sans">{children}</body></html>
}
