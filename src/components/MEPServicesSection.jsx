import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Droplets, Flame, Wind, Zap, ArrowUpRight } from 'lucide-react'
import { MEP_DELIVERABLES, MEP_SUITES } from '../data/siteData'
import { useTheme } from '../context/ThemeContext'

const SUITE_ICONS = [Wind, Zap, Droplets, Flame]

/**
 * Redesigned MEP Services Section:
 * Clean 2x2 Architectural Discipline Grid with 4 100% unique MEP visuals (zero repetition),
 * paired with a clean borderless Shop & As-Built Drawings Engineering Handover Band.
 */
export function MEPServicesSection({ reducedMotion }) {
  const [expandedId, setExpandedId] = useState('hvac-suite')
  const { isDark } = useTheme()

  return (
    <section
      id="mep-services"
      className="relative py-16 sm:py-24 lg:py-32 bg-[#F4F6FA] dark:bg-[#05070B] overflow-hidden transition-colors duration-300"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-sky-700 dark:text-cyan-400 uppercase mb-3">
              <span className="w-6 h-px bg-sky-600 dark:bg-cyan-400" />
              MEP Engineering Systems
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.028em] text-slate-900 dark:text-white leading-[1.06]">
              Mechanical, Electrical, Plumbing &amp; Life Safety
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-md font-light">
            Full-lifecycle building systems engineering—from thermal &amp; hydraulic calculations
            to coordinated fabrication shop drawings and LOD 500 as-built digital twins.
          </p>
        </div>

        {/* 2x2 Unique-Visual MEP Discipline Suites (Zero Repeated Images, Borderless Modern Elevation) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {MEP_SUITES.map((suite, idx) => {
            const Icon = SUITE_ICONS[idx % SUITE_ICONS.length]
            const accent = isDark ? suite.darkAccent : suite.accent
            const isActive = expandedId === suite.id

            return (
              <motion.article
                key={suite.id}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: (idx % 2) * 0.08 }}
                onClick={() => setExpandedId(suite.id)}
                className={`group rounded-2xl overflow-hidden bg-white dark:bg-[#0B0F17] transition-all cursor-pointer ${
                  isActive
                    ? 'shadow-[0_20px_50px_rgba(15,23,42,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)]'
                    : 'shadow-[0_8px_24px_rgba(15,23,42,0.05)] dark:shadow-none hover:shadow-lg'
                }`}
              >
                {/* Frameless 16:9 Unique Engineering Visual */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#060910]">
                  <img
                    src={suite.image}
                    alt={suite.headline}
                    onError={(e) => {
                      if (e.currentTarget.src !== suite.fallbackImage) {
                        e.currentTarget.src = suite.fallbackImage
                      }
                    }}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060910]/90 via-[#060910]/20 to-transparent" />

                  <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                    <span className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-[10px] sm:text-[11px] font-medium tracking-wide uppercase text-white">
                      <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5" style={{ color: suite.darkAccent }} />
                      {suite.discipline}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md font-mono-tech text-[9px] sm:text-[10px] text-slate-200">
                      {suite.kpi}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-4 right-4 sm:bottom-4 sm:left-5 sm:right-5 flex items-end justify-between gap-4">
                    <div>
                      <div className="font-mono-tech text-[9px] sm:text-[10px] tracking-widest uppercase text-slate-300">
                        {suite.standard}
                      </div>
                      <h3 className="font-display text-lg sm:text-2xl font-semibold text-white mt-0.5 leading-snug">
                        {suite.headline}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Clean Borderless Specification Body */}
                <div className="p-5 sm:p-7 space-y-4 sm:space-y-5">
                  <div className="flex flex-wrap gap-2">
                    {suite.includedServices.map((name) => (
                      <span
                        key={name}
                        className="px-3 py-1 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200"
                      >
                        {name}
                      </span>
                    ))}
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-light">
                    {suite.summary}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-4 border-t border-slate-900/8 dark:border-white/8">
                    {suite.specs.map((spec) => (
                      <div key={spec} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                        <span
                          className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: accent }}
                        />
                        <span>{spec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>

        {/* Dedicated Fabrication & Handover Strip: Shop Drawings & As-Built Drawings */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          {MEP_DELIVERABLES.map((del) => (
            <div
              key={del.code}
              className="rounded-2xl bg-white dark:bg-[#0B0F17] p-5 sm:p-8 shadow-[0_8px_24px_rgba(15,23,42,0.04)] dark:shadow-none flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-3">
                  <span className="font-mono-tech text-[10px] tracking-[0.22em] uppercase text-sky-700 dark:text-cyan-400">
                    {del.code} · {del.badge}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </div>
                <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                  {del.title}
                </h3>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-light">
                  {del.summary}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-900/8 dark:border-white/8 flex flex-wrap gap-x-5 gap-y-2">
                {del.highlights.map((h) => (
                  <span
                    key={h}
                    className="font-mono-tech text-[10px] tracking-wider uppercase text-slate-500 dark:text-slate-400"
                  >
                    · {h}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
