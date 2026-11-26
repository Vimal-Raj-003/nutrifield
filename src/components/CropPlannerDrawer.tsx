import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import qrcode from 'qrcode-generator'
import {
  calculateDosing,
  confirmUpiOrder,
  fetchProducts,
  formatRupees,
  startUpiOrder,
  submitDealerApplication,
  trackOrders,
} from '../lib/api'
import type { DosingSchedule, OrderRecord, Product } from '../lib/types'
import {
  checkTankCompatibility,
  DRAWER_CROP_TILES,
  INDIAN_STATES,
} from '../data/nutrifieldCinemaData'
import { ArrowUpRightIcon, CheckMarkIcon, CloseIcon, SparkleIcon } from './Icons'

export type PlannerTab = 'dose' | 'mix' | 'dealer' | 'track'

interface CropPlannerDrawerProps {
  open: boolean
  onClose: () => void
  theme: 'light' | 'dark'
  initialTab: PlannerTab
  contextLabel: string
  preselectedCrop: string
}

const FALLBACK_MIX_OPTIONS = [
  { id: 'npk-19', name: 'NutriPrime 19:19:19 + TE', grade: '19-19-19', price: 24500 },
  { id: 'mkp-005234', name: 'BloomPeak MKP 00:52:34', grade: '00-52-34', price: 31000 },
  { id: 'kno3-130045', name: 'FruitFinish KNO3 13:00:45', grade: '13-00-45', price: 29500 },
  { id: 'microshield-edta', name: 'MicroShield EDTA-6', grade: 'Chelated Micro', price: 42000 },
  { id: 'bioroot-rhizomax', name: 'BioRoot RhizoMax', grade: 'Live Spores', price: 36000 },
  { id: 'calbor-shield', name: 'CalBor CellGuard', grade: 'Ca-B Complex', price: 34000 },
]

function UpiQrSvg({ text }: { text: string }) {
  const html = useMemo(() => {
    const q = qrcode(0, 'M')
    q.addData(text)
    q.make()
    return q.createSvgTag({ cellSize: 4, margin: 3, scalable: true })
  }, [text])
  return (
    <div
      className="w-40 h-40 rounded-2xl bg-white p-2.5 shadow-md mx-auto [&>svg]:w-full [&>svg]:h-full"
      role="img"
      aria-label="UPI Trial Kit QR Code"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

export function CropPlannerDrawer({
  open,
  onClose,
  theme,
  initialTab,
  contextLabel,
  preselectedCrop,
}: CropPlannerDrawerProps) {
  const isLight = theme === 'light'
  const [activeTab, setActiveTab] = useState<PlannerTab>(initialTab)
  const [catalog, setCatalog] = useState<Product[]>([])

  // Dose Calculator state
  const [crop, setCrop] = useState(preselectedCrop || 'paddy')
  const [acres, setAcres] = useState(5)
  const [irrigation, setIrrigation] = useState('drip')
  const [soil, setSoil] = useState('red_loam')
  const [stage, setStage] = useState('vegetative')
  const [saveLead, setSaveLead] = useState(false)
  const [farmerName, setFarmerName] = useState('')
  const [farmerPhone, setFarmerPhone] = useState('')
  const [doseLoading, setDoseLoading] = useState(false)
  const [doseError, setDoseError] = useState('')
  const [doseResult, setDoseResult] = useState<{
    schedule: DosingSchedule
    savedPlanId: string | null
    whatsappUrl: string
  } | null>(null)

  // Tank-Mix Guard state
  const [mixA, setMixA] = useState('npk-19')
  const [mixB, setMixB] = useState('microshield-edta')

  // Dealer CRM state
  const [dealerForm, setDealerForm] = useState({
    businessName: '',
    ownerName: '',
    phone: '',
    email: '',
    state: 'Tamil Nadu',
    district: '',
    businessType: 'Retail Agro Kendra',
    monthlyVolumeMt: 18,
    gstin: '',
  })
  const [dealerBusy, setDealerBusy] = useState(false)
  const [dealerError, setDealerError] = useState('')
  const [dealerResult, setDealerResult] = useState<{
    id: string
    businessName: string
    priority: string
    status: string
    whatsappUrl: string
  } | null>(null)

  // Order Tracker & Trial Kit state
  const [trackQuery, setTrackQuery] = useState('NF-ORD-8421')
  const [trackBusy, setTrackBusy] = useState(false)
  const [trackError, setTrackError] = useState('')
  const [orders, setOrders] = useState<OrderRecord[]>([])

  const [trialSku, setTrialSku] = useState('npk-19')
  const [trialName, setTrialName] = useState('')
  const [trialPhone, setTrialPhone] = useState('')
  const [trialDistrict, setTrialDistrict] = useState('')
  const [upiBusy, setUpiBusy] = useState(false)
  const [upiError, setUpiError] = useState('')
  const [upiSession, setUpiSession] = useState<{
    orderId: string
    amount: number
    upiId: string
    link: string
    paid?: boolean
    utr?: string
    whatsappUrl?: string
  } | null>(null)

  useEffect(() => {
    setActiveTab(initialTab)
  }, [initialTab, open])

  useEffect(() => {
    if (preselectedCrop) setCrop(preselectedCrop)
  }, [preselectedCrop])

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)

    void fetchProducts()
      .then((res) => {
        if (Array.isArray(res.products) && res.products.length > 0) {
          setCatalog(res.products.filter((p) => p.active))
        }
      })
      .catch(() => {
        // fallback options handle gracefully
      })

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const mixOptions = catalog.length > 0 ? catalog : FALLBACK_MIX_OPTIONS
  const mixCheck = useMemo(() => checkTankCompatibility(mixA, mixB), [mixA, mixB])

  const runDosingEngine = async () => {
    setDoseBusyReset()
    setDoseLoading(true)
    try {
      const res = await calculateDosing({
        crop,
        acres,
        irrigation,
        soil,
        currentStage: stage,
        saveLead: saveLead && farmerPhone.trim().length >= 10,
        farmerName: farmerName.trim() || undefined,
        phone: farmerPhone.trim() || undefined,
      })
      setDoseResult({
        schedule: res.schedule,
        savedPlanId: res.savedPlan?.id || null,
        whatsappUrl: res.whatsappUrl,
      })
    } catch (err) {
      setDoseError(err instanceof Error ? err.message : 'Unable to compute schedule right now.')
    } finally {
      setDoseLoading(false)
    }
  }

  function setDoseBusyReset() {
    setDoseError('')
  }

  const runDealerSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setDealerError('')
    setDealerBusy(true)
    try {
      const res = await submitDealerApplication(dealerForm)
      setDealerResult({
        id: res.dealer.id,
        businessName: res.dealer.businessName,
        priority: res.dealer.priority,
        status: res.dealer.status,
        whatsappUrl: res.whatsappUrl,
      })
    } catch (err) {
      setDealerError(err instanceof Error ? err.message : 'Please complete all required dealer fields.')
    } finally {
      setDealerBusy(false)
    }
  }

  const runOrderTrack = async (overrideId?: string) => {
    const q = (overrideId ?? trackQuery).trim()
    if (!q) return
    setTrackError('')
    setTrackBusy(true)
    try {
      const looksPhone = /^\d{10}$/.test(q)
      const res = await trackOrders(looksPhone ? { phone: q } : { orderId: q })
      setOrders(res.orders || [])
      if (!res.orders || res.orders.length === 0) {
        setTrackError(`No dispatch record found matching "${q}". Try NF-ORD-8421 or NF-ORD-8512.`)
      }
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Failed to look up order status.')
    } finally {
      setTrackBusy(false)
    }
  }

  const runStartTrialUpi = async (e: React.FormEvent) => {
    e.preventDefault()
    setUpiError('')
    setUpiBusy(true)
    try {
      const res = await startUpiOrder({
        customerName: trialName.trim() || 'Demo Farm Visit',
        phone: trialPhone.trim(),
        district: trialDistrict.trim() || 'Coimbatore',
        items: [{ id: trialSku, qty: 1 }],
      })
      setUpiSession({
        orderId: res.orderId,
        amount: res.amount,
        upiId: res.upiId,
        link: res.link,
        paid: false,
      })
    } catch (err) {
      setUpiError(err instanceof Error ? err.message : 'Check phone & district fields to generate UPI QR.')
    } finally {
      setUpiBusy(false)
    }
  }

  const runDemoUpiConfirm = async () => {
    if (!upiSession) return
    setUpiError('')
    setUpiBusy(true)
    try {
      const res = await confirmUpiOrder({
        orderId: upiSession.orderId,
        demoInstant: true,
      })
      setUpiSession((prev) =>
        prev
          ? {
              ...prev,
              paid: true,
              utr: res.utr,
              whatsappUrl: res.whatsappUrl,
            }
          : prev,
      )
      setTrackQuery(res.orderId)
      void runOrderTrack(res.orderId)
    } catch (err) {
      setUpiError(err instanceof Error ? err.message : 'Unable to confirm trial payment.')
    } finally {
      setUpiBusy(false)
    }
  }

  const surfaceCls = isLight
    ? 'bg-[#FCF9F3]/96 text-[#141B24] border-[#9A6F2E]/25'
    : 'bg-[#090E16]/96 text-[#F6F3ED] border-white/12'
  const cardCls = isLight
    ? 'bg-[#FFFDF9] border-[#141B24]/10'
    : 'bg-white/[0.04] border-white/10'
  const inputCls = isLight
    ? 'bg-white border-[#141B24]/15 text-[#141B24] placeholder:text-[#4A5565]/65 focus:border-[#9A6F2E]'
    : 'bg-[#0E1522] border-white/15 text-white placeholder:text-white/45 focus:border-[#DFC18F]'
  const mutedCls = isLight ? 'text-[#4A5565]' : 'text-[#98A2B3]'

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Backdrop Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
          />

          {/* Spring Slide-Over Panel */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Nutrifield Precision Field Planner"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 32 }}
            className={`relative z-10 w-full max-w-3xl h-full border-l backdrop-blur-2xl shadow-2xl flex flex-col overflow-hidden ${surfaceCls}`}
          >
            {/* Header */}
            <div
              className={`px-6 sm:px-8 py-5 border-b flex items-center justify-between gap-4 shrink-0 ${
                isLight ? 'border-[#141B24]/10 bg-[#FAF6EC]/80' : 'border-white/10 bg-white/[0.02]'
              }`}
            >
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-[0.24em] ${isLight ? 'text-[#9A6F2E]' : 'text-[#DFC18F]'}`}>
                  PRECISION AGRONOMY CONSOLE
                </p>
                <h2 className="font-serif-luxury text-2xl sm:text-3xl font-semibold leading-tight">
                  {contextLabel}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Crop Planner drawer"
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  isLight
                    ? 'border-[#141B24]/15 hover:bg-[#141B24] hover:text-white'
                    : 'border-white/15 hover:bg-white hover:text-[#141B24]'
                }`}
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Workspace Tabs */}
            <div
              className={`px-6 sm:px-8 py-3 border-b flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0 ${
                isLight ? 'border-[#141B24]/10' : 'border-white/10'
              }`}
            >
              {(
                [
                  { id: 'dose', label: 'Acre Dose Engine' },
                  { id: 'mix', label: 'Tank-Mix Guard' },
                  { id: 'dealer', label: 'Dealer & FPO Desk' },
                  { id: 'track', label: 'Track & ₹499 Trial' },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-[0.16em] shrink-0 transition-all cursor-pointer border ${
                      active
                        ? 'bg-[#DFC18F] text-[#141B24] border-[#DFC18F] shadow-sm'
                        : isLight
                          ? 'bg-transparent border-[#141B24]/12 text-[#2C3542] hover:border-[#9A6F2E]'
                          : 'bg-transparent border-white/15 text-[#D5CEC1] hover:border-[#DFC18F]'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-6">
              {/* TAB 1: DOSING CALCULATOR */}
              {activeTab === 'dose' && (
                <div className="space-y-6">
                  <div>
                    <p className={`text-[11px] font-bold uppercase tracking-[0.2em] mb-3 ${mutedCls}`}>
                      1. Select Indian Crop
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {DRAWER_CROP_TILES.map((c) => {
                        const selected = crop === c.id
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setCrop(c.id)}
                            className={`relative rounded-2xl overflow-hidden h-20 border text-left p-3 flex items-end transition-all cursor-pointer ${
                              selected
                                ? 'border-[#B88946] ring-2 ring-[#DFC18F] shadow-md'
                                : isLight
                                  ? 'border-[#141B24]/12 opacity-85 hover:opacity-100'
                                  : 'border-white/15 opacity-80 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={c.image}
                              alt={c.label}
                              className="absolute inset-0 w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                            <span className="relative z-10 text-xs font-bold tracking-wide text-white">
                              {c.label}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={`block text-[11px] font-bold uppercase tracking-[0.18em] mb-1.5 ${mutedCls}`}>
                          Cultivated Area (Acres): <span className="text-[#9A6F2E] dark:text-[#DFC18F]">{acres} ac</span>
                        </label>
                        <input
                          type="range"
                          min={0.5}
                          max={100}
                          step={0.5}
                          value={acres}
                          onChange={(e) => setAcres(Number(e.target.value))}
                          className="w-full accent-[#B88946]"
                        />
                      </div>

                      <div>
                        <label className={`block text-[11px] font-bold uppercase tracking-[0.18em] mb-1.5 ${mutedCls}`}>
                          Soil Type
                        </label>
                        <select
                          value={soil}
                          onChange={(e) => setSoil(e.target.value)}
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                        >
                          <option value="red_loam">Red Loam (Semman)</option>
                          <option value="black_cotton">Black Cotton (Karisal)</option>
                          <option value="alluvial">Delta Alluvial (Vandal)</option>
                          <option value="sandy">Sandy Coastal Loam</option>
                        </select>
                      </div>

                      <div>
                        <label className={`block text-[11px] font-bold uppercase tracking-[0.18em] mb-1.5 ${mutedCls}`}>
                          Application Mode
                        </label>
                        <select
                          value={irrigation}
                          onChange={(e) => setIrrigation(e.target.value)}
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                        >
                          <option value="drip">Drip / Venturi Fertigation</option>
                          <option value="foliar">Power / Drone Foliar Mist</option>
                          <option value="soil">Direct Root Drench / Basal</option>
                        </select>
                      </div>

                      <div>
                        <label className={`block text-[11px] font-bold uppercase tracking-[0.18em] mb-1.5 ${mutedCls}`}>
                          Current Crop Stage
                        </label>
                        <select
                          value={stage}
                          onChange={(e) => setStage(e.target.value)}
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                        >
                          <option value="basal">01 · Rooting &amp; Establishment</option>
                          <option value="vegetative">02 · Active Vegetative Canopy</option>
                          <option value="preflowering">03 · Pre-Flowering &amp; Bud Set</option>
                          <option value="flowering">04 · Flowering &amp; Fruit Set</option>
                          <option value="maturity">05 · Fruit Sizing &amp; Maturity</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-black/10 dark:border-white/10 space-y-3">
                      <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={saveLead}
                          onChange={(e) => setSaveLead(e.target.checked)}
                          className="accent-[#B88946]"
                        />
                        <span>Save plan to Agronomist CRM &amp; prepare personalized WhatsApp card</span>
                      </label>

                      {saveLead && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            placeholder="Farmer or Estate Name"
                            value={farmerName}
                            onChange={(e) => setFarmerName(e.target.value)}
                            className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                          />
                          <input
                            type="tel"
                            placeholder="10-digit WhatsApp Mobile"
                            value={farmerPhone}
                            onChange={(e) => setFarmerPhone(e.target.value)}
                            className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                          />
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={doseLoading}
                      onClick={() => void runDosingEngine()}
                      className="luxury-btn w-full py-3.5 rounded-full bg-[#DFC18F] text-[#141B24] text-xs font-bold uppercase tracking-[0.18em] shadow-lg hover:bg-[#EAD2A7] disabled:opacity-60 cursor-pointer"
                    >
                      {doseLoading ? 'Computing Multi-Stage Schedule...' : 'Compute Per-Acre Crop Protocol'}
                    </button>

                    {doseError && (
                      <p className="text-xs font-medium text-red-600 dark:text-red-400">{doseError}</p>
                    )}
                  </div>

                  {/* Computed Schedule Output */}
                  {doseResult && (
                    <div className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-4">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1B6B40] dark:text-[#4BB568]">
                            COMPUTED PROTOCOL READY {doseResult.savedPlanId ? `· SAVED ${doseResult.savedPlanId}` : ''}
                          </span>
                          <h3 className="font-serif-luxury text-2xl font-semibold mt-0.5">
                            {doseResult.schedule.inputs.cropLabel} · {doseResult.schedule.inputs.acres} Acres
                          </h3>
                          <p className={`text-xs ${mutedCls}`}>
                            {doseResult.schedule.inputs.soilLabel} · {doseResult.schedule.inputs.irrigationLabel} · Water volume{' '}
                            {doseResult.schedule.totals.waterPerAcreLiters} L/acre
                          </p>
                        </div>

                        <div className="text-right">
                          <p className={`text-[10px] uppercase tracking-[0.18em] ${mutedCls}`}>Current Stage Budget</p>
                          <p className="font-serif-luxury text-2xl font-semibold text-[#9A6F2E] dark:text-[#DFC18F]">
                            {formatRupees(doseResult.schedule.totals.currentStageCostPaise)}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {doseResult.schedule.stages.map((st) => (
                          <div
                            key={st.stageId}
                            className={`rounded-xl border p-4 ${
                              st.isCurrent
                                ? 'border-[#B88946] bg-[#DFC18F]/10'
                                : isLight
                                  ? 'border-[#141B24]/10'
                                  : 'border-white/10'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-xs font-bold uppercase tracking-[0.14em]">
                                {st.stageName} ({st.daysWindow})
                              </span>
                              {st.isCurrent && (
                                <span className="px-2.5 py-0.5 rounded-full bg-[#1B6B40] text-white text-[9px] font-bold uppercase tracking-[0.16em]">
                                  Active Stage
                                </span>
                              )}
                            </div>
                            <p className={`text-xs mb-2.5 ${mutedCls}`}>{st.objective}</p>
                            <div className="space-y-1.5">
                              {st.items.map((item) => (
                                <div
                                  key={`${st.stageId}-${item.productId}`}
                                  className="flex flex-wrap items-center justify-between gap-2 text-xs py-1 border-t border-black/5 dark:border-white/5"
                                >
                                  <span className="font-semibold">
                                    {item.productName} ({item.grade})
                                  </span>
                                  <span className="tabular-nums font-medium text-[#9A6F2E] dark:text-[#DFC18F]">
                                    {item.totalRequired} ({item.packsNeeded} x {item.packSize})
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {doseResult.schedule.advisories.length > 0 && (
                        <div className="rounded-xl bg-[#1B6B40]/10 border border-[#1B6B40]/25 p-3.5 text-xs space-y-1">
                          {doseResult.schedule.advisories.map((adv) => (
                            <p key={adv}>• {adv}</p>
                          ))}
                        </div>
                      )}

                      <a
                        href={doseResult.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full bg-[#1B6B40] text-white text-xs font-bold uppercase tracking-[0.18em] hover:opacity-92 transition-opacity"
                      >
                        <span>Dispatch Full Schedule via WhatsApp</span>
                        <ArrowUpRightIcon className="w-4 h-4" />
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: TANK-MIX SAFETY GUARD */}
              {activeTab === 'mix' && (
                <div className="space-y-6">
                  <div className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
                    <div className="flex items-center gap-2 text-[#9A6F2E] dark:text-[#DFC18F]">
                      <SparkleIcon className="w-4 h-4" />
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em]">
                        Jar-Test Chemical Precipitation Guard
                      </p>
                    </div>
                    <p className={`text-sm leading-relaxed ${mutedCls}`}>
                      Verify compatibility between two Nutrifield grades before mixing inside a single spray drum or drip venturi tank.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={`block text-[11px] font-bold uppercase tracking-[0.18em] mb-1.5 ${mutedCls}`}>
                          Grade A (Primary Tank)
                        </label>
                        <select
                          value={mixA}
                          onChange={(e) => setMixA(e.target.value)}
                          className={`w-full rounded-xl border px-3.5 py-3 text-sm outline-none ${inputCls}`}
                        >
                          {mixOptions.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.name} ({opt.grade})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className={`block text-[11px] font-bold uppercase tracking-[0.18em] mb-1.5 ${mutedCls}`}>
                          Grade B (Co-Applied Tank)
                        </label>
                        <select
                          value={mixB}
                          onChange={(e) => setMixB(e.target.value)}
                          className={`w-full rounded-xl border px-3.5 py-3 text-sm outline-none ${inputCls}`}
                        >
                          {mixOptions.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.name} ({opt.grade})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`rounded-2xl border p-6 space-y-3 ${
                      mixCheck.severity === 'safe'
                        ? 'border-[#1B6B40]/45 bg-[#1B6B40]/10'
                        : mixCheck.severity === 'caution'
                          ? 'border-amber-500/45 bg-amber-500/10'
                          : 'border-red-500/45 bg-red-500/10'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckMarkIcon
                        className={`w-5 h-5 ${
                          mixCheck.severity === 'safe'
                            ? 'text-[#1B6B40] dark:text-[#4BB568]'
                            : mixCheck.severity === 'caution'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-red-600 dark:text-red-400'
                        }`}
                      />
                      <h3 className="font-serif-luxury text-2xl font-semibold">
                        {mixCheck.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed">{mixCheck.explanation}</p>
                    <div className="pt-2 border-t border-black/10 dark:border-white/10 text-xs font-semibold">
                      Protocol: {mixCheck.protocol}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: DEALER & FPO ONBOARDING */}
              {activeTab === 'dealer' && (
                <div className="space-y-6">
                  <form onSubmit={runDealerSubmit} className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
                    <div>
                      <p className={`text-[11px] font-bold uppercase tracking-[0.2em] ${isLight ? 'text-[#9A6F2E]' : 'text-[#DFC18F]'}`}>
                        B2B STOCKIST &amp; FPO ONBOARDING
                      </p>
                      <h3 className="font-serif-luxury text-2xl font-semibold mt-1">
                        Request District Dealership Terms
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        required
                        type="text"
                        placeholder="Agro Kendra / FPO Name *"
                        value={dealerForm.businessName}
                        onChange={(e) => setDealerForm((f) => ({ ...f, businessName: e.target.value }))}
                        className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      />
                      <input
                        required
                        type="text"
                        placeholder="Proprietor / Director Name *"
                        value={dealerForm.ownerName}
                        onChange={(e) => setDealerForm((f) => ({ ...f, ownerName: e.target.value }))}
                        className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      />
                      <input
                        required
                        type="tel"
                        placeholder="10-digit Mobile *"
                        value={dealerForm.phone}
                        onChange={(e) => setDealerForm((f) => ({ ...f, phone: e.target.value }))}
                        className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      />
                      <input
                        type="email"
                        placeholder="Email (optional)"
                        value={dealerForm.email}
                        onChange={(e) => setDealerForm((f) => ({ ...f, email: e.target.value }))}
                        className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      />
                      <select
                        value={dealerForm.state}
                        onChange={(e) => setDealerForm((f) => ({ ...f, state: e.target.value }))}
                        className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      >
                        {INDIAN_STATES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <input
                        required
                        type="text"
                        placeholder="District *"
                        value={dealerForm.district}
                        onChange={(e) => setDealerForm((f) => ({ ...f, district: e.target.value }))}
                        className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      />
                      <select
                        value={dealerForm.businessType}
                        onChange={(e) => setDealerForm((f) => ({ ...f, businessType: e.target.value }))}
                        className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      >
                        <option value="Retail Agro Kendra">Retail Agro Kendra</option>
                        <option value="FPO Collective">FPO Collective</option>
                        <option value="District Distributor">District Distributor</option>
                        <option value="Commercial Plantation">Commercial Plantation</option>
                      </select>
                      <input
                        type="number"
                        min={1}
                        max={500}
                        placeholder="Monthly Volume (MT)"
                        value={dealerForm.monthlyVolumeMt}
                        onChange={(e) =>
                          setDealerForm((f) => ({ ...f, monthlyVolumeMt: Number(e.target.value) || 5 }))
                        }
                        className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      />
                    </div>

                    <input
                      type="text"
                      placeholder="GSTIN / Fertilizer License (optional)"
                      value={dealerForm.gstin}
                      onChange={(e) => setDealerForm((f) => ({ ...f, gstin: e.target.value }))}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                    />

                    <button
                      type="submit"
                      disabled={dealerBusy}
                      className="luxury-btn w-full py-3.5 rounded-full bg-[#DFC18F] text-[#141B24] text-xs font-bold uppercase tracking-[0.18em] shadow-lg hover:bg-[#EAD2A7] disabled:opacity-60 cursor-pointer"
                    >
                      {dealerBusy ? 'Submitting to Nutrifield CRM...' : 'Submit Territory Application'}
                    </button>

                    {dealerError && (
                      <p className="text-xs font-medium text-red-600 dark:text-red-400">{dealerError}</p>
                    )}
                  </form>

                  {dealerResult && (
                    <div className="rounded-2xl border border-[#1B6B40]/45 bg-[#1B6B40]/10 p-5 space-y-3">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1B6B40] dark:text-[#4BB568]">
                        LEAD REGISTERED · {dealerResult.id} · PRIORITY {dealerResult.priority}
                      </p>
                      <h4 className="font-serif-luxury text-2xl font-semibold">
                        Welcome, {dealerResult.businessName}
                      </h4>
                      <p className="text-xs leading-relaxed">
                        Your application has been scored automatically in the Nutrifield Command Center ({dealerResult.status}).
                      </p>
                      <a
                        href={dealerResult.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1B6B40] text-white text-xs font-bold uppercase tracking-[0.16em]"
                      >
                        <span>Connect Territory Manager on WhatsApp</span>
                        <ArrowUpRightIcon className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: ORDER TRACKER & ₹499 TRIAL PACK */}
              {activeTab === 'track' && (
                <div className="space-y-6">
                  {/* Live Order Tracking */}
                  <div className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isLight ? 'text-[#9A6F2E]' : 'text-[#DFC18F]'}`}>
                          DISPATCH &amp; TRIAL TRACKER
                        </p>
                        <h3 className="font-serif-luxury text-2xl font-semibold">Check Order Status</h3>
                      </div>
                      <div className="flex gap-1.5">
                        {['NF-ORD-8421', 'NF-ORD-8512'].map((seedId) => (
                          <button
                            key={seedId}
                            type="button"
                            onClick={() => {
                              setTrackQuery(seedId)
                              void runOrderTrack(seedId)
                            }}
                            className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border cursor-pointer ${
                              isLight ? 'border-[#9A6F2E]/35 text-[#9A6F2E]' : 'border-[#DFC18F]/35 text-[#DFC18F]'
                            }`}
                          >
                            {seedId}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={trackQuery}
                        onChange={(e) => setTrackQuery(e.target.value)}
                        placeholder="Order ID (NF-ORD-8421) or 10-digit Mobile"
                        className={`flex-1 rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      />
                      <button
                        type="button"
                        disabled={trackBusy}
                        onClick={() => void runOrderTrack()}
                        className="px-5 py-2.5 rounded-xl bg-[#DFC18F] text-[#141B24] text-xs font-bold uppercase tracking-[0.16em] cursor-pointer shrink-0"
                      >
                        {trackBusy ? 'Checking...' : 'Track'}
                      </button>
                    </div>

                    {trackError && (
                      <p className="text-xs font-medium text-amber-700 dark:text-amber-400">{trackError}</p>
                    )}

                    {orders.length > 0 && (
                      <div className="space-y-2.5">
                        {orders.map((ord) => (
                          <div
                            key={ord.id}
                            className={`rounded-xl border p-4 text-xs space-y-1.5 ${
                              isLight ? 'border-[#141B24]/10 bg-[#FAF6EC]/70' : 'border-white/10 bg-white/[0.03]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 font-bold">
                              <span>{ord.id} · {ord.customerName}</span>
                              <span className="text-[#1B6B40] dark:text-[#4BB568]">
                                {ord.paymentStatus} · {ord.orderStatus}
                              </span>
                            </div>
                            <p className={mutedCls}>
                              {ord.district} · Total {formatRupees(ord.total)} · {ord.paymentMethod}
                              {ord.utr ? ` (Ref: ${ord.utr})` : ''}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Field Sample Trial Kit UPI Request */}
                  <form onSubmit={runStartTrialUpi} className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
                    <div>
                      <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isLight ? 'text-[#9A6F2E]' : 'text-[#DFC18F]'}`}>
                        AGRONEER TRIAL SAMPLE DISPATCH
                      </p>
                      <h3 className="font-serif-luxury text-2xl font-semibold">
                        Order 1 kg / 1 L Agronomist Trial Pack via UPI
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={trialSku}
                        onChange={(e) => setTrialSku(e.target.value)}
                        className={`sm:col-span-2 rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      >
                        {mixOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.name} ({formatRupees(opt.price)})
                          </option>
                        ))}
                      </select>

                      <input
                        required
                        type="text"
                        placeholder="Recipient Name *"
                        value={trialName}
                        onChange={(e) => setTrialName(e.target.value)}
                        className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      />
                      <input
                        required
                        type="tel"
                        placeholder="10-digit Mobile *"
                        value={trialPhone}
                        onChange={(e) => setTrialPhone(e.target.value)}
                        className={`rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      />
                      <input
                        required
                        type="text"
                        placeholder="District & Pin Code *"
                        value={trialDistrict}
                        onChange={(e) => setTrialDistrict(e.target.value)}
                        className={`sm:col-span-2 rounded-xl border px-3.5 py-2.5 text-sm outline-none ${inputCls}`}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={upiBusy}
                      className="luxury-btn w-full py-3 rounded-full bg-[#DFC18F] text-[#141B24] text-xs font-bold uppercase tracking-[0.18em] cursor-pointer"
                    >
                      {upiBusy ? 'Generating UPI QR...' : 'Generate Instant UPI Sample QR'}
                    </button>

                    {upiError && (
                      <p className="text-xs font-medium text-red-600 dark:text-red-400">{upiError}</p>
                    )}

                    {upiSession && (
                      <div className="rounded-xl border border-[#B88946]/35 p-4 text-center space-y-3">
                        <UpiQrSvg text={upiSession.link} />
                        <p className="text-xs font-semibold">
                          Order {upiSession.orderId} · Amount {formatRupees(upiSession.amount)} · UPI {upiSession.upiId}
                        </p>
                        {!upiSession.paid ? (
                          <button
                            type="button"
                            disabled={upiBusy}
                            onClick={() => void runDemoUpiConfirm()}
                            className="px-5 py-2.5 rounded-full bg-[#1B6B40] text-white text-xs font-bold uppercase tracking-[0.16em] cursor-pointer"
                          >
                            Simulate Instant UPI Confirmation (Demo)
                          </button>
                        ) : (
                          <div className="text-xs font-bold text-[#1B6B40] dark:text-[#4BB568]">
                            PAID &amp; VERIFIED (Ref: {upiSession.utr}) · Synced live to /admin
                          </div>
                        )}
                      </div>
                    )}
                  </form>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
