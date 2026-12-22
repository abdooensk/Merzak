import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {setRequestLocale} from 'next-intl/server'
import {routing} from '@/i18n/routing'
import {DesignLabView} from '@/components/design-lab/design-lab-view'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Merzak Dental Clinic — Design Lab',
  description: 'Development-only preview of Warm Architectural Luxury design tokens, typography, spacing, buttons, and verified photography.',
  robots: {index: false, follow: false},
}

export default async function DesignLabPage({
  params,
}: {
  params: Promise<{locale: string}>
}) {
  if (process.env.NODE_ENV !== 'development') {
    notFound()
  }

  const {locale} = await params
  if (!routing.locales.includes(locale as 'ar' | 'fr' | 'en')) {
    notFound()
  }

  setRequestLocale(locale)
  return <DesignLabView locale={locale as 'ar' | 'fr' | 'en'} />
}
