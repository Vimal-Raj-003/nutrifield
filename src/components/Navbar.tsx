import { useEffect, useState } from 'react'
import { SOLUTION_MENU_ITEMS } from '../data/nutrifieldCinemaData'
import {
  ArrowUpRightIcon,
  ChevronDownIcon,
  CloseIcon,
  MenuIcon,
  MoonIcon,
  NutrifieldMark,
  SunIcon,
} from './Icons'

interface NavbarProps {
  theme: 'light' | 'dark'
  onToggleTheme: (e: React.MouseEvent<HTMLButtonElement>) => void
  onOpenPlanner: (label?: string, tab?: 'dose' | 'mix' | 'dealer' | 'track') => void
}

export function Navbar({ theme, onToggleTheme, onOpenPlanner }: NavbarProps) {
  const [pastCinema, setPastCinema] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [solutionsOpen, setSolutionsOpen] = useState(false)

  const isLight = theme === 'light'

  useEffect(() => {
    const onScroll = () => {
      const storyEl = document.getElementById('harvest-story')
      if (!storyEl) {
        setPastCinema(window.scrollY > window.innerHeight * 0.85)
        return
      }
      const rect = storyEl.getBoundingClientRect()
      setPastCinema(rect.bottom <= 90)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navBgClass = pastCinema
    ? 'bg-[#06100A]/65 backdrop-blur-xl border-b border-white/12 py-3.5 shadow-lg'
    : 'bg-gradient-to-b from-[#06100A]/58 to-transparent py-4'

  const linkColor = 'text-white/90 hover:text-[#F5DFA8]'

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${navBgClass}`}>
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between gap-4">
        <a href="#harvest-story" className="flex items-center gap-3 shrink-0 group">
          <span className="text-[#F5DFA8]">
            <NutrifieldMark className="w-9 h-9 transition-transform duration-300 group-hover:rotate-6" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-serif-luxury text-2xl sm:text-[26px] font-semibold tracking-tight text-white">
              Nutri<span className="text-[#F5DFA8]">field</span>
            </span>
            <span className="text-[9px] uppercase tracking-[0.24em] mt-0.5 text-white/75">
              Living Crop Science
            </span>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-5 xl:gap-7" aria-label="Primary navigation">
          <div
            className="relative"
            onMouseEnter={() => setSolutionsOpen(true)}
            onMouseLeave={() => setSolutionsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setSolutionsOpen((v) => !v)}
              aria-expanded={solutionsOpen}
              className={`flex items-center gap-1.5 whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.16em] transition-colors cursor-pointer py-1 ${linkColor}`}
            >
              Solutions
              <ChevronDownIcon className={`w-3.5 h-3.5 transition-transform duration-300 ${solutionsOpen ? 'rotate-180' : ''}`} />
            </button>

            {solutionsOpen && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-4 w-[650px]">
                <div
                  className={`rounded-3xl border p-5 shadow-2xl backdrop-blur-2xl grid grid-cols-2 gap-3 ${
                    isLight
                      ? 'bg-[#FFFDF9]/96 border-[#16653B]/20 text-[#112218]'
                      : 'bg-[#0C1B14]/96 border-[#4BB568]/25 text-white'
                  }`}
                >
                  {SOLUTION_MENU_ITEMS.map((item) => (
                    <a
                      key={item.title}
                      href={item.href}
                      onClick={() => setSolutionsOpen(false)}
                      className={`group flex items-center gap-3.5 p-2.5 rounded-2xl border transition-all ${
                        isLight
                          ? 'border-transparent hover:border-[#16653B]/30 hover:bg-[#EFF7F1]'
                          : 'border-transparent hover:border-[#5FD184]/35 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="w-16 h-12 rounded-xl overflow-hidden shrink-0">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9px] uppercase tracking-[0.18em] font-bold text-[#16653B] dark:text-[#5FD184]">
                          {item.tag}
                        </span>
                        <p className="text-sm font-semibold truncate">{item.title}</p>
                        <p className={`text-[11px] truncate ${isLight ? 'text-[#4B6554]' : 'text-[#93AFA0]'}`}>
                          {item.tagline}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <a href="#harvest-story" className={`whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.16em] transition-colors ${linkColor}`}>
            Harvest Story
          </a>
          <a href="#crop-programs" className={`whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.16em] transition-colors ${linkColor}`}>
            Crop Programs
          </a>
          <a href="#science-stage" className={`whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.16em] transition-colors ${linkColor}`}>
            Formulations
          </a>
          <a href="#inside-formula" className={`whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.16em] transition-colors ${linkColor}`}>
            Field Prep
          </a>
          <a href="/admin" className={`whitespace-nowrap text-[11px] font-bold uppercase tracking-[0.16em] transition-colors ${linkColor}`}>
            Admin Desk
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isLight ? 'Switch to Night Canopy mode' : 'Switch to Morning Sun mode'}
            className="w-10 h-10 rounded-full border flex items-center justify-center shrink-0 transition-all cursor-pointer bg-black/30 border-white/30 text-[#F5DFA8] hover:bg-white hover:text-[#112218]"
          >
            {isLight ? <MoonIcon className="w-4 h-4" /> : <SunIcon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => onOpenPlanner('Acre Dose Schedule', 'dose')}
            className="hidden sm:inline-flex agro-btn-sheen group items-center gap-2 whitespace-nowrap px-5 py-2.5 rounded-full bg-[#16653B] text-white text-[11px] font-bold uppercase tracking-[0.16em] shadow-md border border-[#4ADE80]/30 hover:bg-[#125330] transition-all cursor-pointer shrink-0"
          >
            <span>Plan Crop Schedule</span>
            <ArrowUpRightIcon className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer bg-black/35 border-white/30 text-white"
          >
            {mobileOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className={`lg:hidden border-t backdrop-blur-2xl px-6 py-6 space-y-4 ${
            isLight
              ? 'bg-[#FAF9F4]/98 border-[#112218]/10 text-[#112218]'
              : 'bg-[#08130E]/98 border-white/10 text-white'
          }`}
        >
          <div className="grid grid-cols-2 gap-3 text-xs font-bold uppercase tracking-[0.14em]">
            <a href="#harvest-story" onClick={() => setMobileOpen(false)} className="py-2.5">
              Harvest Story
            </a>
            <a href="#crop-programs" onClick={() => setMobileOpen(false)} className="py-2.5">
              Crop Programs
            </a>
            <a href="#science-stage" onClick={() => setMobileOpen(false)} className="py-2.5">
              Formulations
            </a>
            <a href="#inside-formula" onClick={() => setMobileOpen(false)} className="py-2.5">
              Field Prep
            </a>
            <a href="#partner-sanctuary" onClick={() => setMobileOpen(false)} className="py-2.5">
              Partner Desk
            </a>
            <a href="/admin" onClick={() => setMobileOpen(false)} className="py-2.5 text-[#16653B] dark:text-[#5FD184]">
              Admin Desk
            </a>
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false)
              onOpenPlanner('Acre Dose Schedule', 'dose')
            }}
            className="w-full py-3.5 rounded-full bg-[#16653B] text-white text-xs font-bold uppercase tracking-[0.18em]"
          >
            Plan Crop Schedule
          </button>
        </div>
      )}
    </header>
  )
}
