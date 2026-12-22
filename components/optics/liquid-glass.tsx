'use client'

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEventHandler,
  type PointerEventHandler,
  type ReactNode,
} from 'react'
import {
  computeOpticalFilterParams,
  type LiquidGlassConfig,
} from '@/lib/optics/config'
import {
  generateDisplacementDataUrl,
  supportsBackdropSvgFilter,
} from '@/lib/optics/displacement-map'
import {useStudioConfig} from '@/lib/studio/config-context'

export type LiquidGlassVariant =
  | 'nav'
  | 'nav-adaptive'
  | 'nav-scrolled'
  | 'cta-primary'
  | 'cta-secondary'
  | 'lang'
  | 'lang-scrolled'
  | 'icon'
  | 'icon-scrolled'
  | 'drawer'
  | 'probe'

interface LiquidGlassProps {
  children: ReactNode
  variant?: LiquidGlassVariant
  className?: string
  contentClassName?: string
  style?: CSSProperties
  radius?: number
  configOverride?: LiquidGlassConfig
  interactive?: boolean
  id?: string
  ariaLabel?: string
  onPointerMove?: PointerEventHandler<HTMLDivElement>
}

export function LiquidGlass({
  children,
  variant = 'cta-secondary',
  className = '',
  contentClassName = '',
  style,
  radius = 999,
  configOverride,
  interactive = false,
  id,
  ariaLabel,
  onPointerMove,
}: LiquidGlassProps) {
  const {liquidGlass} = useStudioConfig()
  const config = configOverride ?? liquidGlass
  const rawId = useId()
  const filterId = `mz-lg-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const rootRef = useRef<HTMLDivElement>(null)

  const [dims, setDims] = useState<{w: number; h: number; r: number}>({
    w: 240,
    h: 56,
    r: Math.min(radius, 28),
  })
  const [svgFilterSupported, setSvgFilterSupported] = useState(false)
  const [pointer, setPointer] = useState<{x: number; y: number; active: boolean}>({
    x: 50,
    y: 50,
    active: false,
  })
  const [pressed, setPressed] = useState(false)

  useEffect(() => {
    setSvgFilterSupported(supportsBackdropSvgFilter())
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    const measure = () => {
      const rect = el.getBoundingClientRect()
      const w = Math.max(32, Math.round(rect.width))
      const h = Math.max(28, Math.round(rect.height))
      const computedRadius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || radius
      const effectiveRadius = Math.min(computedRadius, Math.min(w, h) * 0.5)
      setDims((prev) => {
        if (
          Math.abs(prev.w - w) < 2 &&
          Math.abs(prev.h - h) < 2 &&
          Math.abs(prev.r - effectiveRadius) < 1
        ) {
          return prev
        }
        return {w, h, r: effectiveRadius}
      })
    }

    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [radius])

  const optical = useMemo(() => computeOpticalFilterParams(config), [config])

  const displacementUrl = useMemo(() => {
    if (!svgFilterSupported) return ''
    return generateDisplacementDataUrl(dims.w, dims.h, dims.r, config.curvature)
  }, [svgFilterSupported, dims.w, dims.h, dims.r, config.curvature])

  const useChromaticSplit =
    svgFilterSupported &&
    config.chromaticSplit > 0.05 &&
    optical.redScale - optical.blueScale >= 0.4

  const handlePointerMove: PointerEventHandler<HTMLDivElement> = useCallback(
    (event) => {
      const el = rootRef.current
      if (el) {
        const rect = el.getBoundingClientRect()
        const px = Math.max(0, Math.min(100, ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100))
        const py = Math.max(0, Math.min(100, ((event.clientY - rect.top) / Math.max(1, rect.height)) * 100))
        setPointer({x: px, y: py, active: true})
      }
      onPointerMove?.(event)
    },
    [onPointerMove]
  )

  const handlePointerLeave = useCallback(() => {
    setPointer((prev) => ({...prev, active: false}))
    setPressed(false)
  }, [])

  const handlePointerDown = useCallback(() => {
    if (interactive) setPressed(true)
  }, [interactive])

  const handlePointerUp = useCallback(() => {
    setPressed(false)
  }, [])

  const backdropFilterValue =
    svgFilterSupported && displacementUrl && optical.effectiveScale > 0.25
      ? `url(#${filterId}) blur(${config.blurSecondary}px) saturate(1.08) brightness(1.01)`
      : `blur(${Math.max(6, config.blurSecondary + 4)}px) saturate(1.12) brightness(1.01)`

  const cssVars = {
    '--lg-px': `${pointer.x.toFixed(1)}%`,
    '--lg-py': `${pointer.y.toFixed(1)}%`,
    '--lg-tint-alpha': String(config.transparency),
    '--lg-blur': `${config.blurSecondary}px`,
    '--lg-edge-opacity': String(optical.fresnelOpacity),
    '--lg-spec-opacity': String(
      pointer.active ? Math.min(1, optical.specularOpacity * 1.2) : optical.specularOpacity * 0.72
    ),
    '--lg-dur': `${config.animationDuration}ms`,
    '--lg-ease': config.animationEase,
    '--lg-hover-sx': String(optical.hoverScaleX),
    '--lg-hover-sy': String(optical.hoverScaleY),
    '--lg-press-sx': String(optical.pressScaleX),
    '--lg-press-sy': String(optical.pressScaleY),
    borderRadius: radius >= 999 ? '9999px' : `${radius}px`,
    ...style,
  } as CSSProperties

  return (
    <div
      ref={rootRef}
      id={id}
      aria-label={ariaLabel}
      data-liquid-glass={variant}
      data-refraction-mode={svgFilterSupported && displacementUrl ? 'svg-displacement' : 'fallback'}
      data-pressed={pressed ? 'true' : 'false'}
      data-pointer-active={pointer.active ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`mz-lg mz-lg--${variant} ${interactive ? 'is-interactive' : ''} ${className}`}
      style={cssVars}
    >
      {/* Inline SVG Displacement Filter (Chromium/Blink native real-time edge refraction) */}
      {svgFilterSupported && displacementUrl ? (
        <svg
          aria-hidden="true"
          className="mz-lg-svg-defs"
          width="0"
          height="0"
          focusable="false"
        >
          <defs>
            <filter
              id={filterId}
              x="0"
              y="0"
              width={dims.w}
              height={dims.h}
              filterUnits="userSpaceOnUse"
              primitiveUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={displacementUrl}
                x="0"
                y="0"
                width={dims.w}
                height={dims.h}
                preserveAspectRatio="none"
                result="dispMap"
              />
              {useChromaticSplit ? (
                <>
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="dispMap"
                    scale={optical.redScale}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="dispR"
                  />
                  <feColorMatrix
                    in="dispR"
                    type="matrix"
                    values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                    result="chanR"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="dispMap"
                    scale={optical.greenScale}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="dispG"
                  />
                  <feColorMatrix
                    in="dispG"
                    type="matrix"
                    values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                    result="chanG"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="dispMap"
                    scale={optical.blueScale}
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="dispB"
                  />
                  <feColorMatrix
                    in="dispB"
                    type="matrix"
                    values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                    result="chanB"
                  />
                  <feBlend in="chanR" in2="chanG" mode="screen" result="rg" />
                  <feBlend in="rg" in2="chanB" mode="screen" />
                </>
              ) : (
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="dispMap"
                  scale={optical.effectiveScale}
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
              )}
            </filter>
          </defs>
        </svg>
      ) : null}

      {/* Background-only optical refraction surface — NEVER blurs foreground */}
      <span
        aria-hidden="true"
        className="mz-lg-backdrop"
        style={{
          backdropFilter: backdropFilterValue,
          WebkitBackdropFilter: backdropFilterValue,
        }}
      />

      {/* Curved meniscus Fresnel rim & pointer-reactive caustic sheen */}
      <span aria-hidden="true" className="mz-lg-rim" />
      <span aria-hidden="true" className="mz-lg-caustic" />

      {/* Crisp foreground content layer */}
      <div className={`mz-lg-content ${contentClassName}`}>{children}</div>
    </div>
  )
}

export function LiquidGlassButton({
  children,
  variant = 'cta-primary',
  className = '',
  radius = 999,
  configOverride,
  onClick,
  ariaLabel,
  type = 'button',
  href,
  dataHeroCta,
}: {
  children: ReactNode
  variant?: LiquidGlassVariant
  className?: string
  radius?: number
  configOverride?: LiquidGlassConfig
  onClick?: MouseEventHandler<HTMLElement>
  ariaLabel?: string
  type?: 'button' | 'submit'
  href?: string
  dataHeroCta?: boolean
}) {
  const inner = href ? (
    <a
      href={href}
      onClick={onClick}
      aria-label={ariaLabel}
      className="mz-lg-hit"
    >
      {children}
    </a>
  ) : (
    <button
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      className="mz-lg-hit"
    >
      {children}
    </button>
  )

  return (
    <div {...(dataHeroCta ? {'data-hero-cta': ''} : {})} className={`mz-lg-wrap ${className}`}>
      <LiquidGlass
        variant={variant}
        radius={radius}
        configOverride={configOverride}
        interactive
      >
        {inner}
      </LiquidGlass>
    </div>
  )
}
