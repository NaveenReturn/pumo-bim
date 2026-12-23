import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Compass, Cpu, FileCheck, Shield } from 'lucide-react'
import { CONSULTING_PHASES, CONSULTING_SERVICES } from '../data/siteData'

const ICONS = [Shield, Compass, Cpu, FileCheck]

export function ConsultingSection({ onNavigate, reducedMotion }) {
  const [activeId, setActiveId] = useState(CONSULTING_SERVICES[0].id)
  const active = CONSULTING_SERVICES.find((c) => c.id === activeId) || CONSULTING_SERVICES[0]

  return (
    <section
      id="consulting"
      className="relative py-16 sm:py-24 lg:py-32 bg-white dark:bg-[#070A10] overflow-hidden transition-colors duration-300"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        {/* Formal Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-sky-700 dark:text-cyan-400 uppercase mb-3">
              <span className="w-6 h-px bg-sky-600 dark:bg-cyan-400" />
              Advisory &amp; Strategic Consulting
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-slate-900 dark:text-white leading-[1.08]">
              Executive BIM &amp; MEP Consulting for Complex Capital Projects
            </h2>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
            Beyond modeling production, our principal directors advise developers, EPC contractors,
            and institutions on ISO 19650 governance, MEP peer reviews, and offsite prefabrication.
          </p>
        </div>

        {/* Clean 2-Column Executive Consulting Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-12 sm:mb-16">
          {/* Left 5 Cols: 4 Consulting Practice Selectors (Compact 2x2 Grid on Mobile, Vertical Stack on Desktop) */}
          <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 gap-2.5 sm:gap-3">
            {CONSULTING_SERVICES.map((item, idx) => {
              const Icon = ICONS[idx % ICONS.length]
              const isSelected = item.id === active.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`text-left p-3.5 sm:p-5 rounded-2xl transition-all cursor-pointer flex flex-col sm:flex-row items-start gap-2.5 sm:gap-4 ${
                    isSelected
                      ? 'bg-slate-900 text-white dark:bg-white/[0.08] shadow-lg dark:shadow-none'
                      : 'bg-slate-50 dark:bg-white/[0.02] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-sky-500/20 dark:bg-cyan-400/20 text-sky-300 dark:text-cyan-300'
                        : 'bg-white dark:bg-white/[0.06] text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <div
                      className={`text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase ${
                        isSelected
                          ? 'text-sky-300 dark:text-cyan-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {item.category}
                    </div>
                    <div className="font-display text-xs sm:text-base font-semibold mt-0.5 leading-snug">
                      {item.title}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Right 7 Cols: Active Advisory Practice Brief */}
          <motion.div
            key={active.id}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:col-span-7 rounded-2xl bg-slate-50 dark:bg-[#0B0F17] p-5 sm:p-8 lg:p-10 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-900/10 dark:border-white/10">
                <span className="text-xs font-semibold tracking-[0.16em] uppercase text-sky-700 dark:text-cyan-400">
                  {active.category}
                </span>
                <span className="px-3.5 py-1 rounded-full bg-white dark:bg-white/[0.06] text-xs font-semibold text-slate-900 dark:text-cyan-300">
                  {active.metric.label}: {active.metric.value}
                </span>
              </div>

              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white mt-6 tracking-tight">
                {active.title}
              </h3>

              <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {active.summary}
              </p>

              <div className="mt-7 space-y-3.5">
                <div className="text-xs font-semibold tracking-wider uppercase text-slate-500 dark:text-slate-400">
                  Advisory Deliverables
                </div>
                {active.outcomes.map((out) => (
                  <div key={out} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-sky-600/12 dark:bg-cyan-400/15 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 text-sky-700 dark:text-cyan-300" />
                    </span>
                    <span className="text-sm text-slate-800 dark:text-slate-200">{out}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Direct engagement with Principal BIM &amp; MEP Directors
              </div>
              <button
                type="button"
                onClick={() => onNavigate?.('#contact')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 dark:bg-cyan-400 text-white dark:text-[#05080F] text-xs font-semibold uppercase tracking-wider hover:bg-sky-700 dark:hover:bg-cyan-300 transition-colors cursor-pointer"
              >
                Schedule Advisory Call
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Clean 4-Phase Consulting Delivery Methodology Bar */}
        <div className="pt-10 border-t border-slate-900/10 dark:border-white/10">
          <div className="text-xs font-semibold tracking-[0.18em] uppercase text-slate-500 dark:text-slate-400 mb-6">
            Consulting Engagement Methodology
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CONSULTING_PHASES.map((step) => (
              <div key={step.phase} className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
                  {step.phase}
                </div>
                <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {step.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
