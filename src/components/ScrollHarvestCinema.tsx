import { useRef } from 'react'
import { HARVEST_STORY_FRAMES } from '../data/nutrifieldCinemaData'
import { ArrowUpRightIcon, ChevronDownIcon } from './Icons'

interface Props {
  storyPos: number
  onOpenPlanner: (
    targetLabel: string,
    tab?: 'dose' | 'mix' | 'dealer' | 'track',
    crop?: string,
  ) => void
}

export function ScrollHarvestCinema({ storyPos, onOpenPlanner }: Props) {
  const sectionRef = useRef<HTMLDivElement>(null)

  const skipStory = () => {
    const nextEl = document.getElementById('crop-programs')
    if (nextEl) {
      nextEl.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const safePos = Number.isFinite(storyPos) ? storyPos : 0
  const nearestIdx = Math.max(
    0,
    Math.min(HARVEST_STORY_FRAMES.length - 1, Math.round(safePos)),
  )
  const activeFrame = HARVEST_STORY_FRAMES[nearestIdx] || HARVEST_STORY_FRAMES[0]
  const textFade = Math.max(0.25, Math.min(1, 1 - Math.abs(safePos - nearestIdx) * 1.45))

  return (
    <section
      id="harvest-story"
      ref={sectionRef}
      className="relative z-10 min-h-[280svh] sm:min-h-[360vh] bg-transparent"
    >
      {/* Hidden preloaded DOM images for asset checks */}
      <div className="sr-only" aria-hidden="true">
        {HARVEST_STORY_FRAMES.map((f) => (
          <img key={f.id} src={f.image} alt={f.headline} />
        ))}
      </div>

      {/* Transparent Sticky Foreground Overlay — Fixed Seamless Backdrop Runs Behind */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(75% 68% at 18% 85%, rgba(6, 16, 10, 0.74) 0%, rgba(6, 16, 10, 0.32) 52%, rgba(6, 16, 10, 0) 100%), linear-gradient(180deg, rgba(6, 16, 10, 0.36) 0%, rgba(6, 16, 10, 0) 26%)',
          }}
        />

        <div className="relative z-10 h-full max-w-7xl mx-auto px-6 md:px-10 flex flex-col justify-end pb-14 sm:pb-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            {/* Merged Floating Luminous Text Block — Zero Step Dots/Bars */}
            <div
              className="max-w-2xl space-y-4 text-white will-change-[opacity,transform]"
              style={{
                opacity: textFade,
                transform: `translate3d(0, ${(1 - textFade) * 14}px, 0)`,
                transition: 'opacity 0.12s linear',
              }}
            >
              <div className="inline-flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.26em] text-[#F5DFA8] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
                <span>{activeFrame.phase}</span>
                <span className="text-white/60">·</span>
                <span className="text-[#86EFAC]">{activeFrame.appliedGrade}</span>
              </div>

              <h1 className="font-serif-luxury text-[2.5rem] sm:text-6xl lg:text-[4.85rem] font-semibold tracking-tight leading-[1.0] text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.75)]">
                {activeFrame.headline}{' '}
                <span className="italic font-medium text-[#F5DFA8]">
                  {activeFrame.accentWord}.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#F4F7F2]/92 max-w-lg leading-relaxed drop-shadow-[0_2px_16px_rgba(0,0,0,0.75)]">
                {activeFrame.caption}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenPlanner('Field Nutrition Schedule', 'dose', activeFrame.cropKey)
                  }
                  className="agro-btn-sheen group inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#16653B] text-white text-xs font-bold uppercase tracking-[0.18em] shadow-2xl border border-[#4ADE80]/30 hover:bg-[#125330] transition-all cursor-pointer"
                >
                  <span>Build Per-Acre Schedule</span>
                  <ArrowUpRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>

            {/* Clean Discreet Skip Story Button */}
            <button
              type="button"
              onClick={skipStory}
              className="self-start sm:self-end inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-black/35 backdrop-blur-md border border-white/25 text-white/90 text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-white/20 hover:text-white transition-all cursor-pointer"
            >
              <span>Skip Story</span>
              <ChevronDownIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
