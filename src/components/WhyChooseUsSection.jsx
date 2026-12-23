import React, { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { Award, CheckCircle, Clock, Crosshair, Layers } from 'lucide-react'
import { WHY_CHOOSE_METRICS } from '../data/siteData'

const METRIC_ICONS = [Award, Layers, Crosshair, CheckCircle, Clock]

function AnimatedCounter({ value, decimals = 0, prefix = '', suffix = '', start, reducedMotion }) {
  const [animated, setAnimated] = useState(0)

  useEffect(() => {
    if (!start || reducedMotion) return
    let rafId
    const duration = 1550
    const t0 = performance.now()
    const tick = (now) => {
      const elapsed = Math.min(1, (now - t0) / duration)
      const eased = 1 - Math.pow(1 - elapsed, 3)
      setAnimated(value * eased)
      if (elapsed < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [start, value, reducedMotion])

  const display = reducedMotion ? value : animated

  return (
    <span>
      {prefix}
      {display.toFixed(decimals)}
      {suffix}
    </span>
  )
}

export function WhyChooseUsSection({ reducedMotion }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.2 })

  return (
    <section
      id="why-us"
      ref={ref}
      className="relative py-16 sm:py-24 lg:py-32 bg-[#F4F6FA] dark:bg-[#05070B] overflow-hidden transition-colors duration-300"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center mb-10 sm:mb-16">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-sky-700 dark:text-cyan-400 uppercase mb-3">
              <span className="w-6 h-px bg-sky-600 dark:bg-cyan-400" />
              Engineering Performance
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.028em] text-slate-900 dark:text-white leading-[1.06]">
              Measured in Millimeters.
              <span className="block text-slate-400 dark:text-slate-500">
                Proven on Complex Builds.
              </span>
            </h2>
            <p className="mt-5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-light max-w-xl">
              Developers, airport authorities, EPC contractors, and international architects
              partner with STRATUM when zero spatial ambiguity is non-negotiable.
            </p>
          </div>

          <div className="lg:col-span-6">
            {/* Unique non-repeated engineering visual */}
            <div className="relative rounded-2xl overflow-hidden aspect-[16/9] bg-[#060910] shadow-lg dark:shadow-none">
              <img
                src="/images/bim-4d-5d-sequencing.jpg"
                onError={(e) => {
                  e.currentTarget.src = '/images/mep-hvac-plumbing.jpg'
                }}
                alt="Multi-Discipline BIM & MEP Engineering Precision"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-[#05070B]/80 via-transparent to-cyan-500/10" />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
                <span className="bg-black/70 backdrop-blur-md px-3.5 py-1.5 rounded-full font-mono-tech text-[10px] tracking-[0.2em] uppercase text-cyan-300">
                  ISO 19650 · ASHRAE · NFPA · IEC VERIFIED
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Borderless Swiss Architectural Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
          {WHY_CHOOSE_METRICS.map((metric, idx) => {
            const Icon = METRIC_ICONS[idx % METRIC_ICONS.length]
            return (
              <div
                key={metric.id}
                className="rounded-2xl bg-white dark:bg-[#0B0F17] p-5 sm:p-6 shadow-[0_8px_24px_rgba(15,23,42,0.04)] dark:shadow-none flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-9 h-9 rounded-full bg-sky-500/10 dark:bg-cyan-400/10 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-sky-600 dark:text-cyan-400" />
                    </div>
                  </div>

                  <div className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-white tracking-tight">
                    <AnimatedCounter
                      value={metric.value}
                      decimals={metric.decimals || 0}
                      prefix={metric.prefix || ''}
                      suffix={metric.suffix || ''}
                      start={inView}
                      reducedMotion={reducedMotion}
                    />
                  </div>

                  <h3 className="font-display text-base font-semibold text-sky-700 dark:text-cyan-300 mt-2">
                    {metric.label}
                  </h3>
                  <div className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
                    {metric.sublabel}
                  </div>
                </div>

                <p className="mt-4 pt-3 border-t border-slate-900/8 dark:border-white/8 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {metric.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
