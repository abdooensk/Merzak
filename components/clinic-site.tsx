'use client'

import {useEffect, useLayoutEffect, useRef, useState} from 'react'
import {useTranslations} from 'next-intl'
import gsap from 'gsap'
import {ArrowDown, ArrowUpRight, Menu, X} from 'lucide-react'
import {Link, usePathname} from '@/i18n/routing'
import {PROVISIONAL_HERO_ASSET} from '@/lib/assets/clinic-media'
import {
  DEFAULT_HERO_MOTION_DESKTOP,
  DEFAULT_HERO_MOTION_MOBILE,
} from '@/lib/motion/config'
import {useMotion} from '@/lib/motion/context'
import {buildHeroTimeline, createHeroParallax} from '@/lib/motion/primitives'
import {MerzakLogo} from '@/components/brand/merzak-logo'
import {ClinicJourney} from '@/components/clinic/clinic-journey'
import {LiquidGlass, LiquidGlassButton} from '@/components/optics/liquid-glass'
import {useAdaptiveNavContrast} from '@/components/optics/use-adaptive-nav-contrast'
import {
  ContrastDebugPanel,
  type ContrastDiagnosticOverride,
} from '@/components/optics/contrast-debug-panel'
import type {AdaptiveTheme} from '@/lib/optics/contrast'
import {useStudioConfig} from '@/lib/studio/config-context'
import {BookingForm} from './booking-form'

type Locale = 'ar' | 'fr' | 'en'

function LanguageSwitcher({
  locale,
  adaptiveTheme = 'light',
  onSelect,
}: {
  locale: Locale
  adaptiveTheme?: AdaptiveTheme
  onSelect?: () => void
}) {
  const pathname = usePathname()
  const isLightText = adaptiveTheme === 'light'
  const options: {code: Locale; label: string}[] = [
    {code: 'ar', label: 'عربي'},
    {code: 'fr', label: 'FR'},
    {code: 'en', label: 'EN'},
  ]

  return (
    <LiquidGlass
      variant={isLightText ? 'lang' : 'lang-scrolled'}
      radius={999}
      ariaLabel="Language"
      className="mz-lang-glass"
      contentClassName="mz-lang-switcher"
    >
      {options.map((option) => (
        <Link
          key={option.code}
          href={pathname}
          locale={option.code}
          onClick={onSelect}
          aria-current={locale === option.code ? 'page' : undefined}
          className={
            locale === option.code ? 'mz-lang-link is-active' : 'mz-lang-link'
          }
        >
          {option.label}
        </Link>
      ))}
    </LiquidGlass>
  )
}

function SiteHeader({
  locale,
  onOpenTrack,
}: {
  locale: Locale
  onOpenTrack: () => void
}) {
  const t = useTranslations('navigation')
  const {setScrollLocked, scrollToTarget} = useMotion()
  const {liquidGlass, setContrastSnapshot} = useStudioConfig()
  const adaptive = liquidGlass.adaptiveContrast
  const headerRef = useRef<HTMLElement>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [diagOverride, setDiagOverride] = useState<ContrastDiagnosticOverride>('auto')

  const contrast = useAdaptiveNavContrast({
    headerRef,
    config: adaptive,
    onSnapshot: setContrastSnapshot,
  })

  // Single authoritative theme source controlling EVERY visible header control
  const resolvedTheme: AdaptiveTheme =
    diagOverride === 'auto' ? contrast.activeTheme : diagOverride
  const isLightFg = resolvedTheme === 'light'

  const links = [
    ['#philosophy', t('philosophy')],
    ['#spaces', t('spaces')],
    ['#care', t('care')],
    ['#team', t('team')],
    ['#contact', t('contact')],
  ] as const

  // Ensure no legacy GSAP inline style overrides linger on the header element
  useLayoutEffect(() => {
    const header = headerRef.current
    if (!header) return
    gsap.killTweensOf(header)
    header.style.removeProperty('color')
    header.style.removeProperty('--mz-nav-fg')
    header.style.removeProperty('--mz-actions-fg')
    header.style.removeProperty('--mz-logo-wordmark')
    header.style.removeProperty('--mz-logo-subtitle')
    header.style.removeProperty('--mz-logo-line')
    header.style.removeProperty('--lg-adaptive-bg')
    header.style.removeProperty('--lg-adaptive-border')
    header.style.removeProperty('--lg-adaptive-shadow')
    header.style.removeProperty('--lg-adaptive-indicator-bg')
    header.style.removeProperty('--lg-adaptive-indicator-fg')
    header.style.removeProperty('--lg-adaptive-cta-bg')
    header.style.removeProperty('--lg-adaptive-cta-border')
    header.style.removeProperty('--lg-adaptive-cta-fg')
    header.style.removeProperty('--lg-adaptive-chip-bg')
    header.style.removeProperty('--lg-adaptive-chip-border')
    header.style.removeProperty('--lg-adaptive-chip-fg')
  }, [resolvedTheme])

  useEffect(() => {
    setScrollLocked(drawerOpen)
    return () => setScrollLocked(false)
  }, [drawerOpen, setScrollLocked])

  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  function handleNavClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) {
    event.preventDefault()
    setDrawerOpen(false)
    scrollToTarget(href)
  }

  return (
    <>
      <header
        ref={headerRef}
        data-contrast-ignore=""
        data-nav-resolved-theme={resolvedTheme}
        data-contrast-theme={resolvedTheme}
        data-brand-theme={resolvedTheme}
        data-nav-theme={resolvedTheme}
        data-actions-theme={resolvedTheme}
        data-contrast-section={contrast.sectionId}
        data-contrast-method={
          diagOverride === 'auto'
            ? contrast.method
            : `diagnostic-force-${diagOverride}`
        }
        data-contrast-ratio={contrast.contrastRatio.toFixed(2)}
        data-contrast-luminance={contrast.surfaceLuminance.toFixed(3)}
        data-contrast-mixed={contrast.isMixed ? 'true' : 'false'}
        data-contrast-override={diagOverride === 'auto' ? adaptive.override : diagOverride}
        className={`mz-header ${isLightFg ? 'is-on-dark' : 'is-on-light is-scrolled'}`}
      >
        <LiquidGlass
          variant="nav-adaptive"
          radius={999}
          className="mz-header-glass"
          contentClassName="mz-header-inner"
        >
          <Link
            href="/"
            locale={locale}
            data-hero-logo
            className="mz-brand"
            aria-label={t('brandFull')}
          >
            <MerzakLogo
              layout="horizontal"
              theme={resolvedTheme === 'light' ? 'light' : 'original'}
              alt={t('brandFull')}
              className="mz-header-logo"
              animated
            />
          </Link>

          <nav className="mz-nav" aria-label="Main navigation">
            {links.map(([href, label]) => (
              <a
                key={href}
                href={href}
                data-hero-nav
                className="mz-nav-link"
                onClick={(event) => handleNavClick(event, href)}
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="mz-header-actions">
            <div data-hero-nav className="mz-desktop-lang">
              <LanguageSwitcher locale={locale} adaptiveTheme={resolvedTheme} />
            </div>

            <button
              type="button"
              data-hero-nav
              className="mz-header-track"
              onClick={onOpenTrack}
            >
              {t('track')}
            </button>

            <a
              href="#booking"
              data-hero-nav
              className="mz-header-cta"
              onClick={(event) => handleNavClick(event, '#booking')}
            >
              <span>{t('book')}</span>
              <ArrowUpRight size={14} strokeWidth={1.6} className="rtl-flip" aria-hidden="true" />
            </a>

            <div className="mz-menu-wrap">
              <LiquidGlass
                variant={resolvedTheme === 'light' ? 'icon' : 'icon-scrolled'}
                radius={999}
                interactive
                className="mz-menu-glass"
              >
                <button
                  type="button"
                  className="mz-menu-btn"
                  aria-label={drawerOpen ? t('close') : t('menu')}
                  aria-expanded={drawerOpen}
                  aria-controls="mobile-nav-drawer"
                  onClick={() => setDrawerOpen((prev) => !prev)}
                >
                  {drawerOpen ? (
                    <X size={20} strokeWidth={1.6} stroke="currentColor" aria-hidden="true" />
                  ) : (
                    <Menu size={20} strokeWidth={1.6} stroke="currentColor" aria-hidden="true" />
                  )}
                </button>
              </LiquidGlass>
            </div>
          </div>
        </LiquidGlass>
      </header>

      <ContrastDebugPanel
        snapshot={contrast}
        diagnosticOverride={diagOverride}
        onChangeOverride={setDiagOverride}
        resolvedTheme={resolvedTheme}
      />

      {/* Mobile Optical Navigation Drawer */}
      <div
        className={drawerOpen ? 'mz-drawer-backdrop is-open' : 'mz-drawer-backdrop'}
        aria-hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        id="mobile-nav-drawer"
        className={drawerOpen ? 'mz-drawer is-open' : 'mz-drawer'}
        aria-label="Mobile navigation"
        aria-hidden={!drawerOpen}
      >
        <LiquidGlass
          variant="drawer"
          radius={26}
          className="mz-drawer-glass"
          contentClassName="mz-drawer-inner"
        >
          <div className="mz-drawer-head">
            <MerzakLogo
              layout="horizontal"
              theme="original"
              alt={t('brandFull')}
              className="mz-drawer-logo"
            />
            <button
              type="button"
              className="mz-drawer-close"
              aria-label={t('close')}
              onClick={() => setDrawerOpen(false)}
            >
              <X size={22} strokeWidth={1.5} />
            </button>
          </div>

          <nav className="mz-drawer-nav" aria-label="Drawer links">
            {links.map(([href, label], index) => (
              <a
                key={href}
                href={href}
                className="mz-drawer-link"
                onClick={(event) => handleNavClick(event, href)}
              >
                <span className="mz-drawer-index num-tabular">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{label}</span>
              </a>
            ))}
          </nav>

          <div className="mz-drawer-actions">
            <a
              href="#booking"
              className="mz-drawer-primary"
              onClick={(event) => handleNavClick(event, '#booking')}
            >
              <span>{t('book')}</span>
              <ArrowUpRight size={16} className="rtl-flip" aria-hidden="true" />
            </a>

            <button
              type="button"
              className="mz-drawer-track"
              onClick={() => {
                setDrawerOpen(false)
                onOpenTrack()
              }}
            >
              <span>{t('track')}</span>
              <ArrowUpRight size={15} className="rtl-flip" aria-hidden="true" />
            </button>

            <div className="mz-drawer-lang">
              <LanguageSwitcher locale={locale} adaptiveTheme="dark" onSelect={() => setDrawerOpen(false)} />
            </div>
          </div>
        </LiquidGlass>
      </aside>
    </>
  )
}

function TrackTicketDialog({
  open,
  onClose,
  onGoBooking,
}: {
  open: boolean
  onClose: () => void
  onGoBooking: () => void
}) {
  const t = useTranslations('trackDialog')
  const {setScrollLocked} = useMotion()

  useEffect(() => {
    if (!open) return
    setScrollLocked(true)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      setScrollLocked(false)
    }
  }, [open, onClose, setScrollLocked])

  if (!open) return null

  return (
    <div
      className="mz-dialog-overlay"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="track-ticket-title"
        className="mz-dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mz-dialog-head">
          <h2 id="track-ticket-title" className="mz-dialog-title">
            {t('title')}
          </h2>
          <button
            type="button"
            className="mz-dialog-close"
            aria-label={t('close')}
            onClick={onClose}
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>
        <p className="mz-dialog-body">{t('body')}</p>
        <div className="mz-dialog-actions">
          <button
            type="button"
            className="mz-dialog-primary"
            onClick={onGoBooking}
          >
            <span>{t('action')}</span>
            <ArrowUpRight size={15} className="rtl-flip" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="mz-dialog-secondary"
            onClick={onClose}
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  )
}

function Hero({
  locale,
  onOpenTrack,
}: {
  locale: Locale
  onOpenTrack: () => void
}) {
  const t = useTranslations('hero')
  const {scrollToTarget} = useMotion()
  const lines = t('title').split('\n')

  return (
    <section
      className="mz-hero"
      id="top"
      data-contrast-surface="hero"
      data-surface-color="#4A3B2D"
      data-surface-label="Hero — Waiting Lounge Photo"
      data-surface-scrim="0.34"
      data-surface-scrim-color="#29231E"
    >
      {/* Layer 1: Real clinic photograph (masked reveal + subtle scroll parallax) */}
      <div className="mz-hero-media-frame" data-hero-mask>
        <div className="mz-hero-parallax" data-hero-parallax>
          <img
            src={PROVISIONAL_HERO_ASSET.src}
            alt={PROVISIONAL_HERO_ASSET.alt[locale]}
            referrerPolicy="no-referrer"
            data-hero-image
            data-contrast-media=""
            className="mz-hero-photo"
          />
        </div>
      </div>

      {/* Layer 2: Subtle directional architectural contrast scrim */}
      <div className="mz-hero-scrim" aria-hidden="true" />

      {/* Architectural top & vertical side framing lines */}
      <div className="mz-hero-frame-lines" aria-hidden="true" />

      {/* Layer 3 & 4: Editorial headline, supporting line, and ticket/discovery actions */}
      <div className="mz-hero-content">
        <p className="mz-hero-eyebrow" data-hero-eyebrow>
          <span className="mz-eyebrow-rule" aria-hidden="true" />
          <span>{t('eyebrow')}</span>
        </p>

        <h1 className="mz-hero-title">
          {lines.map((line, index) => (
            <span key={index} className="mz-hero-line-mask">
              <span className="mz-hero-line-inner" data-hero-line>
                {line}
              </span>
            </span>
          ))}
        </h1>

        <p className="mz-hero-body" data-hero-supporting>
          {t('body')}
        </p>

        <div className="mz-hero-ctas">
          <LiquidGlassButton
            href="#booking"
            variant="cta-primary"
            radius={999}
            dataHeroCta
            onClick={(event) => {
              event.preventDefault()
              scrollToTarget('#booking')
            }}
          >
            <span>{t('cta')}</span>
            <ArrowUpRight size={16} strokeWidth={1.6} className="rtl-flip" aria-hidden="true" />
          </LiquidGlassButton>

          <LiquidGlassButton
            href="#spaces"
            variant="cta-secondary"
            radius={999}
            dataHeroCta
            onClick={(event) => {
              event.preventDefault()
              scrollToTarget('#spaces')
            }}
          >
            <span>{t('secondaryCta')}</span>
          </LiquidGlassButton>

          <button
            type="button"
            data-hero-cta
            className="mz-hero-track-link"
            onClick={onOpenTrack}
          >
            <span>{t('track')}</span>
            <ArrowUpRight size={14} strokeWidth={1.5} className="rtl-flip" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Layer 5: Minimal architectural detail and scroll indicator */}
      <div className="mz-hero-foot" data-hero-scroll>
        <span className="mz-hero-note">{t('note')}</span>
        <a
          href="#philosophy"
          className="mz-hero-scroll"
          onClick={(event) => {
            event.preventDefault()
            scrollToTarget('#philosophy')
          }}
        >
          <span>{t('scroll')}</span>
          <ArrowDown size={14} strokeWidth={1.5} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}

function Philosophy() {
  const t = useTranslations('intro')
  return <section
    className="philosophy section-pad"
    id="philosophy"
    data-contrast-surface="philosophy"
    data-surface-color="#F6F2EA"
    data-surface-label="Philosophy (Warm Ivory)"
  >
    <div className="section-kicker"><span className="eyebrow">{t('eyebrow')}</span><span className="gold-rule" /></div>
    <div className="philosophy-content">
      <h2 className="display-title">{t('title')}</h2>
      <div className="philosophy-copy"><p>{t('body')}</p><span className="signature">{t('signature')}</span></div>
    </div>
    <span className="philosophy-glyph" aria-hidden="true">M.</span>
  </section>
}


function Specialties() {
  const t = useTranslations('specialties')
  const items = [
    {id: '01', title: t('one'), body: t('oneBody')},
    {id: '02', title: t('two'), body: t('twoBody')},
    {id: '03', title: t('three'), body: t('threeBody')},
  ]
  return <section
    className="specialties section-pad"
    id="care"
    data-contrast-surface="specialties"
    data-surface-color="#29231E"
    data-surface-label="Specialties (Espresso)"
  >
    <div className="specialties-heading"><p className="eyebrow">{t('eyebrow')}</p><h2 className="display-title">{t('title')}</h2><p className="body-copy">{t('body')}</p></div>
    <div className="specialty-list">
      {items.map((item) => <article className="specialty-row" key={item.id}>
        <span className="specialty-index">{item.id}</span>
        <h3>{item.title}</h3>
        <p>{item.body}</p>
        <ArrowUpRight className="specialty-arrow" size={19} strokeWidth={1.3} aria-hidden="true" />
      </article>)}
    </div>
  </section>
}

function MedicalTeam() {
  const t = useTranslations('team')
  return <section
    className="team-section section-pad"
    id="team"
    data-contrast-surface="team"
    data-surface-color="#F6F2EA"
    data-surface-label="Medical Team (Warm Ivory)"
  >
    <div className="team-heading"><p className="eyebrow">{t('eyebrow')}</p><h2 className="display-title">{t('title')}</h2><p className="body-copy">{t('body')}</p></div>
    <div className="team-placeholders">
      {[0, 1].map((i) => <article className="team-person" key={i}>
        <div className="portrait-placeholder"><span aria-hidden="true">{i === 0 ? '01' : '02'}</span><small>{t('label')}</small></div>
        <h3>{t('doctor')}</h3><p>{t('role')}</p>
      </article>)}
    </div>
  </section>
}

function PatientExperience() {
  const t = useTranslations('experience')
  const steps = [{title: t('one'), body: t('oneBody')}, {title: t('two'), body: t('twoBody')}, {title: t('three'), body: t('threeBody')}]
  return <section
    className="experience-section section-pad"
    data-contrast-surface="experience"
    data-surface-color="#F6F2EA"
    data-surface-label="Patient Experience (Warm Ivory)"
  >
    <div className="experience-title"><p className="eyebrow">{t('eyebrow')}</p><h2 className="display-title">{t('title')}</h2></div>
    <div className="experience-steps">{steps.map((step, index) => <article className="experience-step" key={step.title}><span className="step-mark" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><h3>{step.title}</h3><p>{step.body}</p></article>)}</div>
  </section>
}

function Testimonials() {
  const t = useTranslations('testimonials')
  return <section
    className="testimonial-section section-pad"
    data-contrast-surface="testimonials"
    data-surface-color="#EAE1D4"
    data-surface-label="Testimonials (Soft Sand)"
  >
    <div className="testimonial-heading"><p className="eyebrow">{t('eyebrow')}</p><h2 className="display-title">{t('title')}</h2></div>
    <div className="testimonial-quote"><span className="quote-mark" aria-hidden="true">“</span><p>{t('placeholder')}</p><span className="testimonial-attribution">{t('attribution')}</span></div>
  </section>
}

function Contact() {
  const t = useTranslations('contact')
  return <section
    className="contact-section section-pad"
    id="contact"
    data-contrast-surface="contact"
    data-surface-color="#F6F2EA"
    data-surface-label="Contact (Warm Ivory)"
  >
    <div className="contact-heading"><p className="eyebrow">{t('eyebrow')}</p><h2 className="display-title">{t('title')}</h2><a className="whatsapp-link" href="#contact" aria-label={t('wa')}>{t('wa')} <ArrowUpRight size={16} /></a></div>
    <div className="contact-details">
      <div><span>{t('address')}</span><p>{t('addressValue')}</p></div><div><span>{t('phone')}</span><p>{t('phoneValue')}</p></div><div><span>{t('hours')}</span><p>{t('hoursValue')}</p></div>
      <p className="map-placeholder">{t('map')}</p>
    </div>
  </section>
}

function Footer() {
  const t = useTranslations('footer')
  const nav = useTranslations('navigation')
  return (
    <footer
      className="site-footer"
      data-contrast-surface="footer"
      data-surface-color="#29231E"
      data-surface-label="Footer (Espresso)"
    >
      <a href="#top" className="mz-footer-brand" aria-label={nav('brandFull')}>
        <MerzakLogo
          layout="vertical"
          theme="light"
          alt={nav('brandFull')}
          className="mz-footer-logo"
        />
      </a>
      <p>{t('line')}</p>
      <span>© {new Date().getFullYear()} {t('rights')}</span>
    </footer>
  )
}

export function ClinicSite({locale}: {locale: Locale}) {
  const booking = useTranslations('booking')
  const contact = useTranslations('contact')
  const {prefersReducedMotion, scrollToTarget} = useMotion()
  const heroStageRef = useRef<HTMLDivElement>(null)
  const [trackOpen, setTrackOpen] = useState(false)
  const isRtl = locale === 'ar'

  useLayoutEffect(() => {
    const root = heroStageRef.current
    if (!root || prefersReducedMotion) return

    let ctx: gsap.Context | null = null
    try {
      ctx = gsap.context(() => {
        const isMobile = window.matchMedia('(max-width: 760px)').matches
        const activeConfig = isMobile
          ? DEFAULT_HERO_MOTION_MOBILE
          : DEFAULT_HERO_MOTION_DESKTOP

        buildHeroTimeline({
          root,
          config: activeConfig,
          isRtl,
        })

        const heroSection = root.querySelector<HTMLElement>('.mz-hero')
        const parallaxLayer = root.querySelector<HTMLElement>('[data-hero-parallax]')
        if (heroSection && parallaxLayer) {
          const effectiveIntensity = isMobile
            ? activeConfig.parallax.intensity * activeConfig.parallax.mobileFactor
            : activeConfig.parallax.intensity
          createHeroParallax(heroSection, parallaxLayer, effectiveIntensity)
        }
      }, root)
    } catch {
      // Fail-safe: ensure all elements remain visible if animation initialization fails
      root
        .querySelectorAll<HTMLElement>(
          '[data-hero-mask], [data-hero-image], [data-hero-logo], [data-hero-nav], [data-hero-eyebrow], [data-hero-line], [data-hero-supporting], [data-hero-cta], [data-hero-scroll]'
        )
        .forEach((el) => {
          el.style.opacity = '1'
          el.style.transform = 'none'
          el.style.clipPath = 'none'
        })
    }

    return () => {
      ctx?.revert()
    }
  }, [isRtl, prefersReducedMotion])

  return (
    <main className={`clinic-site locale-${locale}`}>
      <div ref={heroStageRef} className="mz-hero-shell">
        <SiteHeader
          locale={locale}
          onOpenTrack={() => setTrackOpen(true)}
        />
        <Hero locale={locale} onOpenTrack={() => setTrackOpen(true)} />
      </div>

      <TrackTicketDialog
        open={trackOpen}
        onClose={() => setTrackOpen(false)}
        onGoBooking={() => {
          setTrackOpen(false)
          scrollToTarget('#booking')
        }}
      />

      <Philosophy />
      <ClinicJourney locale={locale} />
      <Specialties /><MedicalTeam /><PatientExperience /><Testimonials />
      <section
        className="booking-section section-pad"
        id="booking"
        data-contrast-surface="booking"
        data-surface-color="#29231E"
        data-surface-label="Booking (Espresso)"
      >
        <div className="booking-intro"><p className="eyebrow">{booking('eyebrow')}</p><h2 className="display-title">{booking('title')}</h2><p className="body-copy">{booking('body')}</p><a className="whatsapp-link" href="#contact">{contact('wa')} <ArrowUpRight size={16} /></a></div>
        <BookingForm />
      </section>
      <Contact /><Footer />
    </main>
  )
}
