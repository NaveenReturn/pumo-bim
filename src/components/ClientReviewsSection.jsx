import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react'
import { CLIENT_REVIEWS } from '../data/siteData'

const TRUSTED_SECTORS = [
  'International Aviation Authorities',
  'Tier-1 EPC Contractors',
  'Tertiary Healthcare Systems',
  'Institutional REIT Developers',
  'Semiconductor & Data Infrastructure',
]

export function ClientReviewsSection({ reducedMotion }) {
  const [activeIdx, setActiveIdx] = useState(0)
  const current = CLIENT_REVIEWS[activeIdx]

  const goPrev = () =>
    setActiveIdx((i) => (i - 1 + CLIENT_REVIEWS.length) % CLIENT_REVIEWS.length)
  const goNext = () => setActiveIdx((i) => (i + 1) % CLIENT_REVIEWS.length)

  return (
    <section
      id="reviews"
      className="relative py-16 sm:py-24 lg:py-32 bg-[#F4F6FA] dark:bg-[#05070B] overflow-hidden transition-colors duration-300"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        {/* Header + Summary Trust Indicators */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-10 sm:mb-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-sky-700 dark:text-cyan-400 uppercase mb-3">
              <span className="w-6 h-px bg-sky-600 dark:bg-cyan-400" />
              Client Endorsements
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-slate-900 dark:text-white leading-[1.08]">
              Trusted by Global Project Directors &amp; Engineering Leaders
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <div>
              <div className="flex items-center gap-1 text-amber-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mt-1">
                4.9 / 5.0 Client Rating · 94% Repeat Partners
              </div>
            </div>
          </div>
        </div>

        {/* Featured Executive Review Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#0B0F17] p-5 sm:p-8 lg:p-11 shadow-[0_12px_36px_rgba(15,23,42,0.05)] dark:shadow-none flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-5 sm:space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
                  <div className="flex items-center gap-2 sm:gap-2.5">
                    <Quote className="w-5 h-5 sm:w-6 sm:h-6 text-sky-600 dark:text-cyan-400 shrink-0" />
                    <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
                      {current.projectType}
                    </span>
                  </div>
                  <span className="px-3 sm:px-3.5 py-1 rounded-full bg-slate-100 dark:bg-white/[0.06] text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-cyan-300">
                    {current.impact}
                  </span>
                </div>

                <blockquote className="font-display text-lg sm:text-2xl lg:text-[1.65rem] font-medium text-slate-900 dark:text-white leading-relaxed tracking-[-0.015em]">
                  &ldquo;{current.quote}&rdquo;
                </blockquote>

                <div className="pt-6 border-t border-slate-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-900 dark:bg-cyan-400 text-white dark:text-[#05080F] font-display text-sm font-semibold flex items-center justify-center shrink-0">
                      {current.initials}
                    </div>
                    <div>
                      <div className="font-display text-base font-semibold text-slate-900 dark:text-white">
                        {current.name}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                        {current.role} · {current.company}
                      </div>
                      <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        {current.location}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous client review"
                      className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-900 hover:text-white dark:hover:bg-cyan-400 dark:hover:text-slate-950 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next client review"
                      className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-900 hover:text-white dark:hover:bg-cyan-400 dark:hover:text-slate-950 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right 4 Cols: Selectable Executive Directory (Horizontal Swipe on Mobile, Vertical Stack on Desktop) */}
          <div className="lg:col-span-4 flex flex-row overflow-x-auto no-scrollbar lg:flex-col gap-2.5 -mx-1 px-1 pb-1 lg:pb-0">
            {CLIENT_REVIEWS.map((rev, idx) => {
              const active = idx === activeIdx
              return (
                <button
                  key={rev.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`shrink-0 min-w-[235px] sm:min-w-[260px] lg:min-w-0 text-left p-3.5 sm:p-4 rounded-2xl transition-all cursor-pointer flex items-center gap-3.5 ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-white/[0.08] shadow-md dark:shadow-none'
                      : 'bg-white dark:bg-[#0B0F17] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full font-display text-xs font-semibold flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-sky-500 dark:bg-cyan-400 text-white dark:text-[#05080F]'
                        : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {rev.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-semibold truncate">{rev.name}</div>
                    <div
                      className={`text-xs truncate ${
                        active ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {rev.company}
                    </div>
                    <div
                      className={`text-[10px] font-semibold uppercase tracking-wider mt-0.5 ${
                        active
                          ? 'text-sky-300 dark:text-cyan-400'
                          : 'text-sky-700 dark:text-cyan-400/80'
                      }`}
                    >
                      {rev.projectType}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Institutional Partner Sectors Strip */}
        <div className="mt-14 pt-8 border-t border-slate-900/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          {TRUSTED_SECTORS.map((sector) => (
            <span
              key={sector}
              className="text-xs font-semibold tracking-[0.14em] uppercase text-slate-500 dark:text-slate-400"
            >
              {sector}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
