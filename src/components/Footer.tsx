import { FOOTER_DIRECTORY } from '../data/nutrifieldCinemaData'
import { ArrowUpRightIcon, NutrifieldMark } from './Icons'

interface FooterProps {
  theme: 'light' | 'dark'
  onOpenPlanner: (
    targetLabel: string,
    tab?: 'dose' | 'mix' | 'dealer' | 'track',
    preselectedCrop?: string,
  ) => void
}

export function Footer({ theme, onOpenPlanner }: FooterProps) {
  const isLight = theme === 'light'

  return (
    <footer
      className={`relative z-10 border-t backdrop-blur-2xl transition-colors duration-500 ${
        isLight
          ? 'bg-[#EFF7F1]/86 border-[#112218]/10 text-[#112218]'
          : 'bg-[#0A1712]/88 border-white/10 text-[#F4F7F2]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-5">
            <a href="#harvest-story" className="inline-flex items-center gap-3">
              <span className={isLight ? 'text-[#16653B]' : 'text-[#5FD184]'}>
                <NutrifieldMark className="w-9 h-9" />
              </span>
              <div>
                <p className="font-serif-luxury text-2xl font-semibold tracking-tight">
                  Nutri<span className={isLight ? 'text-[#16653B]' : 'text-[#5FD184]'}>field</span>
                </p>
                <p className={`text-[9px] uppercase tracking-[0.24em] ${isLight ? 'text-[#4B6554]' : 'text-[#93AFA0]'}`}>
                  Living Crop Science
                </p>
              </div>
            </a>

            <p className={`text-sm leading-relaxed max-w-sm ${isLight ? 'text-[#264030]' : 'text-[#CFDED4]'}`}>
              100% water-soluble crystalline NPKs, EDTA-6 chelates, live rhizosphere biology, and precision crop scheduling across India.
            </p>

            <div className="space-y-1.5 text-xs">
              <p className={isLight ? 'text-[#4B6554]' : 'text-[#93AFA0]'}>
                Agronomy Advisory:{' '}
                <a href="mailto:agronomy@nutrifield.in" className="font-semibold underline underline-offset-4">
                  agronomy@nutrifield.in
                </a>
              </p>
              <p className={isLight ? 'text-[#4B6554]' : 'text-[#93AFA0]'}>
                Field Line: <span className="font-semibold">+91 422 298 4410</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#16653B] dark:text-[#5FD184]">
              Explore
            </p>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_DIRECTORY.navigation.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className={`transition-colors hover:underline underline-offset-4 ${
                      isLight ? 'text-[#264030] hover:text-[#16653B]' : 'text-[#CFDED4] hover:text-[#5FD184]'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#16653B] dark:text-[#5FD184]">
              Crop Programs
            </p>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_DIRECTORY.programs.map((prog) => (
                <li key={prog.label}>
                  <button
                    type="button"
                    onClick={() => onOpenPlanner(prog.label, 'dose', prog.queryCrop)}
                    className={`w-full flex items-center justify-between gap-3 text-left cursor-pointer transition-colors ${
                      isLight ? 'text-[#264030] hover:text-[#16653B]' : 'text-[#CFDED4] hover:text-[#5FD184]'
                    }`}
                  >
                    <span>{prog.label}</span>
                    <span className="text-[10px] uppercase tracking-[0.16em] opacity-65">{prog.tag}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#16653B] dark:text-[#5FD184]">
              Field Tools
            </p>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_DIRECTORY.science.map((tool) => (
                <li key={tool.label}>
                  <button
                    type="button"
                    onClick={() => onOpenPlanner(tool.label, tool.tab)}
                    className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      isLight ? 'text-[#264030] hover:text-[#16653B]' : 'text-[#CFDED4] hover:text-[#5FD184]'
                    }`}
                  >
                    <span>{tool.label}</span>
                    <ArrowUpRightIcon className="w-3.5 h-3.5 opacity-60" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          className={`mt-14 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs ${
            isLight ? 'border-[#112218]/10 text-[#4B6554]' : 'border-white/10 text-[#93AFA0]'
          }`}
        >
          <p>© {new Date().getFullYear()} Nutrifield Crop Science India.</p>
          <div className="flex items-center gap-6">
            <a href="/admin" className="hover:underline underline-offset-4">
              Admin Command
            </a>
            <a href="#harvest-story" className="hover:underline underline-offset-4 font-semibold">
              Back to Top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
