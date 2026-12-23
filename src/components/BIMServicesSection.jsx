import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Cpu, Layers, ShieldCheck } from 'lucide-react'
import { BIM_PILLARS } from '../data/siteData'

/**
 * Redesigned BIM Services Section:
 * Editorial 4-Pillar Studio Showcase covering all 10 BIM services with
 * ZERO repeated images, clean borderless surfaces, and interactive discipline switching.
 */
export function BIMServicesSection({ reducedMotion }) {
  const [pillarIdx, setPillarIdx] = useState(0)
  const [serviceIdx, setServiceIdx] = useState(0)

  const activePillar = BIM_PILLARS[pillarIdx]
  const activeService = activePillar.services[serviceIdx] || activePillar.services[0]

  const selectPillar = (idx) => {
    setPillarIdx(idx)
    setServiceIdx(0)
  }

  return (
    <section
      id="bim-services"
      className="relative py-16 sm:py-24 lg:py-32 bg-white dark:bg-[#070A10] overflow-hidden transition-colors duration-300"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        {/* Clean Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-8 sm:mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-sky-700 dark:text-cyan-400 uppercase mb-3">
              <span className="w-6 h-px bg-sky-600 dark:bg-cyan-400" />
              BIM Engineering Capabilities
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.028em] text-slate-900 dark:text-white leading-[1.06]">
              Precision Building Information Modeling
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-md font-light">
            Ten specialized BIM disciplines structured into four integrated engineering pillars—from
            parametric Revit authoring and structural steel to LiDAR reality capture and 4D/5D intelligence.
          </p>
        </div>

        {/* Clean Borderless Horizontal Pillar Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 mb-8 sm:mb-10 border-b border-slate-900/10 dark:border-white/10 pb-5 sm:pb-6">
          {BIM_PILLARS.map((pillar, idx) => {
            const selected = idx === pillarIdx
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => selectPillar(idx)}
                className={`text-left p-3 sm:p-4 rounded-xl transition-all cursor-pointer ${
                  selected
                    ? 'bg-slate-900 text-white dark:bg-white/[0.08] dark:text-white shadow-md dark:shadow-none'
                    : 'bg-slate-50 dark:bg-white/[0.02] text-slate-700 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1 sm:mb-1.5">
                  <span
                    className={`font-mono-tech text-[9px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.18em] uppercase truncate ${
                      selected ? 'text-sky-300 dark:text-cyan-400' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    BIM Discipline
                  </span>
                  <span
                    className={`font-mono-tech text-[9px] sm:text-[10px] shrink-0 ${
                      selected ? 'text-slate-300' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {pillar.services.length} {pillar.services.length === 1 ? 'Service' : 'Services'}
                  </span>
                </div>
                <div className="font-display text-xs sm:text-base font-semibold leading-snug">
                  {pillar.pillarTitle}
                </div>
              </button>
            )
          })}
        </div>

        {/* Featured Editorial Showcase: Large Frameless Visual + Interactive Service Detail */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activePillar.id}
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
          >
            {/* Left 7 Cols: Unique High-Resolution Frameless Engineering Visual */}
            <div className="lg:col-span-7">
              <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#080C14]">
                <img
                  src={activePillar.image}
                  alt={activePillar.pillarTitle}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#05070B]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6">
                  <div className="font-mono-tech text-[9px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.18em] uppercase text-cyan-300 mb-1 sm:mb-1.5">
                    {activeService.code} · {activeService.lod}
                  </div>
                  <h3 className="font-display text-lg sm:text-2xl lg:text-3xl font-semibold text-white leading-tight">
                    {activePillar.pillarTitle}
                  </h3>
                  <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm text-slate-300 max-w-xl font-light line-clamp-2 sm:line-clamp-none">
                    {activePillar.tagline}
                  </p>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Clean Service Selector Pills + Technical Specification */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              {/* Sub-services inside this pillar */}
              {activePillar.services.length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {activePillar.services.map((svc, idx) => {
                    const isCurrent = idx === serviceIdx
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => setServiceIdx(idx)}
                        className={`px-3.5 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-sky-600 dark:bg-cyan-400 text-white dark:text-[#05080F]'
                            : 'bg-slate-100 dark:bg-white/[0.05] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/[0.1]'
                        }`}
                      >
                        {svc.title}
                      </button>
                    )
                  })}
                </div>
              )}

              <div>
                <div className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-sky-700 dark:text-cyan-400 mb-2">
                  {activeService.code} · {activeService.lod}
                </div>
                <h4 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight">
                  {activeService.title}
                </h4>
                <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-light">
                  {activeService.summary}
                </p>
              </div>

              {/* Clean Borderless Deliverables List */}
              <div className="space-y-3 pt-4 border-t border-slate-900/10 dark:border-white/10">
                <div className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-slate-400">
                  Core Deliverables
                </div>
                {activeService.deliverables.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-sky-600/12 dark:bg-cyan-400/15 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-sky-700 dark:text-cyan-300" />
                    </span>
                    <span className="text-sm text-slate-700 dark:text-slate-200">{item}</span>
                  </div>
                ))}
              </div>

              {/* Technical Spec Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-5 border-t border-slate-900/10 dark:border-white/10">
                <div>
                  <div className="flex items-center gap-1.5 font-mono-tech text-[9px] uppercase tracking-widest text-slate-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
                    Accuracy
                  </div>
                  <div className="font-display text-sm font-semibold text-slate-900 dark:text-white mt-1">
                    {activeService.metrics.accuracy}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 font-mono-tech text-[9px] uppercase tracking-widest text-slate-400">
                    <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
                    Standard
                  </div>
                  <div className="font-display text-sm font-semibold text-slate-900 dark:text-white mt-1">
                    {activeService.metrics.standard}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 font-mono-tech text-[9px] uppercase tracking-widest text-slate-400">
                    <Cpu className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
                    Platform
                  </div>
                  <div className="font-display text-sm font-semibold text-slate-900 dark:text-white mt-1 truncate">
                    {activeService.metrics.software}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Complete 10-Service Quick Index Strip (Borderless Architectural Hairline Matrix) */}
        <div className="mt-14 pt-8 border-t border-slate-900/10 dark:border-white/10">
          <div className="font-mono-tech text-[10px] tracking-[0.22em] uppercase text-slate-400 mb-4">
            Complete 10-Discipline BIM Scope — Click Any Capability to Inspect
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {BIM_PILLARS.flatMap((pillar, pIdx) =>
              pillar.services.map((svc, sIdx) => {
                const isSelected = pIdx === pillarIdx && sIdx === serviceIdx
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => {
                      setPillarIdx(pIdx)
                      setServiceIdx(sIdx)
                    }}
                    className={`inline-flex items-center gap-2 text-xs sm:text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'text-sky-700 dark:text-cyan-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    <span className="font-mono-tech text-[10px] opacity-60">{svc.code}</span>
                    <span>{svc.title}</span>
                  </button>
                )
              })
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
