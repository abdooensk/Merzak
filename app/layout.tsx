import type {Metadata, Viewport} from 'next'
import {Alexandria, Cormorant_Garamond, DM_Sans} from 'next/font/google'
import {getLocale} from 'next-intl/server'
import './globals.css'

const alexandria = Alexandria({subsets: ['arabic', 'latin'], variable: '--font-alexandria', display: 'swap'})
const dmSans = DM_Sans({subsets: ['latin'], variable: '--font-dm-sans', display: 'swap'})
const cormorant = Cormorant_Garamond({subsets: ['latin'], variable: '--font-cormorant', display: 'swap', weight: ['400', '500', '600']})

export const metadata: Metadata = {
  title: 'Clinic name — Thoughtful dental care',
  description: 'A considered dental clinic experience in Casablanca. Clinic name, details and photography are temporary placeholders.',
  generator: 'v0.app',
  icons: {icon: '/icon.svg', apple: '/apple-icon.png'},
}

export const viewport: Viewport = {colorScheme: 'light', themeColor: '#F6F2EA', width: 'device-width', initialScale: 1}

export default async function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  const locale = await getLocale()
  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={`bg-background ${alexandria.variable} ${dmSans.variable} ${cormorant.variable}`}>
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
