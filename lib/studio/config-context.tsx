'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  DEFAULT_LIQUID_GLASS_CONFIG,
  parseLiquidGlassConfig,
  type LiquidGlassConfig,
} from '@/lib/optics/config'
import {
  DEFAULT_CLINIC_JOURNEY_CONFIG,
  parseClinicJourneyConfig,
  type ClinicJourneyConfig,
} from '@/lib/journey/config'
import {
  createInitialSnapshot,
  type AdaptiveContrastSnapshot,
} from '@/lib/optics/contrast'

const STORAGE_KEYS = {
  liquidGlass: 'merzak.studio.liquidGlass.v1',
  clinicJourney: 'merzak.studio.clinicJourney.v1',
} as const

interface StudioConfigContextValue {
  liquidGlass: LiquidGlassConfig
  setLiquidGlass: (config: LiquidGlassConfig) => void
  resetLiquidGlass: () => void
  clinicJourney: ClinicJourneyConfig
  setClinicJourney: (config: ClinicJourneyConfig) => void
  resetClinicJourney: () => void
  contrastSnapshot: AdaptiveContrastSnapshot
  setContrastSnapshot: (snapshot: AdaptiveContrastSnapshot) => void
}

const DEFAULT_SNAPSHOT = createInitialSnapshot()

const StudioConfigContext = createContext<StudioConfigContextValue>({
  liquidGlass: DEFAULT_LIQUID_GLASS_CONFIG,
  setLiquidGlass: () => {},
  resetLiquidGlass: () => {},
  clinicJourney: DEFAULT_CLINIC_JOURNEY_CONFIG,
  setClinicJourney: () => {},
  resetClinicJourney: () => {},
  contrastSnapshot: DEFAULT_SNAPSHOT,
  setContrastSnapshot: () => {},
})

export function StudioConfigProvider({children}: {children: ReactNode}) {
  const [liquidGlass, setLiquidGlassState] = useState<LiquidGlassConfig>(
    DEFAULT_LIQUID_GLASS_CONFIG
  )
  const [clinicJourney, setClinicJourneyState] = useState<ClinicJourneyConfig>(
    DEFAULT_CLINIC_JOURNEY_CONFIG
  )
  const [contrastSnapshot, setContrastSnapshotState] = useState<AdaptiveContrastSnapshot>(
    DEFAULT_SNAPSHOT
  )

  useEffect(() => {
    const hydrateLiquidGlass = (rawJson: string) => {
      const parsedRaw = JSON.parse(rawJson) as Record<string, unknown>
      const parsed = parseLiquidGlassConfig(parsedRaw)
      if (!parsed) return
      const version =
        typeof parsedRaw.schemaVersion === 'number' ? parsedRaw.schemaVersion : 1
      if (version < 2) {
        // Safe migration: restore automatic adaptive contrast while preserving all other optical settings
        const migrated: LiquidGlassConfig = {
          ...parsed,
          schemaVersion: 2,
          adaptiveContrast: {
            ...parsed.adaptiveContrast,
            enabled: true,
            override: 'auto',
          },
        }
        setLiquidGlassState(migrated)
        try {
          localStorage.setItem(STORAGE_KEYS.liquidGlass, JSON.stringify(migrated))
        } catch {
          // ignore quota/sandbox errors
        }
        return
      }
      setLiquidGlassState(parsed)
    }

    try {
      const savedGlass = localStorage.getItem(STORAGE_KEYS.liquidGlass)
      if (savedGlass) hydrateLiquidGlass(savedGlass)
      const savedJourney = localStorage.getItem(STORAGE_KEYS.clinicJourney)
      if (savedJourney) {
        const parsed = parseClinicJourneyConfig(JSON.parse(savedJourney))
        if (parsed) setClinicJourneyState(parsed)
      }
    } catch {
      // Ignore storage access or malformed JSON errors
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.liquidGlass && event.newValue) {
        try {
          hydrateLiquidGlass(event.newValue)
        } catch {
          // ignore
        }
      }
      if (event.key === STORAGE_KEYS.clinicJourney && event.newValue) {
        try {
          const parsed = parseClinicJourneyConfig(JSON.parse(event.newValue))
          if (parsed) setClinicJourneyState(parsed)
        } catch {
          // ignore
        }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const setLiquidGlass = useCallback((config: LiquidGlassConfig) => {
    const versioned: LiquidGlassConfig = {
      ...config,
      schemaVersion: 2,
    }
    setLiquidGlassState(versioned)
    try {
      localStorage.setItem(STORAGE_KEYS.liquidGlass, JSON.stringify(versioned))
    } catch {
      // ignore quota/sandbox errors
    }
  }, [])

  const resetLiquidGlass = useCallback(() => {
    setLiquidGlassState(DEFAULT_LIQUID_GLASS_CONFIG)
    try {
      localStorage.removeItem(STORAGE_KEYS.liquidGlass)
    } catch {
      // ignore
    }
  }, [])

  const setClinicJourney = useCallback((config: ClinicJourneyConfig) => {
    setClinicJourneyState(config)
    try {
      localStorage.setItem(STORAGE_KEYS.clinicJourney, JSON.stringify(config))
    } catch {
      // ignore
    }
  }, [])

  const resetClinicJourney = useCallback(() => {
    setClinicJourneyState(DEFAULT_CLINIC_JOURNEY_CONFIG)
    try {
      localStorage.removeItem(STORAGE_KEYS.clinicJourney)
    } catch {
      // ignore
    }
  }, [])

  const setContrastSnapshot = useCallback((snapshot: AdaptiveContrastSnapshot) => {
    setContrastSnapshotState(snapshot)
  }, [])

  return (
    <StudioConfigContext.Provider
      value={{
        liquidGlass,
        setLiquidGlass,
        resetLiquidGlass,
        clinicJourney,
        setClinicJourney,
        resetClinicJourney,
        contrastSnapshot,
        setContrastSnapshot,
      }}
    >
      {children}
    </StudioConfigContext.Provider>
  )
}

export function useStudioConfig() {
  return useContext(StudioConfigContext)
}
