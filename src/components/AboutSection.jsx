import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AboutCanvas } from './three/AboutCanvas'

gsap.registerPlugin(ScrollTrigger)

const TRANSFORMATION_STAGES = [
  {
    step: '01',
    tag: 'EXTERIOR ENVELOPE',
    title: 'Architectural Massing & Facade',
    body: 'Every high-performing asset begins with an intelligent architectural digital twin—capturing curtain-wall geometry, thermal performance, and spatial zoning.',
  },
  {
    step: '02',
    tag: 'ENVELOPE TRANSPARENCY',
    title: 'Peeling Back the Architectural Skin',
    body: 'Conventional 2D drawings hide spatial conflicts behind flat elevations. Rendering the facade translucent exposes the coordination zones hidden above every ceiling.',
  },
  {
    step: '03',
    tag: 'STRUCTURAL WIREFRAME',
    title: 'Parametric Wireframe Geometry',
    body: 'Transforming mass into precision BIM wireframes lets engineers verify datum grids, floor-to-floor clearances, and slab penetrations down to ±1.5mm.',
  },
  {
    step: '04',
    tag: 'LOAD-BEARING SKELETON',
    title: 'Internal Floors, Core & Steel Frame',
    body: 'Wide-flange I-beam girders, H-columns, and reinforced shear cores define the immovable structural boundaries through which every utility must navigate.',
  },
  {
    step: '05',
    tag: 'COORDINATED MEP SYSTEMS',
    title: 'Engineering Systems Come Alive Inside',
    body: 'HVAC ductwork, electrical busways, domestic plumbing, and pressurized fire suppression materialize in harmony—eliminating field clashes prior to fabrication.',
  },
]

export function AboutSection({ reducedMotion }) {
  const sectionRef = useRef(null)
  const progressRef = useRef(0)
  const [activeStage, setActiveStage] = useState(0)
  const [progressPct, setProgressPct] = useState(0)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.7,
        onUpdate: (self) => {
          progressRef.current = self.progress
          const idx = Math.min(
            TRANSFORMATION_STAGES.length - 1,
            Math.floor(self.progress * TRANSFORMATION_STAGES.length)
          )
          setActiveStage((prev) => (prev !== idx ? idx : prev))
          setProgressPct(Math.round(self.progress * 100))
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  const current = TRANSFORMATION_STAGES[activeStage]

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative min-h-[240vh] lg:min-h-[300vh] bg-[#F8FAFC] dark:bg-[#05070B] transition-colors duration-300"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden flex items-center">
        <div className="relative z-10 max-w-7xl mx-auto w-full h-full px-4 sm:px-8 pt-16 pb-4 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-10 items-center content-center">
          {/* Left Column: Clean Borderless Editorial Narrative */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2.5 text-[11px] sm:text-xs font-semibold tracking-[0.18em] text-sky-700 dark:text-cyan-400 uppercase mb-2 sm:mb-4">
              <span className="w-6 h-px bg-sky-600 dark:bg-cyan-400" />
              Building Transformation
            </div>

            <h2 className="font-display text-2xl sm:text-4xl lg:text-[2.9rem] font-semibold tracking-[-0.028em] leading-[1.06] text-slate-900 dark:text-white">
              Beyond Architecture.
              <span className="block text-sky-600 dark:text-cyan-400">Inside Engineering.</span>
            </h2>

            <p className="hidden sm:block mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-light">
              A landmark building is only as intelligent as the systems operating within its frame.
              Coordinated BIM and MEP engineering unite disconnected trade drawings into a single,
              clash-free digital asset before construction begins.
            </p>

            {/* Clean Borderless Stage Progression Block */}
            <div className="mt-3 pt-3 sm:mt-8 sm:pt-6 border-t border-slate-900/10 dark:border-white/10">
              <div className="flex items-center justify-between gap-2 sm:gap-3 mb-1 sm:mb-2">
                <span className="font-mono-tech text-[10px] sm:text-[11px] tracking-[0.14em] sm:tracking-[0.18em] text-sky-700 dark:text-cyan-300 uppercase truncate">
                  STAGE {current.step} / 05 — {current.tag}
                </span>
                <span className="font-mono-tech text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                  {progressPct}%
                </span>
              </div>
              <h3 className="font-display text-lg sm:text-2xl font-semibold text-slate-900 dark:text-white">
                {current.title}
              </h3>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-light line-clamp-2 sm:line-clamp-none">
                {current.body}
              </p>

              <div className="mt-3 sm:mt-5 grid grid-cols-5 gap-1.5 sm:gap-2">
                {TRANSFORMATION_STAGES.map((st, idx) => (
                  <div key={st.step} className="space-y-1.5">
                    <div
                      className={`h-0.5 rounded-full transition-colors duration-300 ${
                        idx <= activeStage
                          ? 'bg-sky-600 dark:bg-cyan-400'
                          : 'bg-slate-900/12 dark:bg-white/12'
                      }`}
                    />
                    <div
                      className={`hidden sm:block font-mono-tech text-[9px] tracking-wider uppercase transition-colors ${
                        idx === activeStage
                          ? 'text-sky-700 dark:text-cyan-300 font-semibold'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {st.step}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Seamless Frameless 3D Viewport */}
          <div className="lg:col-span-7 relative h-[36vh] min-h-[230px] sm:h-[44vh] lg:h-[78vh] rounded-2xl overflow-hidden bg-[#EEF2F7] dark:bg-[#060910]">
            <AboutCanvas progressRef={progressRef} forceReducedMotion={reducedMotion} />

            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 pointer-events-none px-2.5 sm:px-3 py-1 rounded-full bg-white/80 dark:bg-black/55 backdrop-blur-md">
              <span className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.18em] text-slate-800 dark:text-slate-200 uppercase">
                HOSPITAL BIM · {current.tag}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
