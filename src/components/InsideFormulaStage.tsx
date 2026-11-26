import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRightIcon } from './Icons'

interface Props {
  onSceneFocus?: (image: string) => void
  onOpenPlanner: (
    targetLabel: string,
    tab?: 'dose' | 'mix' | 'dealer' | 'track',
    crop?: string,
  ) => void
}

interface FilmStep {
  id: string
  tag: string
  headline: string
  accent: string
  caption: string
  image: string
}

const FILM_STEPS: FilmStep[] = [
  {
    id: 'tear',
    tag: 'TEAR OPEN SEAL',
    headline: 'Moisture-locked foil',
    accent: 'torn fresh at dawn',
    caption: 'Every Nutrifield pouch stays bone-dry until the moment of field preparation.',
    image: '/images/pour/pour-01-tear.jpg',
  },
  {
    id: 'granules',
    tag: 'POUR GRANULES',
    headline: '100% soluble crystals',
    accent: 'cascade into water',
    caption: 'Fine macro-nutrients and organic bio-granules dissolve swiftly with zero residue.',
    image: '/images/pour/pour-02-granules.jpg',
  },
  {
    id: 'oil-cap',
    tag: 'UNSEAL BIO-OIL',
    headline: 'Cold-extracted botanical',
    accent: 'bio-tonic unsealed',
    caption: 'Live rhizosphere consortia and golden botanical oils preserved in dark amber glass.',
    image: '/images/pour/pour-03-oil-cap.jpg',
  },
  {
    id: 'oil-splash',
    tag: 'GOLDEN OIL SPLASH',
    headline: 'Rich bio-oil splashes',
    accent: 'into clear mix',
    caption: 'Active chelated droplets disperse cleanly across every liter without foaming or clogging.',
    image: '/images/pour/pour-04-oil-splash.jpg',
  },
  {
    id: 'dissolve',
    tag: 'READY FOR DRIP',
    headline: 'Crystal-clear nutrition',
    accent: 'ready for every root',
    caption: 'Balanced pH, zero nozzle scaling, and rapid foliar and venturi uptake across acres.',
    image: '/images/pour/pour-05-dissolve-glow.jpg',
  },
]

const STEP_DURATION_MS = 2400

export function InsideFormulaStage({ onSceneFocus, onOpenPlanner }: Props) {
  const [activeIdx, setActiveIdx] = useState(0)
  const sectionRef = useRef<HTMLElement>(null)
  const inViewRef = useRef(false)

  const current = FILM_STEPS[activeIdx] || FILM_STEPS[0]

  // Preload all 5 commercial film frames so crossfades on the single fixed backdrop are instant
  useEffect(() => {
    FILM_STEPS.forEach((step) => {
      const img = new Image()
      img.src = step.image
    })
  }, [])

  // Track visibility & push current film frame directly to the ONE single ContinuousAgroBackdrop
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting && entry.intersectionRatio > 0.3
        if (inViewRef.current) {
          onSceneFocus?.(FILM_STEPS[activeIdx].image)
        }
      },
      { threshold: [0, 0.3, 0.55] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [activeIdx, onSceneFocus])

  // Whenever activeIdx advances while visible, smoothly crossfade the single fixed backdrop
  useEffect(() => {
    if (inViewRef.current) {
      onSceneFocus?.(current.image)
    }
  }, [current.image, onSceneFocus])

  // Silent continuous background playback — ZERO visible step indicators or progress bars
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const id = window.setInterval(() => {
      if (inViewRef.current) {
        setActiveIdx((prev) => (prev + 1) % FILM_STEPS.length)
      }
    }, STEP_DURATION_MS)
    return () => window.clearInterval(id)
  }, [])

  return (
    <section
      id="inside-formula"
      ref={sectionRef}
      className="relative z-10 min-h-[100svh] w-full flex flex-col justify-end bg-transparent overflow-hidden"
    >
      {/* Clean Editorial Overlay Blended Softly Into the Single Unbroken Fixed Backdrop — ZERO Hard Edges, ZERO Progress Dashes */}
      <div className="relative z-20 max-w-7xl mx-auto w-full px-5 sm:px-8 md:px-12 pb-12 sm:pb-16 pt-28 flex flex-col md:flex-row md:items-end justify-between gap-6 text-white">
        <div className="max-w-xl space-y-2.5">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-2"
            >
              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.26em] text-[#F5DFA8] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                FIELD PREPARATION · {current.tag}
              </p>
              <h2 className="font-serif-luxury text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold leading-[1.04] drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]">
                {current.headline}{' '}
                <span className="italic font-normal text-[#F5DFA8]">{current.accent}.</span>
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-[#EFF5F0]/90 leading-relaxed max-w-md drop-shadow-[0_2px_14px_rgba(0,0,0,0.8)]">
                {current.caption}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onOpenPlanner('Acre Mixing & Dose Schedule', 'dose', 'grapes')}
            className="agro-btn-sheen inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#16653B]/92 hover:bg-[#125330] border border-[#4ADE80]/35 text-white text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer shadow-2xl backdrop-blur-md"
          >
            <span>Compute Acre Mix</span>
            <ArrowUpRightIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  )
}
