import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {setRequestLocale} from 'next-intl/server'
import {routing} from '@/i18n/routing'
import {MotionLabView} from '@/components/motion-lab/motion-lab-view'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Merzak Dental Clinic — Motion Lab',
  description:
    'Development-only preview and tuning environment for the Merzak Dental Clinic GSAP hero timeline, mask directions, easing curves, and scroll parallax.',
  robots: {index: false, follow: false},
}

export default async function MotionLabPage({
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
  return <MotionLabView locale={locale as 'ar' | 'fr' | 'en'} />
}
