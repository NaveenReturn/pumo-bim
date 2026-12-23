import React from 'react'
import { motion } from 'framer-motion'
import { HeroCanvas } from './three/HeroCanvas'

export function HeroSection({ reducedMotion }) {
  return (
    <section
      id="hero"
      className="relative min-h-screen w-full overflow-hidden bg-[#EEF2F7] dark:bg-[#05070B] flex items-center transition-colors duration-300"
    >
      {/* Full-Bleed Borderless 3D International Airport Terminal Canvas */}
      <div className="absolute inset-0 z-0">
        <HeroCanvas forceReducedMotion={reducedMotion} />
      </div>

      {/* Subtle architectural readability fade on the left only */}
      <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-r from-[#EEF2F7]/92 via-[#EEF2F7]/50 to-transparent dark:from-[#05070B]/90 dark:via-[#05070B]/48 dark:to-transparent lg:w-[48%]" />
      <div className="absolute inset-x-0 bottom-0 h-28 z-[1] pointer-events-none bg-gradient-to-t from-[#F8FAFC] dark:from-[#05070B] to-transparent" />

      {/* Clean Architectural Editorial Foreground (pointer-events-none on wrapper so right 3D building accepts 360° mouse drag) */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pt-28 pb-16 pointer-events-none">
        <div className="max-w-xl pointer-events-auto">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3 mb-7"
          >
            <span className="w-8 h-px bg-sky-600 dark:bg-cyan-400" />
            <span className="font-mono-tech text-[11px] tracking-[0.22em] uppercase text-sky-700 dark:text-cyan-300">
              Explore the Building · Discover the Engineering Inside
            </span>
          </motion.div>

          <motion.h1
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08 }}
            className="font-display text-4xl sm:text-5xl lg:text-[3.9rem] font-semibold tracking-[-0.032em] leading-[1.03] text-slate-900 dark:text-white"
          >
            ENGINEERING THE FUTURE,
            <span className="block mt-1.5 text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-sky-700 to-sky-500 dark:from-white dark:via-cyan-100 dark:to-cyan-400">
              ONE BUILDING AT A TIME.
            </span>
          </motion.h1>

          <motion.p
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.16 }}
            className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg font-light"
          >
            Intelligent BIM &amp; MEP Engineering Solutions. From architectural concepts to fully
            coordinated building systems.
          </motion.p>

          {/* Clean Frameless Architectural Metrics Strip */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.28 }}
            className="mt-14 pt-6 border-t border-slate-900/10 dark:border-white/10 grid grid-cols-3 gap-6 max-w-md"
          >
            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.2em] text-slate-500 dark:text-slate-400 uppercase">
                Standard
              </div>
              <div className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white mt-1">
                ISO 19650
              </div>
            </div>
            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.2em] text-slate-500 dark:text-slate-400 uppercase">
                Precision
              </div>
              <div className="font-display text-sm sm:text-base font-semibold text-sky-700 dark:text-cyan-300 mt-1">
                LOD 400–500
              </div>
            </div>
            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.2em] text-slate-500 dark:text-slate-400 uppercase">
                Live Model
              </div>
              <div className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white mt-1">
                Commercial BIM
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
