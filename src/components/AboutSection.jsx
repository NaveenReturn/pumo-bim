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
      className="relative bg-[#F8FAFC] dark:bg-[#05070B] transition-colors duration-300"
      style={{ minHeight: '300vh' }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center">
        <div className="relative z-10 max-w-7xl mx-auto w-full h-full px-5 sm:px-8 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Clean Borderless Editorial Narrative */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-sky-700 dark:text-cyan-400 uppercase mb-4">
              <span className="w-6 h-px bg-sky-600 dark:bg-cyan-400" />
              Building Transformation
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.9rem] font-semibold tracking-[-0.028em] leading-[1.06] text-slate-900 dark:text-white">
              Beyond Architecture.
              <span className="block text-sky-600 dark:text-cyan-400">Inside Engineering.</span>
            </h2>

            <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-light">
              A landmark building is only as intelligent as the systems operating within its frame.
              Coordinated BIM and MEP engineering unite disconnected trade drawings into a single,
              clash-free digital asset before construction begins.
            </p>

            {/* Clean Borderless Stage Progression Block */}
            <div className="mt-8 pt-6 border-t border-slate-900/10 dark:border-white/10">
              <div className="flex items-center justify-between gap-3 mb-2">
                <span className="font-mono-tech text-[11px] tracking-[0.18em] text-sky-700 dark:text-cyan-300 uppercase">
                  STAGE {current.step} / 05 — {current.tag}
                </span>
                <span className="font-mono-tech text-[11px] text-slate-500 dark:text-slate-400">
                  {progressPct}%
                </span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">
                {current.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-light">
                {current.body}
              </p>

              <div className="mt-5 grid grid-cols-5 gap-2">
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
          <div className="lg:col-span-7 relative h-[46vh] sm:h-[56vh] lg:h-[78vh] rounded-2xl overflow-hidden bg-[#EEF2F7] dark:bg-[#060910]">
            <AboutCanvas progressRef={progressRef} forceReducedMotion={reducedMotion} />

            <div className="absolute top-4 left-4 pointer-events-none px-3 py-1 rounded-full bg-white/80 dark:bg-black/55 backdrop-blur-md">
              <span className="font-mono-tech text-[10px] tracking-[0.18em] text-slate-800 dark:text-slate-200 uppercase">
                HOSPITAL BIM · {current.tag}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
