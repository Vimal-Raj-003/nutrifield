import { useEffect, useRef } from 'react'

interface Props {
  theme: 'light' | 'dark'
  opacityClass?: string
}

export function AtmosphereCanvas({ theme, opacityClass = 'opacity-75' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = (canvas.width = window.innerWidth)
    let h = (canvas.height = window.innerHeight)

    const onResize = () => {
      if (!canvas) return
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize, { passive: true })

    const motes = Array.from({ length: 30 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 2.2,
      vx: -0.15 + Math.random() * 0.3,
      vy: -0.18 - Math.random() * 0.25,
      phase: (i / 30) * Math.PI * 2,
      warm: i % 2 === 0,
    }))

    let rafId = 0
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      const isLight = theme === 'light'

      // Soft morning air mist band near canopy horizon
      const mist = ctx.createLinearGradient(0, h * 0.55, 0, h)
      mist.addColorStop(0, 'rgba(255,255,255,0)')
      mist.addColorStop(1, isLight ? 'rgba(250,249,244,0.16)' : 'rgba(8,19,14,0.22)')
      ctx.fillStyle = mist
      ctx.fillRect(0, h * 0.55, w, h * 0.45)

      for (const m of motes) {
        if (!reduced) {
          m.x += m.vx + Math.sin(t * 0.0008 + m.phase) * 0.16
          m.y += m.vy
          if (m.y < -10) m.y = h + 10
          if (m.x < -10) m.x = w + 10
          if (m.x > w + 10) m.x = -10
        }

        const pulse = 0.45 + 0.55 * Math.sin(t * 0.002 + m.phase)
        const alpha = (isLight ? 0.36 : 0.24) * pulse
        const col = m.warm
          ? `rgba(253, 230, 138, ${alpha.toFixed(2)})`
          : `rgba(134, 239, 172, ${alpha.toFixed(2)})`

        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 5)
        grad.addColorStop(0, col)
        grad.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(m.x, m.y, m.r * 5, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduced) {
        rafId = requestAnimationFrame(draw)
      }
    }

    rafId = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 w-full h-full ${opacityClass}`}
      aria-hidden="true"
    />
  )
}
