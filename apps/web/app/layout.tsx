import type { Metadata, Viewport } from 'next'
import { Manrope } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/context/AuthContext'
import { SentryProvider } from '@/app/sentry.client.config'

const manrope = Manrope({
  subsets: ['cyrillic', 'latin'],
  variable: '--font-manrope',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: {
    default: 'Импульс — ИИ-репетитор по школьным предметам',
    template: '%s | Импульс',
  },
  description: 'Персональный ИИ-репетитор для школьников. Понятно и в своём темпе. Первый урок бесплатно, без карты.',
  keywords: ['ИИ-репетитор', 'онлайн обучение', 'школьники', 'ОГЭ', 'ЕГЭ', 'предметы', 'математика', 'физика', 'русский язык'],
  authors: [{ name: 'Импульс' }],
  creator: 'Импульс',
  publisher: 'Импульс',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'ru_RU',
    url: 'https://impulse-tutor.ru',
    siteName: 'Импульс',
    title: 'Импульс — ИИ-репетитор по школьным предметам',
    description: 'Персональный ИИ-репетитор для школьников. Понятно и в своём темпе. Первый урок бесплатно.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Импульс — ИИ-репетитор',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Импульс — ИИ-репетитор',
    description: 'Персональный ИИ-репетитор для школьников. Первый урок бесплатно.',
    images: ['/og-image.png'],
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
  themeColor: '#1F5BFF',
}

export const viewport: Viewport = {
  themeColor: '#1F5BFF',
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
    <html lang="ru" className={manrope.variable} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
        {/* iOS PWA */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Импульс" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <link rel="apple-touch-startup-image" href="/icons/icon-512.png" />
        {/* Theme color for Android */}
        <meta name="theme-color" content="#1F5BFF" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#1F5BFF" media="(prefers-color-scheme: dark)" />
      </head>
      <body className="min-h-screen bg-warmwhite text-graphite antialiased">
        <SentryProvider>
          <AuthProvider>{children}</AuthProvider>
        </SentryProvider>
      </body>
    </html>
  )
}