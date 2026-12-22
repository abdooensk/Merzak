'use client'

import {useId, useMemo} from 'react'
import {
  MERZAK_GRADIENT,
  MERZAK_SYMBOL_BOUNDS,
  MERZAK_SYMBOL_PATH,
  MERZAK_THEME_COLORS,
  MERZAK_WORDMARK_BOUNDS,
  MERZAK_WORDMARK_ONLY_BOUNDS,
  MERZAK_WORDMARK_PATHS,
} from '@/lib/brand/merzak-paths'
import type {
  BrandAlignment,
  BrandLayout,
  BrandTheme,
} from '@/lib/brand/config'

export interface MerzakLogoProps {
  layout?: BrandLayout
  theme?: BrandTheme
  symbolScale?: number
  wordmarkScale?: number
  gap?: number
  alignment?: BrandAlignment
  showSubtitle?: boolean
  alt?: string
  className?: string
  height?: number
  width?: number
  animated?: boolean
}

export function MerzakLogo({
  layout = 'horizontal',
  theme = 'original',
  symbolScale = 1,
  wordmarkScale = 1,
  gap,
  alignment = 'center',
  showSubtitle = true,
  alt = 'Merzak Dental Clinic',
  className = '',
  height,
  width,
  animated = false,
}: MerzakLogoProps) {
  const reactId = useId()
  const safeId = useMemo(() => reactId.replace(/[^a-zA-Z0-9_-]/g, ''), [reactId])
  const gradId = `merzakGrad-${safeId}`
  const titleId = `merzakTitle-${safeId}`

  const colors = MERZAK_THEME_COLORS[theme]
  const wmBounds = showSubtitle
    ? MERZAK_WORDMARK_BOUNDS
    : MERZAK_WORDMARK_ONLY_BOUNDS

  const geometry = useMemo(() => {
    const sym = MERZAK_SYMBOL_BOUNDS

    if (layout === 'symbol') {
      const pad = 16
      const s = symbolScale
      const w = sym.width * s
      const h = sym.height * s
      const vbW = w + pad * 2
      const vbH = h + pad * 2
      const tx = pad - sym.minX * s
      const ty = pad - sym.minY * s
      return {
        viewBox: `0 0 ${vbW.toFixed(2)} ${vbH.toFixed(2)}`,
        aspect: vbW / vbH,
        symbolTransform: `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s.toFixed(4)})`,
        wordmarkTransform: '',
      }
    }

    if (layout === 'vertical') {
      const pad = 18
      const effectiveGap = gap ?? 92
      const s = symbolScale
      const wScale = wordmarkScale
      const symW = sym.width * s
      const symH = sym.height * s
      const wmW = wmBounds.width * wScale
      const wmH = wmBounds.height * wScale
      const contentW = Math.max(symW, wmW)
      const vbW = contentW + pad * 2
      const vbH = symH + effectiveGap + wmH + pad * 2

      const computeX = (itemW: number) => {
        if (alignment === 'start') return pad
        if (alignment === 'end') return pad + contentW - itemW
        return pad + (contentW - itemW) / 2
      }

      const symX = computeX(symW)
      const wmX = computeX(wmW)
      const txSym = symX - sym.minX * s
      const tySym = pad - sym.minY * s
      const txWm = wmX - wmBounds.minX * wScale
      const tyWm = pad + symH + effectiveGap - wmBounds.minY * wScale

      return {
        viewBox: `0 0 ${vbW.toFixed(2)} ${vbH.toFixed(2)}`,
        aspect: vbW / vbH,
        symbolTransform: `translate(${txSym.toFixed(2)} ${tySym.toFixed(2)}) scale(${s.toFixed(4)})`,
        wordmarkTransform: `translate(${txWm.toFixed(2)} ${tyWm.toFixed(2)}) scale(${wScale.toFixed(4)})`,
      }
    }

    // Horizontal composition (default)
    const pad = 16
    const effectiveGap = gap ?? 46
    const s = 0.34 * symbolScale
    const wScale = wordmarkScale
    const symW = sym.width * s
    const symH = sym.height * s
    const wmW = wmBounds.width * wScale
    const wmH = wmBounds.height * wScale
    const contentH = Math.max(symH, wmH)
    const vbW = symW + effectiveGap + wmW + pad * 2
    const vbH = contentH + pad * 2

    const computeY = (itemH: number) => {
      if (alignment === 'start') return pad
      if (alignment === 'end') return pad + contentH - itemH
      return pad + (contentH - itemH) / 2
    }

    const symY = computeY(symH)
    const wmY = computeY(wmH)
    const txSym = pad - sym.minX * s
    const tySym = symY - sym.minY * s
    const txWm = pad + symW + effectiveGap - wmBounds.minX * wScale
    const tyWm = wmY - wmBounds.minY * wScale

    return {
      viewBox: `0 0 ${vbW.toFixed(2)} ${vbH.toFixed(2)}`,
      aspect: vbW / vbH,
      symbolTransform: `translate(${txSym.toFixed(2)} ${tySym.toFixed(2)}) scale(${s.toFixed(4)})`,
      wordmarkTransform: `translate(${txWm.toFixed(2)} ${tyWm.toFixed(2)}) scale(${wScale.toFixed(4)})`,
    }
  }, [alignment, gap, layout, symbolScale, wmBounds, wordmarkScale])

  const resolvedWidth =
    width ?? (height ? Math.round(height * geometry.aspect) : undefined)
  const resolvedHeight =
    height ?? (width ? Math.round(width / geometry.aspect) : undefined)

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={geometry.viewBox}
      width={resolvedWidth}
      height={resolvedHeight}
      role="img"
      aria-labelledby={titleId}
      preserveAspectRatio="xMidYMid meet"
      className={`mz-logo-svg mz-logo-layout-${layout} mz-logo-theme-${theme} ${className}`.trim()}
      data-brand-logo={layout}
      data-brand-theme={theme}
      data-brand-animated={animated ? 'true' : undefined}
    >
      <title id={titleId}>{alt}</title>
      <defs>
        <linearGradient
          id={gradId}
          x1={MERZAK_GRADIENT.x1}
          y1={MERZAK_GRADIENT.y1}
          x2={MERZAK_GRADIENT.x2}
          y2={MERZAK_GRADIENT.y2}
          gradientUnits="userSpaceOnUse"
        >
          {MERZAK_GRADIENT.stops.map((stop) => (
            <stop
              key={stop.offset}
              offset={stop.offset}
              stopColor={stop.color}
            />
          ))}
        </linearGradient>
      </defs>

      <g
        data-logo-symbol={animated ? '' : undefined}
        data-brand-group="Merzak_Tooth_Mark"
      >
        <g transform={geometry.symbolTransform}>
          <path
            fillRule="evenodd"
            d={MERZAK_SYMBOL_PATH}
            fill={`url(#${gradId})`}
          />
        </g>
      </g>

      {layout !== 'symbol' ? (
        <g
          data-logo-wordmark={animated ? '' : undefined}
          data-brand-group="Luxury_Wordmark"
        >
          <g transform={geometry.wordmarkTransform}>
            <path
              className="mz-logo-path-wordmark"
              d={MERZAK_WORDMARK_PATHS.wordmark}
              fill={`var(--mz-logo-wordmark, ${colors.wordmark})`}
            />
            {showSubtitle ? (
              <>
                <path
                  className="mz-logo-path-line"
                  d={MERZAK_WORDMARK_PATHS.leftLine}
                  fill={`var(--mz-logo-line, ${colors.lines})`}
                />
                <path
                  className="mz-logo-path-subtitle"
                  d={MERZAK_WORDMARK_PATHS.subtitle}
                  fill={`var(--mz-logo-subtitle, ${colors.subtitle})`}
                />
                <path
                  className="mz-logo-path-line"
                  d={MERZAK_WORDMARK_PATHS.rightLine}
                  fill={`var(--mz-logo-line, ${colors.lines})`}
                />
              </>
            ) : null}
          </g>
        </g>
      ) : null}
    </svg>
  )
}
