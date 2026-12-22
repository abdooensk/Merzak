'use client'

import {useEffect, useState} from 'react'
import type {AdaptiveContrastSnapshot} from '@/lib/optics/contrast'

export type ContrastDiagnosticOverride = 'auto' | 'dark' | 'light'

export const CONTRAST_BUILD_ID = 'mz-contrast-fix-20261222-r2'

interface LiveComputedReadout {
  viewportWidth: number
  wordmarkFill: string
  subtitleFill: string
  hamburgerStroke: string
  langColor: string
  localStorageOverride: string
}

const INITIAL_READOUT: LiveComputedReadout = {
  viewportWidth: 0,
  wordmarkFill: '—',
  subtitleFill: '—',
  hamburgerStroke: '—',
  langColor: '—',
  localStorageOverride: '—',
}

function readLiveComputed(): LiveComputedReadout {
  const header = document.querySelector<HTMLElement>('header.mz-header')
  const wm = header?.querySelector<SVGPathElement>('.mz-logo-path-wordmark')
  const sub = header?.querySelector<SVGPathElement>('.mz-logo-path-subtitle')
  const menuPath = header?.querySelector<SVGElement>(
    '.mz-menu-btn svg path, .mz-menu-btn svg line, .mz-menu-btn svg polyline'
  )
  const langInactive =
    header?.querySelector<HTMLElement>('.mz-desktop-lang .mz-lang-link:not(.is-active)') ??
    header?.querySelector<HTMLElement>('.mz-desktop-lang .mz-lang-link')

  let lsSummary = 'none (auto)'
  try {
    const raw = localStorage.getItem('merzak.studio.liquidGlass.v1')
    if (raw) {
      const parsed = JSON.parse(raw) as {
        schemaVersion?: number
        adaptiveContrast?: {enabled?: boolean; override?: string}
      }
      const ac = parsed.adaptiveContrast
      lsSummary = `v${parsed.schemaVersion ?? 1} · enabled=${String(ac?.enabled ?? true)} · override=${ac?.override ?? 'auto'}`
    }
  } catch {
    lsSummary = 'unreadable'
  }

  return {
    viewportWidth: window.innerWidth,
    wordmarkFill: wm ? getComputedStyle(wm).fill : 'n/a',
    subtitleFill: sub ? getComputedStyle(sub).fill : 'n/a',
    hamburgerStroke: menuPath ? getComputedStyle(menuPath).stroke : 'n/a',
    langColor: langInactive ? getComputedStyle(langInactive).color : 'n/a',
    localStorageOverride: lsSummary,
  }
}

export function ContrastDebugPanel({
  snapshot,
  diagnosticOverride,
  onChangeOverride,
  resolvedTheme,
}: {
  snapshot: AdaptiveContrastSnapshot
  diagnosticOverride: ContrastDiagnosticOverride
  onChangeOverride: (next: ContrastDiagnosticOverride) => void
  resolvedTheme: 'dark' | 'light'
}) {
  const [enabled, setEnabled] = useState(false)
  const [readout, setReadout] = useState<LiveComputedReadout>(INITIAL_READOUT)

  useEffect(() => {
    if (process.env.NODE_ENV === 'production') return
    const params = new URLSearchParams(window.location.search)
    if (params.get('debugContrast') === '1') {
      setEnabled(true)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    const update = () => setReadout(readLiveComputed())
    update()
    const timer = window.setInterval(update, 180)
    window.addEventListener('scroll', update, {passive: true})
    window.addEventListener('resize', update, {passive: true})
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [enabled, resolvedTheme, diagnosticOverride, snapshot])

  if (process.env.NODE_ENV === 'production' || !enabled) return null

  const activeMethod =
    diagnosticOverride === 'auto'
      ? snapshot.method
      : `diagnostic-force-${diagnosticOverride}`

  return (
    <aside
      data-contrast-ignore=""
      data-contrast-debug-panel=""
      dir="ltr"
      aria-label="Adaptive contrast diagnostics"
      className="mz-contrast-debug"
    >
      <div className="mz-contrast-debug-head">
        <strong>Contrast Diagnostics</strong>
        <span className="mz-contrast-debug-build">{CONTRAST_BUILD_ID}</span>
      </div>

      <dl className="mz-contrast-debug-grid">
        <dt>Viewport</dt>
        <dd>{readout.viewportWidth}px</dd>
        <dt>Section</dt>
        <dd>
          {snapshot.sectionId} ({snapshot.sectionLabel})
        </dd>
        <dt>Detected bg</dt>
        <dd>
          <span
            className="mz-contrast-debug-swatch"
            style={{backgroundColor: snapshot.effectiveBgHex}}
          />
          {snapshot.effectiveBgHex}
        </dd>
        <dt>Luminance</dt>
        <dd>{snapshot.surfaceLuminance.toFixed(3)}</dd>
        <dt>Resolved theme</dt>
        <dd data-debug-resolved-theme={resolvedTheme}>
          {resolvedTheme === 'dark' ? 'DARK TEXT (#29231E)' : 'WHITE TEXT (#FCFAF6)'}
        </dd>
        <dt>Wordmark fill</dt>
        <dd data-debug-wordmark-fill={readout.wordmarkFill}>{readout.wordmarkFill}</dd>
        <dt>Subtitle fill</dt>
        <dd>{readout.subtitleFill}</dd>
        <dt>Hamburger stroke</dt>
        <dd data-debug-hamburger-stroke={readout.hamburgerStroke}>
          {readout.hamburgerStroke}
        </dd>
        <dt>Lang text color</dt>
        <dd data-debug-lang-color={readout.langColor}>{readout.langColor}</dd>
        <dt>localStorage</dt>
        <dd>{readout.localStorageOverride}</dd>
        <dt>Method</dt>
        <dd>{activeMethod}</dd>
      </dl>

      <div className="mz-contrast-debug-actions" role="group" aria-label="Force navigation theme">
        <button
          type="button"
          data-debug-btn="auto"
          className={diagnosticOverride === 'auto' ? 'is-active' : ''}
          onClick={() => onChangeOverride('auto')}
        >
          AUTO
        </button>
        <button
          type="button"
          data-debug-btn="dark"
          className={diagnosticOverride === 'dark' ? 'is-active' : ''}
          onClick={() => onChangeOverride('dark')}
        >
          FORCE DARK TEXT
        </button>
        <button
          type="button"
          data-debug-btn="light"
          className={diagnosticOverride === 'light' ? 'is-active' : ''}
          onClick={() => onChangeOverride('light')}
        >
          FORCE WHITE TEXT
        </button>
      </div>
    </aside>
  )
}
