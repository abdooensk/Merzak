import {hasLocale, NextIntlClientProvider} from 'next-intl'
import {getMessages, setRequestLocale} from 'next-intl/server'
import {notFound} from 'next/navigation'
import {routing} from '@/i18n/routing'
import {MotionProvider} from '@/lib/motion/context'
import {StudioConfigProvider} from '@/lib/studio/config-context'

export default async function LocaleLayout({children, params}: Readonly<{children: React.ReactNode; params: Promise<{locale: string}>}>) {
  const {locale} = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const messages = await getMessages()

  return (
    <NextIntlClientProvider messages={messages}>
      <StudioConfigProvider>
        <MotionProvider>{children}</MotionProvider>
      </StudioConfigProvider>
    </NextIntlClientProvider>
  )
}
