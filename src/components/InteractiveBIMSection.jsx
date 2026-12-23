import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Building2, Eye, EyeOff, Mouse, Plane } from 'lucide-react'
import { InteractiveBIMCanvas } from './three/InteractiveBIMCanvas'
import { INTERACTIVE_SCENES } from '../data/siteData'
import { useTheme } from '../context/ThemeContext'

gsap.registerPlugin(ScrollTrigger)

const DISCIPLINE_LEGEND = [
  { label: 'HVAC Airside', color: '#00E5FF' },
  { label: 'Electrical LV', color: '#F59E0B' },
  { label: 'Cold Water', color: '#3B82F6' },
  { label: 'Hot Water', color: '#F97316' },
  { label: 'Drainage', color: '#10B981' },
  { label: 'Fire Protection', color: '#EF4444' },
]

export function InteractiveBIMSection({ lenisRef, reducedMotion }) {
  const sectionRef = useRef(null)
  const scrollTriggerRef = useRef(null)
  const progressRef = useRef(0)
  const { isDark } = useTheme()

  const [activeScene, setActiveScene] = useState(0)
  const [scrollPct, setScrollPct] = useState(0)
  const [showCallouts, setShowCallouts] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  )
  const [buildingType, setBuildingType] = useState('airport')

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      scrollTriggerRef.current = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.65,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progressRef.current = self.progress
          const maxIdx = INTERACTIVE_SCENES.length - 1
          const nearest = Math.min(maxIdx, Math.round(self.progress * maxIdx))
          setActiveScene((prev) => (prev !== nearest ? nearest : prev))
          setScrollPct(Math.round(self.progress * 100))
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const jumpToScene = (idx) => {
    const el = sectionRef.current
    if (!el) return
    const targetProgress = idx / (INTERACTIVE_SCENES.length - 1)
    const st = scrollTriggerRef.current
    const startY = st ? st.start : el.getBoundingClientRect().top + window.scrollY
    const endY = st ? st.end : startY + el.offsetHeight - window.innerHeight
    const targetScrollY = startY + (endY - startY) * targetProgress

    if (lenisRef?.current) {
      lenisRef.current.scrollTo(targetScrollY, { duration: 1.1 })
    } else {
      window.scrollTo({ top: targetScrollY, behavior: 'smooth' })
    }
  }

  const scene = INTERACTIVE_SCENES[activeScene] || INTERACTIVE_SCENES[0]
  const uiAccent =
    !isDark && (scene.accent === '#00E5FF' || scene.accent === '#94A3B8' || scene.accent === '#38BDF8')
      ? '#0284C7'
      : scene.accent

  return (
    <section
      id="bim-experience"
      ref={sectionRef}
      className="relative h-[460vh] md:h-[700vh] bg-[#EEF2F7] dark:bg-[#05070B] transition-colors duration-300"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#EEF2F7] dark:bg-[#05070B] transition-colors duration-300">
        {/* Live 3D Interactive Airport Terminal / Commercial Tower Canvas */}
        <div className="absolute inset-0 z-0">
          <InteractiveBIMCanvas
            progressRef={progressRef}
            activeScene={activeScene}
            showCallouts={showCallouts}
            buildingType={buildingType}
            forceReducedMotion={reducedMotion}
          />
        </div>

        {/* Soft Edge Vignettes */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#EEF2F7]/85 via-[#EEF2F7]/30 to-transparent dark:from-[#05070B]/85 dark:via-[#05070B]/30 dark:to-transparent pointer-events-none z-[1]" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#EEF2F7]/85 via-[#EEF2F7]/25 to-transparent dark:from-[#05070B]/88 dark:via-[#05070B]/30 dark:to-transparent pointer-events-none z-[1]" />

        {/* TOP BAR: Live 3D Building Switcher (Airport Terminal | Commercial Tower) + Legend */}
        <div className="absolute top-16 sm:top-20 inset-x-0 z-10 px-4 sm:px-8 pointer-events-none">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            {/* Building Model Switcher Pill */}
            <div className="glass-panel-strong p-1 rounded-full flex items-center gap-1 pointer-events-auto">
              <button
                type="button"
                onClick={() => setBuildingType('airport')}
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-full text-[10px] sm:text-[11px] font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                  buildingType === 'airport'
                    ? 'bg-slate-900 text-white dark:bg-cyan-400 dark:text-[#05080F] font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <Plane className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                Airport<span className="hidden sm:inline"> Terminal</span>
              </button>
              <button
                type="button"
                onClick={() => setBuildingType('tower')}
                className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-full text-[10px] sm:text-[11px] font-mono-tech uppercase tracking-wider transition-all cursor-pointer ${
                  buildingType === 'tower'
                    ? 'bg-slate-900 text-white dark:bg-cyan-400 dark:text-[#05080F] font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <Building2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">Commercial </span>Tower
              </button>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 pointer-events-auto">
              <div className="hidden xl:flex items-center gap-3.5 glass-panel px-4 py-2 rounded-full">
                {DISCIPLINE_LEGEND.map((item) => (
                  <div key={item.label} className="flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-mono-tech text-[9px] uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowCallouts((v) => !v)}
                className="glass-panel px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-slate-800 dark:text-slate-200 flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider cursor-pointer"
              >
                {showCallouts ? (
                  <Eye className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                )}
                Labels
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT-SIDE VERTICAL 7-SCENE TIMELINE SCRUBBER */}
        <div className="hidden md:flex flex-col gap-1.5 absolute right-6 lg:right-8 top-1/2 -translate-y-1/2 z-10">
          {INTERACTIVE_SCENES.map((sc, idx) => {
            const isActive = idx === activeScene
            const isPast = idx < activeScene
            const dotColor =
              !isDark && (sc.accent === '#00E5FF' || sc.accent === '#94A3B8' || sc.accent === '#38BDF8')
                ? '#0284C7'
                : sc.accent
            return (
              <button
                key={sc.code}
                type="button"
                onClick={() => jumpToScene(idx)}
                className={`group flex items-center justify-end gap-3 px-3.5 py-2 rounded-full transition-all cursor-pointer ${
                  isActive
                    ? 'glass-panel-strong'
                    : 'hover:bg-slate-900/[0.04] dark:hover:bg-white/[0.04]'
                }`}
              >
                <div className="text-right">
                  <div
                    className={`font-mono-tech text-[9px] tracking-[0.2em] uppercase ${
                      isActive
                        ? 'text-sky-700 dark:text-cyan-300'
                        : 'text-slate-500 group-hover:text-slate-800 dark:group-hover:text-slate-300'
                    }`}
                  >
                    {sc.code}
                  </div>
                  <div
                    className={`font-display text-xs font-medium ${
                      isActive
                        ? 'text-slate-950 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-950 dark:group-hover:text-white'
                    }`}
                  >
                    {sc.title}
                  </div>
                </div>
                <span
                  className="w-2.5 h-2.5 rounded-full transition-all shrink-0"
                  style={{
                    backgroundColor: isActive
                      ? dotColor
                      : isPast
                        ? `${dotColor}88`
                        : isDark
                          ? '#334155'
                          : '#CBD5E1',
                    transform: isActive ? 'scale(1.25)' : 'scale(1)',
                  }}
                />
              </button>
            )
          })}
        </div>

        {/* MOBILE BOTTOM SCENE TIMELINE BAR (Only visible on < md where right scrubber is hidden) */}
        <div className="md:hidden absolute bottom-5 inset-x-4 z-10 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white/85 dark:bg-[#0A0E16]/85 backdrop-blur-xl shadow-sm">
            <div className="min-w-0">
              <div className="font-mono-tech text-[9px] tracking-[0.18em] uppercase text-sky-700 dark:text-cyan-400">
                {scene.code} · {scrollPct}%
              </div>
              <div className="font-display text-xs font-semibold text-slate-900 dark:text-white truncate">
                {scene.title}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {INTERACTIVE_SCENES.map((sc, idx) => {
                const isActive = idx === activeScene
                return (
                  <button
                    key={sc.code}
                    type="button"
                    aria-label={`Jump to ${sc.title}`}
                    onClick={() => jumpToScene(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      isActive
                        ? 'w-5 bg-sky-600 dark:bg-cyan-400'
                        : 'w-2 bg-slate-400/50 dark:bg-slate-600'
                    }`}
                  />
                )
              })}
            </div>
          </div>
        </div>

        {/* Subtle Scroll Indicator */}
        <div className="hidden md:flex items-center gap-2 absolute bottom-8 right-8 z-10 glass-panel px-4 py-2 rounded-full pointer-events-none">
          <Mouse className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
          <span className="font-mono-tech text-[10px] tracking-[0.18em] uppercase text-slate-700 dark:text-slate-300">
            {activeScene < 6 ? 'Scroll to Explore Systems' : 'Scroll Up to Reverse'}
          </span>
        </div>

        {/* Bottom Progress Hairline */}
        <div className="absolute bottom-0 inset-x-0 h-1 bg-slate-900/10 dark:bg-white/10 z-20">
          <div
            className="h-full transition-all duration-150"
            style={{ width: `${scrollPct}%`, backgroundColor: uiAccent }}
          />
        </div>
      </div>
    </section>
  )
}
