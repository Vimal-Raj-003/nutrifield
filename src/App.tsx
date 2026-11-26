import { useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { ContinuousAgroBackdrop } from './components/ContinuousAgroBackdrop'
import { Navbar } from './components/Navbar'
import { ScrollHarvestCinema } from './components/ScrollHarvestCinema'
import { CropCinemaStrip } from './components/CropCinemaStrip'
import { PouchBurstStage } from './components/PouchBurstStage'
import { InsideFormulaStage } from './components/InsideFormulaStage'
import { EditorialToolsIndex } from './components/EditorialToolsIndex'
import { Footer } from './components/Footer'
import { CropPlannerDrawer, type PlannerTab } from './components/CropPlannerDrawer'
import { KrishiConciergeBot } from './components/KrishiConciergeBot'

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document === 'undefined') return 'light'
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
  })

  const [storyPos, setStoryPos] = useState(0)
  const [contextScene, setContextScene] = useState<string | null>('/images/scenes/scene-grapes-vineyard.jpg')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerTab, setDrawerTab] = useState<PlannerTab>('dose')
  const [drawerLabel, setDrawerLabel] = useState('Acre Dose Schedule')
  const [preselectedCrop, setPreselectedCrop] = useState<string>('grapes')

  useEffect(() => {
    const boot = document.getElementById('boot')
    if (boot) boot.remove()
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('nutrifield-theme', theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  const handleToggleTheme = (_e: React.MouseEvent<HTMLButtonElement>) => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  const openPlanner = useCallback(
    (label = 'Acre Dose Schedule', tab: PlannerTab = 'dose', crop?: string) => {
      setDrawerLabel(label)
      setDrawerTab(tab)
      if (crop) setPreselectedCrop(crop)
      setDrawerOpen(true)
    },
    [],
  )

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full selection:bg-[#16653B] selection:text-white">
        <ContinuousAgroBackdrop
          theme={theme}
          contextScene={contextScene}
          onStoryPos={setStoryPos}
        />

        <Navbar
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenPlanner={(label, tab) => openPlanner(label, tab)}
        />

        <main className="relative z-10">
          <ScrollHarvestCinema
            storyPos={storyPos}
            onOpenPlanner={(label, tab, crop) => openPlanner(label, tab, crop)}
          />

          {/* Soft Feathered Clarity Veil Over Crop Panels & 3D Globe Only — Feathers Invisibly Into Crisp Film & Finale */}
          <div className="relative z-10">
            <div className="relative">
              <div
                className="pointer-events-none absolute inset-x-0 -top-40 -bottom-28 -z-10"
                style={{
                  backdropFilter: 'blur(6px) saturate(1.1)',
                  WebkitBackdropFilter: 'blur(6px) saturate(1.1)',
                  background:
                    'linear-gradient(180deg, rgba(6,16,10,0) 0%, rgba(6,16,10,0.36) 240px, rgba(6,16,10,0.36) calc(100% - 240px), rgba(6,16,10,0) 100%)',
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, black 240px, black calc(100% - 240px), transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, black 240px, black calc(100% - 240px), transparent 100%)',
                }}
                aria-hidden="true"
              />

              <CropCinemaStrip
                onSceneFocus={setContextScene}
                onOpenPlanner={(label, tab, crop) => openPlanner(label, tab, crop)}
              />

              <PouchBurstStage
                onSceneFocus={setContextScene}
                onOpenPlanner={(label, tab, crop) => openPlanner(label, tab, crop)}
              />
            </div>

            <InsideFormulaStage
              onSceneFocus={setContextScene}
              onOpenPlanner={(label, tab, crop) => openPlanner(label, tab, crop)}
            />

            <EditorialToolsIndex
              onSceneFocus={setContextScene}
              onOpenPlanner={(label, tab, crop) => openPlanner(label, tab, crop)}
            />
          </div>
        </main>

        <Footer
          theme={theme}
          onOpenPlanner={(label, tab, crop) => openPlanner(label, tab, crop)}
        />

        <CropPlannerDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          theme={theme}
          initialTab={drawerTab}
          contextLabel={drawerLabel}
          preselectedCrop={preselectedCrop}
        />

        <KrishiConciergeBot
          theme={theme}
          onOpenPlanner={(label, tab, crop) => openPlanner(label, tab, crop)}
        />
      </div>
    </MotionConfig>
  )
}
