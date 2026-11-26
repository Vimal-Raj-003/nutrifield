import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { HARVEST_STORY_FRAMES } from '../data/nutrifieldCinemaData'
import { damp } from '../lib/motion'

interface Props {
  theme: 'light' | 'dark'
  contextScene: string | null
  onStoryPos?: (pos: number) => void
}

const STORY_IMAGES = HARVEST_STORY_FRAMES.map((f) => f.image)

export function ContinuousAgroBackdrop({ theme, contextScene, onStoryPos }: Props) {
  const imgRefs = useRef<(HTMLImageElement | null)[]>([])
  const contextWrapRef = useRef<HTMLDivElement>(null)
  const targetPosRef = useRef(0)
  const currentPosRef = useRef(0)
  const pastStoryRef = useRef(0)
  const onStoryPosRef = useRef(onStoryPos)

  useEffect(() => {
    onStoryPosRef.current = onStoryPos
  }, [onStoryPos])

  useEffect(() => {
    const storyCount = STORY_IMAGES.length
    const maxIdx = storyCount - 1

    let rafId = 0
    let running = false
    let prev = performance.now()
    let lastReported = -1

    const applyVisuals = (rawPos: number) => {
      const pos = Number.isFinite(rawPos) ? Math.max(0, Math.min(maxIdx, rawPos)) : 0
      const i0 = Math.floor(pos)
      const i1 = Math.min(maxIdx, i0 + 1)
      const frac = pos - i0
      const eased = 0.5 - 0.5 * Math.cos(Math.PI * frac)

      for (let i = 0; i < STORY_IMAGES.length; i++) {
        const el = imgRefs.current[i]
        if (!el) continue
        if (i === i0 && i === i1) {
          el.style.opacity = '1'
          el.style.transform = 'scale(1.03) translate3d(0,0,0)'
          el.style.zIndex = '2'
        } else if (i === i0) {
          el.style.opacity = '1'
          el.style.transform = `scale(${(1.03 + frac * 0.045).toFixed(4)}) translate3d(0,0,0)`
          el.style.zIndex = '1'
        } else if (i === i1) {
          el.style.opacity = eased.toFixed(4)
          el.style.transform = `scale(${(1.07 - frac * 0.03).toFixed(4)}) translate3d(0,0,0)`
          el.style.zIndex = '2'
        } else {
          el.style.opacity = '0'
          el.style.zIndex = '0'
        }
      }

      if (contextWrapRef.current) {
        contextWrapRef.current.style.opacity = pastStoryRef.current.toFixed(3)
      }

      if (onStoryPosRef.current && Math.abs(lastReported - pos) > 0.008) {
        lastReported = pos
        onStoryPosRef.current(pos)
      }
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000))
      prev = now

      currentPosRef.current = damp(currentPosRef.current, targetPosRef.current, 5.2, dt)
      if (!Number.isFinite(currentPosRef.current)) currentPosRef.current = 0

      applyVisuals(currentPosRef.current)

      if (Math.abs(targetPosRef.current - currentPosRef.current) > 0.0015) {
        rafId = requestAnimationFrame(tick)
      } else {
        currentPosRef.current = targetPosRef.current
        applyVisuals(currentPosRef.current)
        running = false
      }
    }

    const kick = () => {
      if (!running) {
        running = true
        prev = performance.now()
        rafId = requestAnimationFrame(tick)
      }
    }

    const computeTarget = () => {
      const storyEl = document.getElementById('harvest-story')
      const y = window.scrollY || 0
      const vh = Math.max(1, window.innerHeight || 800)

      if (storyEl && storyEl.offsetHeight > vh) {
        const storyScrollable = Math.max(1, storyEl.offsetHeight - vh)
        const p = Math.max(0, Math.min(1, y / storyScrollable))
        targetPosRef.current = p * maxIdx

        // Smoothly crossfade from Step 5 into the live section-matched moving orchard backdrop
        const fadeStart = storyScrollable - vh * 0.15
        const fadeEnd = storyScrollable + vh * 0.45
        pastStoryRef.current = Math.max(0, Math.min(1, (y - fadeStart) / Math.max(1, fadeEnd - fadeStart)))
        if (contextWrapRef.current) {
          contextWrapRef.current.style.opacity = pastStoryRef.current.toFixed(3)
        }
        kick()
        return
      }

      pastStoryRef.current = 1
      targetPosRef.current = maxIdx
      kick()
    }

    applyVisuals(0)
    computeTarget()
    window.addEventListener('scroll', computeTarget, { passive: true })
    window.addEventListener('resize', computeTarget, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', computeTarget)
      window.removeEventListener('resize', computeTarget)
    }
  }, [])

  const activeContextSrc = contextScene || '/images/scenes/scene-grapes-vineyard.jpg'

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#07120C]"
      aria-hidden="true"
    >
      {/* Layer 1: Continuous 5-Step Real-Human Opening Reel with Slow Video-Like Camera Drift */}
      <div className="absolute -inset-4 animate-backdrop-flow">
        {STORY_IMAGES.map((src, i) => (
          <img
            key={src}
            ref={(el) => {
              imgRefs.current[i] = el
            }}
            src={src}
            alt=""
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover will-change-[opacity,transform]"
            style={{
              opacity: i === 0 ? 1 : 0,
              transform: 'scale(1.03) translate3d(0,0,0)',
              zIndex: i === 0 ? 2 : 0,
            }}
          />
        ))}
      </div>

      {/* Layer 2: Single Unbroken Double-Buffered Crossfade Backdrop Across All Below-Hero Sections */}
      <div
        ref={contextWrapRef}
        className="absolute inset-0 z-[3] transition-opacity duration-500 overflow-hidden"
        style={{ opacity: 0 }}
      >
        <AnimatePresence mode="sync">
          <motion.img
            key={activeContextSrc}
            src={activeContextSrc}
            alt=""
            decoding="async"
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
              scale: { duration: 2.6, ease: 'easeOut' },
            }}
            className="absolute inset-0 w-full h-full object-cover object-center will-change-[opacity,transform]"
          />
        </AnimatePresence>
      </div>

      {/* Subtle Crisp Cinematic Contrast Vignette — Zero Milky White Wash! */}
      <div
        className="absolute inset-0 z-[4] pointer-events-none transition-colors duration-500"
        style={{
          background:
            theme === 'light'
              ? 'linear-gradient(180deg, rgba(6,16,10,0.34) 0%, rgba(6,16,10,0.22) 50%, rgba(6,16,10,0.52) 100%)'
              : 'linear-gradient(180deg, rgba(4,10,7,0.52) 0%, rgba(4,10,7,0.42) 50%, rgba(4,10,7,0.68) 100%)',
        }}
      />
    </div>
  )
}
