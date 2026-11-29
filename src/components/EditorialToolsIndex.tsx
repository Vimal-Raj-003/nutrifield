import { useEffect, useRef } from 'react'
import { ArrowUpRightIcon } from './Icons'

interface Props {
  onSceneFocus?: (image: string) => void
  onOpenPlanner: (
    targetLabel: string,
    tab?: 'dose' | 'mix' | 'dealer' | 'track',
    crop?: string,
  ) => void
}

export function EditorialToolsIndex({ onSceneFocus, onOpenPlanner }: Props) {
  const finaleRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = finaleRef.current
    if (!el || !onSceneFocus) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onSceneFocus('/images/scenes/scene-golden-harvest.jpg')
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [onSceneFocus])

  return (
    <div className="relative z-10 bg-transparent">
      {/* Open Panoramic Sunrise Harvest Finale */}
      <section
        id="partner-sanctuary"
        ref={finaleRef}
        className="relative min-h-[82svh] flex items-end overflow-hidden bg-transparent"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,16,10,0) 0%, rgba(6,16,10,0.42) 52%, rgba(6,16,10,0.86) 86%, rgba(6,16,10,0.96) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 md:px-10 py-16 sm:py-20">
          <div className="max-w-2xl text-white space-y-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#F5DFA8]">
              TERRITORY &amp; AGRONOMY DESK
            </p>
            <h2 className="font-serif-luxury text-4xl sm:text-5xl font-semibold leading-[1.04] drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
              Cultivate stronger orchards across every Indian belt.
            </h2>

            <div className="flex flex-wrap gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenPlanner('Acre Dose Schedule', 'dose', 'grapes')}
                className="agro-btn-sheen inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#16653B] text-white text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#125330] cursor-pointer shadow-lg"
              >
                <span>Open Dose Calculator</span>
                <ArrowUpRightIcon className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenPlanner('Dealer & FPO Onboarding', 'dealer')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#C59038] text-white text-xs font-bold uppercase tracking-[0.16em] hover:opacity-95 cursor-pointer shadow-lg"
              >
                <span>Dealer &amp; FPO Desk</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenPlanner('Track & Trial Sample', 'track')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-white/35 bg-white/12 backdrop-blur-md text-white text-xs font-bold uppercase tracking-[0.16em] hover:bg-white/22 cursor-pointer"
              >
                <span>Track Order</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
