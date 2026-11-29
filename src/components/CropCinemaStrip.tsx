import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { CROP_ACCORDION_CARDS } from '../data/nutrifieldCinemaData'
import { ArrowUpRightIcon } from './Icons'

interface Props {
  onSceneFocus?: (image: string) => void
  onOpenPlanner: (
    targetLabel: string,
    tab?: 'dose' | 'mix' | 'dealer' | 'track',
    crop?: string,
  ) => void
}

export function CropCinemaStrip({ onSceneFocus, onOpenPlanner }: Props) {
  const [activeId, setActiveId] = useState(CROP_ACCORDION_CARDS[0].id)
  const sectionRef = useRef<HTMLElement>(null)

  const activeCrop =
    CROP_ACCORDION_CARDS.find((c) => c.id === activeId) || CROP_ACCORDION_CARDS[0]

  useEffect(() => {
    const el = sectionRef.current
    if (!el || !onSceneFocus) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onSceneFocus(activeCrop.image)
        }
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [activeCrop.image, onSceneFocus])

  return (
    <section
      id="crop-programs"
      ref={sectionRef}
      className="relative z-10 py-24 px-5 md:px-10 bg-transparent"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 text-white">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#86EFAC] mb-3">
              REGIONAL CROP PROTOCOLS
            </p>
            <h2 className="font-serif-luxury text-4xl sm:text-5xl font-semibold leading-[1.06] drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]">
              Tailored nutrition across India&apos;s{' '}
              <span className="italic font-normal text-[#F5DFA8]">leading belts.</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onOpenPlanner('Custom Crop Schedule', 'dose', activeCrop.cropKey)}
            className="self-start md:self-auto inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#16653B] text-white text-xs font-bold uppercase tracking-[0.16em] border border-[#4ADE80]/35 hover:bg-[#125330] transition-colors cursor-pointer shadow-xl"
          >
            <span>Open Acre Calculator</span>
            <ArrowUpRightIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Restored Expandable Visual Crop Photo Panels */}
        <div className="flex flex-col lg:flex-row gap-4 lg:h-[430px]">
          {CROP_ACCORDION_CARDS.map((crop) => {
            const isActive = crop.id === activeId
            return (
              <motion.div
                key={crop.id}
                layout
                onMouseEnter={() => {
                  setActiveId(crop.id)
                  onSceneFocus?.(crop.image)
                }}
                onClick={() => {
                  setActiveId(crop.id)
                  onSceneFocus?.(crop.image)
                }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className={`relative rounded-[28px] overflow-hidden cursor-pointer border transition-all duration-500 min-h-[220px] lg:min-h-0 ${
                  isActive
                    ? 'lg:flex-[2.6] border-[#F5DFA8]/60 shadow-[0_28px_60px_rgba(0,0,0,0.45)]'
                    : 'lg:flex-1 border-white/15 hover:border-white/35'
                }`}
              >
                <img
                  src={crop.image}
                  alt={crop.title}
                  className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ${
                    isActive ? 'scale-105' : 'scale-100'
                  }`}
                />
                <div
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    isActive
                      ? 'bg-gradient-to-t from-[#06130C]/90 via-[#06130C]/28 to-[#06130C]/60'
                      : 'bg-gradient-to-t from-[#06130C]/85 via-[#06130C]/35 to-[#06130C]/65'
                  }`}
                />

                <div className="relative z-10 h-full p-6 sm:p-7 flex flex-col justify-between text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#86EFAC]">
                      {crop.region}
                    </span>
                    {isActive && (
                      <span className="px-3 py-1 rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F5DFA8]">
                        {crop.cycle}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3
                      className={`font-serif-luxury font-semibold leading-tight transition-all ${
                        isActive ? 'text-3xl sm:text-4xl mb-2' : 'text-2xl'
                      }`}
                    >
                      {crop.title}
                    </h3>

                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35 }}
                        className="space-y-4"
                      >
                        <p className="text-sm sm:text-base text-[#EBF3EE]/90 max-w-md leading-relaxed">
                          {crop.tagline}
                        </p>

                        <div className="flex flex-wrap gap-2">
                          {crop.metrics.map((metric) => (
                            <span
                              key={metric}
                              className="px-3 py-1 rounded-full bg-black/35 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white/95"
                            >
                              {metric}
                            </span>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onOpenPlanner(crop.title, 'dose', crop.cropKey)
                          }}
                          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F5DFA8] hover:text-white transition-colors cursor-pointer pt-1"
                        >
                          <span>Compute Schedule</span>
                          <ArrowUpRightIcon className="w-3.5 h-3.5" />
                        </button>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
