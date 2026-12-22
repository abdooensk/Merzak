import {notFound} from 'next/navigation'
import {setRequestLocale} from 'next-intl/server'
import {ClinicSite} from '@/components/clinic-site'
import {routing} from '@/i18n/routing'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}))
}

export default async function LocalizedHome({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params
  if (!routing.locales.includes(locale as 'ar' | 'fr' | 'en')) notFound()
  setRequestLocale(locale)
  return <ClinicSite locale={locale as 'ar' | 'fr' | 'en'} />
}
