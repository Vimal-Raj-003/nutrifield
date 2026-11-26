import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sendAssistantChat } from '../lib/api'
import type { ChatAction, ChatMessage } from '../lib/types'
import { ArrowUpRightIcon, CloseIcon, NutrifieldMark } from './Icons'

interface Props {
  theme: 'light' | 'dark'
  onOpenPlanner: (
    targetLabel: string,
    tab?: 'dose' | 'mix' | 'dealer' | 'track',
    preselectedCrop?: string,
  ) => void
}

const INITIAL_PROMPTS = [
  '19:19:19 paddy dose per acre',
  'Can I mix CalBor and 00:52:34?',
  'Apply for district dealership',
  'Track order NF-ORD-8421',
]

export function KrishiConciergeBot({ theme, onOpenPlanner }: Props) {
  const isLight = theme === 'light'
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      from: 'bot',
      text: 'Namaskaram. Ask me about per-acre crop schedules, tank-mix chemical safety, sample trial orders, or district dealership terms.',
    },
  ])
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_PROMPTS)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, open])

  const handleAction = (action: ChatAction) => {
    if (action.type === 'calculator') {
      onOpenPlanner(action.label, 'dose', action.target !== 'dose' ? action.target : undefined)
      return
    }
    if (action.type === 'track') {
      onOpenPlanner(action.label, 'track')
      return
    }
    if (action.type === 'product') {
      onOpenPlanner(action.label, 'mix')
      return
    }
    if (action.type === 'scroll' && action.target) {
      const targetEl = document.querySelector(action.target)
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' })
        setOpen(false)
      }
    }
  }

  const submitQuery = async (textToSend: string) => {
    const clean = textToSend.trim()
    if (!clean || loading) return

    setMessages((prev) => [
      ...prev,
      { id: `me-${Date.now()}`, from: 'me', text: clean },
    ])
    setInput('')
    setLoading(true)

    try {
      const res = await sendAssistantChat(clean)
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          from: 'bot',
          text: res.reply,
          action: res.action,
        },
      ])
      if (Array.isArray(res.suggestions) && res.suggestions.length > 0) {
        setSuggestions(res.suggestions.slice(0, 3))
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          from: 'bot',
          text: 'Connection paused. You can open the interactive Crop Planner drawer directly or reach agronomy@nutrifield.in.',
          action: { type: 'calculator', label: 'Open Crop Planner', target: 'grapes' },
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-[95] flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`w-[360px] max-w-[calc(100vw-2rem)] rounded-[28px] border shadow-2xl backdrop-blur-2xl overflow-hidden flex flex-col ${
              isLight
                ? 'bg-[#FAF9F4]/98 border-[#16653B]/25 text-[#112218]'
                : 'bg-[#0B1912]/96 border-[#5FD184]/30 text-[#F4F7F2]'
            }`}
          >
            <div
              className={`px-5 py-4 border-b flex items-center justify-between gap-3 ${
                isLight ? 'border-[#112218]/10 bg-[#EFF7F1]' : 'border-white/10 bg-white/[0.03]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2E8B57]" />
                <div className="min-w-0">
                  <p className="font-serif-luxury text-lg font-semibold leading-none">
                    Krishi Field Concierge
                  </p>
                  <p className={`text-[10px] uppercase tracking-[0.2em] mt-1 ${isLight ? 'text-[#4B6554]' : 'text-[#93AFA0]'}`}>
                    Agronomy &amp; Tank Guard Desk
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Krishi assistant"
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[320px] overflow-y-auto px-5 py-4 space-y-3 text-sm">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.from === 'me' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 leading-relaxed text-[13px] ${
                      msg.from === 'me'
                        ? 'bg-[#16653B] text-white font-medium'
                        : isLight
                          ? 'bg-[#EFF7F1] text-[#112218]'
                          : 'bg-white/[0.08] text-[#F4F7F2]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.action && (
                    <button
                      type="button"
                      onClick={() => handleAction(msg.action!)}
                      className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C59038] text-white text-[11px] font-bold tracking-wide hover:opacity-90 cursor-pointer"
                    >
                      <span>{msg.action.label}</span>
                      <ArrowUpRightIcon className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
              {loading && (
                <div className="text-xs italic opacity-65">Consulting agronomy engine...</div>
              )}
              <div ref={endRef} />
            </div>

            <div className="px-5 pb-3 flex flex-wrap gap-1.5">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void submitQuery(s)}
                  className={`text-[11px] px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                    isLight
                      ? 'border-[#16653B]/25 bg-[#EFF7F1] text-[#16653B] hover:bg-[#16653B] hover:text-white'
                      : 'border-[#5FD184]/25 bg-white/[0.04] text-[#5FD184] hover:bg-[#5FD184] hover:text-[#08130E]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                void submitQuery(input)
              }}
              className={`px-4 py-3 border-t flex items-center gap-2 ${
                isLight ? 'border-[#112218]/10' : 'border-white/10'
              }`}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask crop, dose, or tank mix..."
                aria-label="Ask Krishi Field Concierge"
                className={`flex-1 bg-transparent text-sm outline-none placeholder:opacity-55 px-2 ${
                  isLight ? 'text-[#112218]' : 'text-white'
                }`}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-4 py-2 rounded-full bg-[#16653B] text-white text-[11px] font-bold uppercase tracking-[0.16em] disabled:opacity-45 cursor-pointer"
              >
                Send
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Low-Profile Circular Botanical Concierge Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title="Ask Agronomy"
        aria-label={open ? 'Close Krishi Field Concierge' : 'Open Krishi Field Concierge'}
        className="group relative w-11 h-11 rounded-full flex items-center justify-center shadow-xl border border-[#C59038]/55 bg-[#16653B]/92 backdrop-blur-md text-white cursor-pointer hover:bg-[#125330] hover:scale-105 transition-all"
      >
        <NutrifieldMark className="w-5 h-5 text-[#FDE68A]" />
        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#4ADE80] border-2 border-[#FAF9F4]" />
      </button>
    </div>
  )
}
