import type { Metadata, Viewport } from 'next'
import { Fredoka, Plus_Jakarta_Sans } from 'next/font/google'
import type { ReactNode } from 'react'
import './globals.css'
import { AppProvider } from '@/components/app-provider'
import { OfflineBanner, ServiceWorkerRegister } from '@/components/pwa'
import { ToastProvider } from '@/components/ui/toast'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jakarta',
})

const fredoka = Fredoka({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-fredoka',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: {
    default: 'Elimu KE — Kenyan CBC Learning Platform',
    template: '%s • Elimu KE',
  },
  description:
    'A learner-centred CBC/CBE learning platform for Kenyan students, teachers, parents and school administrators. Lessons, quizzes, revision, a digital library and career exploration.',
  applicationName: 'Elimu KE',
  manifest: '/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Elimu KE', statusBarStyle: 'default' },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180' }],
  },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fffdf2' },
    { media: '(prefers-color-scheme: dark)', color: '#0a100d' },
  ],
}

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('elimu.theme')||'system';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${fredoka.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-bg font-sans text-fg antialiased">
        <AppProvider>
          <ToastProvider>
            <OfflineBanner />
            {children}
            <ServiceWorkerRegister />
          </ToastProvider>
        </AppProvider>
      </body>
    </html>
  )
}
