import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import qrcode from 'qrcode-generator'
import { FORMULATION_SHOWCASE, type FormulationShowcaseItem } from '../data/nutrifieldCinemaData'
import { confirmUpiOrder, formatRupees, startUpiOrder } from '../lib/api'
import { ArrowUpRightIcon, CloseIcon } from './Icons'

function CheckMarkIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

interface Props {
  onSceneFocus?: (image: string) => void
  onOpenPlanner: (
    targetLabel: string,
    tab?: 'dose' | 'mix' | 'dealer' | 'track',
    crop?: string,
  ) => void
}

interface GlobeTheme {
  deepBg: string
  radialGlow: string
  ringStroke: string
  accentText: string
  shortTitle: string
}

const GLOBE_THEMES: Record<string, GlobeTheme> = {
  'npk-19': {
    deepBg: '#061A10',
    radialGlow: 'rgba(34, 152, 84, 0.34)',
    ringStroke: 'rgba(134, 239, 172, 0.22)',
    accentText: '#86EFAC',
    shortTitle: 'NutriPrime 19:19:19',
  },
  'mkp-005234': {
    deepBg: '#191107',
    radialGlow: 'rgba(212, 154, 56, 0.32)',
    ringStroke: 'rgba(245, 223, 168, 0.24)',
    accentText: '#F5DFA8',
    shortTitle: 'BloomPeak MKP 00:52:34',
  },
  'kno3-130045': {
    deepBg: '#1C0D08',
    radialGlow: 'rgba(196, 98, 42, 0.34)',
    ringStroke: 'rgba(253, 186, 116, 0.22)',
    accentText: '#FDBA74',
    shortTitle: 'FruitFinish KNO3 13:00:45',
  },
  'microshield-edta': {
    deepBg: '#061B1A',
    radialGlow: 'rgba(26, 138, 130, 0.34)',
    ringStroke: 'rgba(153, 246, 228, 0.22)',
    accentText: '#5EEAD4',
    shortTitle: 'MicroShield EDTA-6',
  },
  'bioroot-rhizomax': {
    deepBg: '#08190C',
    radialGlow: 'rgba(54, 158, 72, 0.34)',
    ringStroke: 'rgba(187, 247, 208, 0.22)',
    accentText: '#86EFAC',
    shortTitle: 'BioRoot RhizoMax',
  },
  'humic-vital': {
    deepBg: '#141008',
    radialGlow: 'rgba(188, 138, 48, 0.32)',
    ringStroke: 'rgba(253, 230, 138, 0.22)',
    accentText: '#FDE68A',
    shortTitle: 'HumicVital 98% + Fulvic',
  },
  'calbor-shield': {
    deepBg: '#091722',
    radialGlow: 'rgba(56, 132, 178, 0.34)',
    ringStroke: 'rgba(186, 230, 253, 0.22)',
    accentText: '#7DD3FC',
    shortTitle: 'CalBor CellGuard',
  },
  'silicaguard-biok': {
    deepBg: '#0C1B11',
    radialGlow: 'rgba(98, 166, 92, 0.34)',
    ringStroke: 'rgba(187, 247, 208, 0.22)',
    accentText: '#A7F3D0',
    shortTitle: 'SilicaGuard Bio-K',
  },
}

interface CartEntry {
  product: FormulationShowcaseItem
  qty: number
}

interface DragState {
  product: FormulationShowcaseItem
  x: number
  y: number
  overDropZone: boolean
}

interface UpiSession {
  orderId: string
  subtotal: number
  shipping: number
  amount: number
  upiId: string
  payee: string
  link: string
  qrDataUrl: string
}

interface ConfirmedReceipt {
  orderId: string
  utr: string
  total: number
  whatsappUrl: string
}

const TOTAL = FORMULATION_SHOWCASE.length
const STEP_DEG = 360 / TOTAL
const AUTO_ORBIT_MS = 2600

function makeQrDataUrl(text: string): string {
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  return qr.createDataURL(6, 2)
}

export function PouchBurstStage({ onSceneFocus, onOpenPlanner }: Props) {
  const [orbitSteps, setOrbitSteps] = useState(0)
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  )
  const [cart, setCart] = useState<CartEntry[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [dragState, setDragState] = useState<DragState | null>(null)
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const [bagPulse, setBagPulse] = useState(0)

  // Live UPI Payment Checkout State
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [district, setDistrict] = useState('')
  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [upiSession, setUpiSession] = useState<UpiSession | null>(null)
  const [confirmed, setConfirmed] = useState<ConfirmedReceipt | null>(null)

  const sectionRef = useRef<HTMLElement>(null)
  const dropZoneRef = useRef<HTMLButtonElement>(null)
  const toastTimerRef = useRef<number | null>(null)

  const activeIdx = ((orbitSteps % TOTAL) + TOTAL) % TOTAL
  const activeFormula = FORMULATION_SHOWCASE[activeIdx] || FORMULATION_SHOWCASE[0]
  const theme = GLOBE_THEMES[activeFormula.id] || GLOBE_THEMES['npk-19']
  const orbitDeg = orbitSteps * STEP_DEG

  const cartCount = cart.reduce((sum, entry) => sum + entry.qty, 0)
  const cartSubtotal = cart.reduce(
    (sum, entry) => sum + entry.product.pricePaise * entry.qty,
    0,
  )

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Responsive 3D globe radius so Desktop, Tablet, and iPhone/Mobile fit symmetrically
  const orbitRadius = Math.min(485, Math.max(132, Math.round(viewportWidth * 0.34)))

  useEffect(() => {
    const el = sectionRef.current
    if (!el || !onSceneFocus) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onSceneFocus(FORMULATION_SHOWCASE[activeIdx].fieldBackdrop)
        }
      },
      { threshold: 0.25 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [activeIdx, onSceneFocus])

  // Continuous automatic 3D globe rotation — NEVER gets stuck on hover!
  // Only pauses while user is actively dragging a pouch or inside the Cart drawer.
  useEffect(() => {
    if (dragState || cartOpen) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const id = window.setInterval(() => {
      setOrbitSteps((prev) => prev + 1)
    }, AUTO_ORBIT_MS)
    return () => window.clearInterval(id)
  }, [dragState, cartOpen])

  const rotateToIndex = useCallback(
    (targetIdx: number) => {
      let diff = targetIdx - activeIdx
      if (diff > TOTAL / 2) diff -= TOTAL
      if (diff < -TOTAL / 2) diff += TOTAL
      setOrbitSteps((prev) => prev + diff)
    },
    [activeIdx],
  )

  const addToCart = useCallback((product: FormulationShowcaseItem) => {
    setCart((prev) => {
      const existing = prev.find((e) => e.product.id === product.id)
      if (existing) {
        return prev.map((e) =>
          e.product.id === product.id ? { ...e, qty: e.qty + 1 } : e,
        )
      }
      return [...prev, { product, qty: 1 }]
    })

    setBagPulse((n) => n + 1)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    setToastMsg(`Dropped ${product.name} into Cart`)
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600)
  }, [])

  const isPointInDropZone = useCallback((clientX: number, clientY: number) => {
    const el = dropZoneRef.current
    if (!el) return false
    const rect = el.getBoundingClientRect()
    const pad = 28 // generous forgiving drop halo around Cart Box
    return (
      clientX >= rect.left - pad &&
      clientX <= rect.right + pad &&
      clientY >= rect.top - pad &&
      clientY <= rect.bottom + pad
    )
  }, [])

  // Pointer drag-and-drop listeners for picking up a pouch and dropping it into the Cart Box
  useEffect(() => {
    if (!dragState) return

    const handleMove = (e: PointerEvent) => {
      const over = isPointInDropZone(e.clientX, e.clientY)
      setDragState((prev) =>
        prev ? { ...prev, x: e.clientX, y: e.clientY, overDropZone: over } : null,
      )
    }

    const handleUp = (e: PointerEvent) => {
      const droppedInCart = isPointInDropZone(e.clientX, e.clientY)
      if (droppedInCart) {
        addToCart(dragState.product)
      }
      setDragState(null)
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
    }
  }, [dragState, isPointInDropZone, addToCart])

  const startDraggingPouch = (
    e: React.PointerEvent,
    product: FormulationShowcaseItem,
  ) => {
    e.preventDefault()
    setDragState({
      product,
      x: e.clientX,
      y: e.clientY,
      overDropZone: isPointInDropZone(e.clientX, e.clientY),
    })
  }

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) =>
          e.product.id === productId ? { ...e, qty: e.qty + delta } : e,
        )
        .filter((e) => e.qty > 0),
    )
  }

  const handleStartUpiCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    if (cart.length === 0) return
    setCheckoutError(null)
    setCheckoutBusy(true)
    try {
      const res = await startUpiOrder({
        customerName: customerName.trim() || 'Progressive Grower',
        phone: phone.trim(),
        district: district.trim() || 'Nashik',
        items: cart.map((c) => ({ id: c.product.id, qty: c.qty })),
      })
      setUpiSession({
        ...res,
        qrDataUrl: makeQrDataUrl(res.link),
      })
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : 'Unable to start UPI checkout.',
      )
    } finally {
      setCheckoutBusy(false)
    }
  }

  const handleConfirmUpi = async () => {
    if (!upiSession) return
    setCheckoutError(null)
    setCheckoutBusy(true)
    try {
      const res = await confirmUpiOrder({
        orderId: upiSession.orderId,
        demoInstant: true,
      })
      setConfirmed({
        orderId: res.orderId,
        utr: res.utr,
        total: res.total,
        whatsappUrl: res.whatsappUrl,
      })
      setUpiSession(null)
      setCart([])
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : 'Could not verify payment.',
      )
    } finally {
      setCheckoutBusy(false)
    }
  }

  return (
    <section
      id="science-stage"
      ref={sectionRef}
      className="relative z-10 min-h-[100svh] pt-24 pb-14 px-4 sm:px-8 flex flex-col justify-between overflow-hidden bg-transparent"
    >
      {/* Seamless Transparent Stage — Zero Split Background! Uses Single Unbroken ContinuousAgroBackdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Soft Feathered Center-Only Radial Halo (100% Transparent at All Edges) */}
        <motion.div
          animate={{
            background: `radial-gradient(circle at 50% 44%, ${theme.radialGlow} 0%, transparent 62%)`,
          }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        />

        {/* Subtle Connected 3D Globe Orbital Ellipses Behind the Revolving Pouches */}
        <div className="absolute inset-0 -translate-y-[6%] flex items-center justify-center">
          <div
            className="w-[82vw] max-w-[1120px] h-[250px] rounded-full border transition-colors duration-700"
            style={{
              borderColor: theme.ringStroke,
              transform: 'rotateX(70deg)',
            }}
          />
          <div
            className="absolute w-[58vw] max-w-[780px] h-[175px] rounded-full border border-dashed transition-colors duration-700 opacity-60"
            style={{
              borderColor: theme.ringStroke,
              transform: 'rotateX(70deg)',
            }}
          />
        </div>
      </div>

      {/* Top Clean Bar: Eyebrow + Interactive Drag-and-Drop Cart Box */}
      <div className="relative z-30 max-w-7xl mx-auto w-full flex items-center justify-between gap-4 text-white">
        <p
          className="text-[11px] font-bold uppercase tracking-[0.28em] transition-colors duration-500"
          style={{ color: theme.accentText }}
        >
          PURE BIO-TONICS &amp; CRYSTALS
        </p>

        {/* Dedicated Cart Drop Zone Box — Lights Up When User Drags Any Pouch */}
        <motion.button
          ref={dropZoneRef}
          key={`bag-${bagPulse}`}
          type="button"
          onClick={() => {
            setConfirmed(null)
            setCartOpen(true)
          }}
          animate={
            dragState?.overDropZone
              ? { scale: 1.12 }
              : dragState
                ? { scale: 1.05 }
                : bagPulse > 0
                  ? { scale: [1, 1.14, 1] }
                  : { scale: 1 }
          }
          transition={{ duration: 0.25 }}
          className={`inline-flex items-center whitespace-nowrap shrink-0 gap-2 sm:gap-3 px-3.5 sm:px-5 py-2 sm:py-3 rounded-2xl backdrop-blur-xl text-white text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] cursor-pointer shadow-2xl transition-all border-2 ${
            dragState?.overDropZone
              ? 'bg-[#16653B] border-[#86EFAC] shadow-[0_0_40px_rgba(74,222,128,0.65)]'
              : dragState
                ? 'bg-[#16653B]/45 border-dashed border-[#F5DFA8] shadow-[0_0_28px_rgba(245,223,168,0.45)]'
                : 'bg-white/10 hover:bg-white/18 border-dashed border-white/30'
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 text-[#F5DFA8]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
            <path d="M3 6h18" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
          <span>
            {dragState?.overDropZone
              ? 'Release to Drop in Cart'
              : dragState
                ? 'Drop Pouch Here'
                : 'Cart Box'}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#16653B] text-white text-[11px] font-extrabold tabular-nums">
            {cartCount}
          </span>
          {cartSubtotal > 0 && !dragState && (
            <span className="hidden sm:inline text-[#F5DFA8] tabular-nums">
              {formatRupees(cartSubtotal)}
            </span>
          )}
        </motion.button>
      </div>

      {/* Live Dragged Pouch Following the User's Hand/Cursor */}
      {dragState &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="pointer-events-none fixed z-[100] -translate-x-1/2 -translate-y-1/2"
            style={{ left: dragState.x, top: dragState.y }}
          >
            <div
              className={`w-32 h-40 rounded-2xl overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.75)] transition-transform duration-150 ${
                dragState.overDropZone
                  ? 'scale-90 ring-3 ring-[#86EFAC]'
                  : 'scale-105 -rotate-6 ring-2 ring-[#F5DFA8]'
              }`}
            >
              <img
                src={dragState.product.studioImage}
                alt={dragState.product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>,
          document.body,
        )}

      {/* True Continuous Auto-Rotating 3D Globe — 8 Unique Products, Drag Front Pouch to Cart Box */}
      <div className="relative z-20 w-full flex-1 flex flex-col items-center justify-center my-4 select-none">
        <div
          className="relative w-full max-w-[1380px] h-[340px] sm:h-[390px] flex items-center justify-center"
          style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
        >
          {FORMULATION_SHOWCASE.map((item, idx) => {
            const rawAngle = idx * STEP_DEG - orbitDeg
            const rad = (rawAngle * Math.PI) / 180
            const sinA = Math.sin(rad)
            const cosA = Math.cos(rad)
            const depthRatio = (cosA + 1) / 2
            const isFront = idx === activeIdx
            const isBeingDragged = dragState?.product.id === item.id

            const x = sinA * orbitRadius
            const y = (1 - cosA) * 24 - 16
            const scale = 0.46 + 0.7 * depthRatio
            const rotateY = -sinA * 36
            const opacity = isBeingDragged
              ? 0.25
              : 0.2 + 0.8 * Math.pow(depthRatio, 0.85)
            const zIndex = Math.round(depthRatio * 100)
            const rearBlur = depthRatio < 0.45 ? (0.45 - depthRatio) * 5.5 : 0

            return (
              <motion.div
                key={item.id}
                role="button"
                tabIndex={0}
                onPointerDown={(e) => {
                  if (isFront) {
                    startDraggingPouch(e, item)
                  }
                }}
                onClick={() => {
                  if (!isFront) {
                    rotateToIndex(idx)
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    if (!isFront) rotateToIndex(idx)
                  }
                }}
                animate={{
                  x,
                  y,
                  scale,
                  rotateY,
                  opacity,
                }}
                whileHover={
                  isFront
                    ? { scale: scale * 1.04, y: y - 8 }
                    : { scale: scale * 1.06 }
                }
                transition={{
                  type: 'spring',
                  stiffness: 140,
                  damping: 22,
                  mass: 1,
                }}
                style={{
                  zIndex,
                  filter: rearBlur > 0.2 ? `blur(${rearBlur.toFixed(1)}px)` : undefined,
                  touchAction: isFront ? 'none' : 'auto',
                }}
                aria-label={
                  isFront
                    ? `Drag ${item.name} to Cart Box`
                    : `Bring ${item.name} to front`
                }
                className={`absolute w-36 h-48 sm:w-48 sm:h-60 md:w-56 md:h-72 flex items-center justify-center focus:outline-none group ${
                  isFront ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                }`}
              >
                <div
                  className={`relative w-full h-full rounded-[28px] overflow-hidden transition-all duration-500 ${
                    isFront
                      ? 'shadow-[0_38px_80px_rgba(0,0,0,0.72)] ring-2 ring-[#F5DFA8]/65'
                      : 'shadow-[0_18px_40px_rgba(0,0,0,0.5)] ring-1 ring-white/15'
                  }`}
                >
                  <img
                    src={item.studioImage}
                    alt={item.name}
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-white/10" />

                  {/* Subtle Drag Hint Only — Never Auto-Adds on Tap */}
                  {isFront && (
                    <span className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-[#F5DFA8]/45 text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5DFA8]">
                      Drag to Cart · {formatRupees(item.pricePaise)}
                    </span>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Clean Active Product Details — ZERO Bottom Switchers, ZERO Index Numbers */}
        <div className="relative z-30 text-center max-w-2xl mx-auto px-4 mt-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFormula.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-2"
            >
              <p
                className="text-[11px] font-bold uppercase tracking-[0.24em]"
                style={{ color: theme.accentText }}
              >
                {activeFormula.stageFocus} · {activeFormula.packSize} ·{' '}
                {formatRupees(activeFormula.pricePaise)}
              </p>
              <h2 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-white leading-tight drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)]">
                {theme.shortTitle}
              </h2>
              <p className="text-sm sm:text-base text-white/80 max-w-lg mx-auto leading-relaxed">
                {activeFormula.bioBenefit}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-5">
            {cartCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setConfirmed(null)
                  setCartOpen(true)
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#F5DFA8] text-[#0B1C12] text-xs font-extrabold uppercase tracking-[0.16em] hover:bg-white transition-colors cursor-pointer shadow-xl"
              >
                <span>Open Cart &amp; Pay ({cartCount})</span>
                <ArrowUpRightIcon className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                onOpenPlanner(`${activeFormula.name} Schedule`, 'dose', 'grapes')
              }
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/10 backdrop-blur-md border border-white/25 text-white text-xs font-bold uppercase tracking-[0.16em] hover:bg-white/20 transition-colors cursor-pointer"
            >
              <span>Compute Acre Dose</span>
            </button>
          </div>
        </div>
      </div>

      {/* Subtle Floating Toast When Product Dropped Into Cart */}
      <AnimatePresence>
        {toastMsg && !cartOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-full bg-[#091C12]/95 border border-[#4ADE80]/40 text-white text-xs font-semibold shadow-2xl backdrop-blur-xl"
          >
            <CheckMarkIcon className="w-4 h-4 text-[#86EFAC]" />
            <span>{toastMsg}</span>
            <button
              type="button"
              onClick={() => {
                setConfirmed(null)
                setCartOpen(true)
              }}
              className="ml-1 text-[#F5DFA8] font-bold uppercase tracking-[0.14em] hover:underline cursor-pointer"
            >
              Pay Now
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Cart & UPI Payment Checkout Drawer (Portaled Above Fixed Navbar) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {cartOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm flex justify-end"
                onClick={() => setCartOpen(false)}
              >
                <motion.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md h-full bg-[#091810] border-l border-white/15 text-white flex flex-col shadow-2xl overflow-hidden"
                >
                  <div className="px-6 py-5 border-b border-white/12 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#86EFAC]">
                        NUTRIFIELD DIRECT STORE
                      </p>
                      <h3 className="font-serif-luxury text-2xl font-semibold text-white">
                        {confirmed
                          ? 'Order Confirmed'
                          : upiSession
                            ? 'Scan & Pay via UPI'
                            : `Your Cart (${cartCount})`}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCartOpen(false)}
                      aria-label="Close cart"
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                    >
                      <CloseIcon className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                    {confirmed ? (
                      <div className="p-6 rounded-2xl bg-[#112A1C] border border-[#4ADE80]/35 space-y-4 text-center">
                        <div className="w-12 h-12 mx-auto rounded-full bg-[#16653B] flex items-center justify-center">
                          <CheckMarkIcon className="w-6 h-6 text-[#86EFAC]" />
                        </div>
                        <h4 className="font-serif-luxury text-2xl font-semibold text-white">
                          Payment Verified
                        </h4>
                        <p className="text-xs text-white/75">
                          Order <strong className="text-[#F5DFA8]">{confirmed.orderId}</strong> ·
                          UTR <strong className="text-white">{confirmed.utr}</strong>
                        </p>
                        <p className="text-lg font-bold text-[#86EFAC]">
                          Paid {formatRupees(confirmed.total)}
                        </p>
                        <p className="text-xs text-white/65">
                          Your order is live in the Nutrifield Dispatch Desk and scheduled for pan-India courier.
                        </p>
                        {confirmed.whatsappUrl && (
                          <a
                            href={confirmed.whatsappUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full bg-[#16653B] text-white text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#125330]"
                          >
                            <span>Open WhatsApp Receipt</span>
                            <ArrowUpRightIcon className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    ) : upiSession ? (
                      <div className="space-y-5 text-center">
                        <div className="p-5 rounded-2xl bg-white text-[#0B1C12] inline-block mx-auto shadow-2xl">
                          <img
                            src={upiSession.qrDataUrl}
                            alt="Nutrifield UPI Payment QR Code"
                            className="w-48 h-48 mx-auto"
                          />
                          <p className="mt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#16653B]">
                            {upiSession.upiId}
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-white/6 border border-white/12 text-left text-xs space-y-1.5">
                          <div className="flex justify-between">
                            <span className="text-white/65">Order ID</span>
                            <span className="font-bold text-[#F5DFA8]">{upiSession.orderId}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-white/65">Subtotal</span>
                            <span>{formatRupees(upiSession.subtotal)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-white/65">Shipping</span>
                            <span>
                              {upiSession.shipping === 0
                                ? 'FREE'
                                : formatRupees(upiSession.shipping)}
                            </span>
                          </div>
                          <div className="flex justify-between pt-2 border-t border-white/10 text-sm font-bold text-white">
                            <span>Payable Now</span>
                            <span className="text-[#86EFAC]">
                              {formatRupees(upiSession.amount)}
                            </span>
                          </div>
                        </div>

                        {checkoutError && (
                          <p className="text-xs text-red-300">{checkoutError}</p>
                        )}

                        <button
                          type="button"
                          disabled={checkoutBusy}
                          onClick={handleConfirmUpi}
                          className="w-full py-3.5 rounded-full bg-[#16653B] hover:bg-[#125330] text-white text-xs font-extrabold uppercase tracking-[0.16em] cursor-pointer disabled:opacity-60 shadow-xl"
                        >
                          {checkoutBusy ? 'Verifying Payment...' : 'Confirm UPI Payment Now'}
                        </button>

                        <button
                          type="button"
                          onClick={() => setUpiSession(null)}
                          className="text-xs text-white/60 hover:text-white underline cursor-pointer"
                        >
                          Back to Cart
                        </button>
                      </div>
                    ) : cart.length === 0 ? (
                      <div className="py-16 text-center space-y-3 text-white/70">
                        <p className="font-serif-luxury text-2xl text-white">
                          Your cart is empty
                        </p>
                        <p className="text-xs leading-relaxed">
                          Drag any front pouch from the 3D globe and drop it into the Cart Box to start your order.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-3">
                          {cart.map(({ product, qty }) => (
                            <div
                              key={product.id}
                              className="flex items-center gap-3.5 p-3 rounded-2xl bg-white/6 border border-white/12"
                            >
                              <img
                                src={product.studioImage}
                                alt={product.name}
                                className="w-14 h-16 rounded-xl object-cover border border-white/15 shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-white truncate">
                                  {product.name}
                                </p>
                                <p className="text-[11px] text-white/60">
                                  {product.packSize} · {formatRupees(product.pricePaise)}
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(product.id, -1)}
                                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
                                >
                                  -
                                </button>
                                <span className="w-6 text-center text-xs font-bold tabular-nums">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(product.id, 1)}
                                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <form
                          onSubmit={handleStartUpiCheckout}
                          className="space-y-3 pt-3 border-t border-white/12"
                        >
                          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F5DFA8]">
                            Delivery &amp; UPI Payment Details
                          </p>
                          <input
                            type="text"
                            required
                            placeholder="Farmer / Dealer Name"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#4ADE80]"
                          />
                          <input
                            type="tel"
                            required
                            placeholder="10-digit Mobile Number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#4ADE80]"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Village / District (e.g. Nashik)"
                            value={district}
                            onChange={(e) => setDistrict(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#4ADE80]"
                          />

                          {checkoutError && (
                            <p className="text-xs text-red-300">{checkoutError}</p>
                          )}

                          <div className="flex items-center justify-between pt-2 text-sm">
                            <span className="text-white/70">Total</span>
                            <span className="text-lg font-bold text-[#F5DFA8]">
                              {formatRupees(cartSubtotal)}
                            </span>
                          </div>

                          <button
                            type="submit"
                            disabled={checkoutBusy}
                            className="w-full py-3.5 rounded-full bg-[#16653B] hover:bg-[#125330] text-white text-xs font-extrabold uppercase tracking-[0.18em] border border-[#4ADE80]/40 cursor-pointer disabled:opacity-60 shadow-xl"
                          >
                            {checkoutBusy ? 'Generating UPI QR...' : 'Proceed to UPI Payment'}
                          </button>
                        </form>
                      </>
                    )}
                  </div>
                </motion.aside>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  )
}
