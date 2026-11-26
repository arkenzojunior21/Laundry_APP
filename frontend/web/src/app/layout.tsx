import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import '@/app/globals.css'

export const metadata: Metadata = {
  title: 'LaundryAPP - No.1 Laundry Express Marketplace',
  description: 'Platform laundry multi-store terdekat dengan harga transparan, pickup 30 menit, express 3 jam. Order via WhatsApp.',
  keywords: ['laundry', 'express', 'pickup', 'marketplace', 'indonesia'],
  authors: [{ name: 'LaundryAPP' }],
  creator: 'LaundryAPP',
  publisher: 'LaundryAPP',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    url: 'https://laundryapp.com',
    siteName: 'LaundryAPP',
    title: 'LaundryAPP - No.1 Laundry Express Marketplace',
    description: 'Platform laundry multi-store terdekat dengan harga transparan, pickup 30 menit, express 3 jam.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'LaundryAPP',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LaundryAPP - No.1 Laundry Express Marketplace',
    description: 'Platform laundry multi-store terdekat dengan harga transparan.',
    images: ['/og-image.png'],
  },
  verification: {
    google: 'google-site-verification-code',
  },
}

export const viewport: Viewport = {
  themeColor: '#14939E',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <meta name="theme-color" content="#14939E" />
      </head>
      <body className="min-h-screen bg-bg font-sans">
        {children}
      </body>
    </html>
  )
}