'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import {registerMotionPlugins} from './primitives'

interface MotionContextValue {
  prefersReducedMotion: boolean
  setScrollLocked: (locked: boolean) => void
  scrollToTarget: (selector: string) => void
}

const MotionContext = createContext<MotionContextValue>({
  prefersReducedMotion: false,
  setScrollLocked: () => {},
  scrollToTarget: (selector: string) => {
    if (typeof document !== 'undefined') {
      document.querySelector(selector)?.scrollIntoView({behavior: 'auto'})
    }
  },
})

export function MotionProvider({children}: {children: ReactNode}) {
  const lenisRef = useRef<Lenis | null>(null)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    registerMotionPlugins()

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches)
    syncPreference()

    mediaQuery.addEventListener('change', syncPreference)
    return () => {
      mediaQuery.removeEventListener('change', syncPreference)
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion) {
      if (lenisRef.current) {
        lenisRef.current.destroy()
        lenisRef.current = null
      }
      document.documentElement.classList.remove('lenis', 'lenis-smooth')
      return
    }

    // Only engage Lenis smooth wheel scrolling on fine-pointer desktop devices
    // so native touch momentum on mobile is never hijacked.
    const isFinePointer = window.matchMedia('(pointer: fine)').matches
    if (!isFinePointer) return

    registerMotionPlugins()

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.0,
    })

    lenisRef.current = lenis
    document.documentElement.classList.add('lenis', 'lenis-smooth')

    const onLenisScroll = () => ScrollTrigger.update()
    lenis.on('scroll', onLenisScroll)

    const raf = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(raf)
      lenis.off('scroll', onLenisScroll)
      lenis.destroy()
      lenisRef.current = null
      document.documentElement.classList.remove('lenis', 'lenis-smooth')
    }
  }, [prefersReducedMotion])

  const setScrollLocked = useCallback((locked: boolean) => {
    const lenis = lenisRef.current
    if (lenis) {
      if (locked) {
        lenis.stop()
      } else {
        lenis.start()
      }
    }
    if (typeof document !== 'undefined') {
      document.body.style.overflow = locked ? 'hidden' : ''
    }
  }, [])

  const scrollToTarget = useCallback((selector: string) => {
    if (typeof document === 'undefined') return
    const target = document.querySelector<HTMLElement>(selector)
    if (!target) return
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {offset: 0})
    } else {
      target.scrollIntoView({behavior: prefersReducedMotion ? 'auto' : 'smooth'})
    }
  }, [prefersReducedMotion])

  return (
    <MotionContext.Provider
      value={{prefersReducedMotion, setScrollLocked, scrollToTarget}}
    >
      {children}
    </MotionContext.Provider>
  )
}

export function useMotion() {
  return useContext(MotionContext)
}
