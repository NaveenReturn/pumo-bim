import React, { useState } from 'react'
import { Pause, Play, RotateCw, Server } from 'lucide-react'
import { DataCenterCanvas, DC_LAYERS } from './three/DataCenterCanvas'

const DC_TELEMETRY = [
  { label: 'Critical IT Load', value: '48 MW · N+2' },
  { label: 'Design PUE', value: '1.09 Annual' },
  { label: 'Server Capacity', value: '60 High-Density Racks' },
  { label: 'Cooling Architecture', value: 'Evaporative + Direct-to-Chip' },
  { label: 'Coordination Audit', value: '0 Hard Clashes · LOD 400' },
]

const PIPE_LEGEND = [
  { label: 'Chilled Supply', color: '#2563EB' },
  { label: 'Warm Return', color: '#F97316' },
  { label: 'Process Water', color: '#22C55E' },
  { label: 'A+B 415V Busways', color: '#FBBF24' },
  { label: 'Hot-Aisle HVAC', color: '#00D4FF' },
  { label: 'FM-200 / Fire', color: '#DC2626' },
]

export function DataCenterSection({ reducedMotion }) {
  const [activeLayer, setActiveLayer] = useState('xray')
  const [autoRotate, setAutoRotate] = useState(true)

  const currentLayer = DC_LAYERS.find((l) => l.id === activeLayer) || DC_LAYERS[0]

  return (
    <section
      id="datacenter"
      className="relative py-16 sm:py-24 lg:py-28 bg-[#F4F6FA] dark:bg-[#05070B] border-t border-slate-900/8 dark:border-white/8 overflow-hidden transition-colors duration-300"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        {/* Formal Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-7 sm:mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-sky-700 dark:text-cyan-400 uppercase mb-3">
              <span className="w-6 h-px bg-sky-600 dark:bg-cyan-400" />
              Mission-Critical 360° BIM &amp; MEP Showcase
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-slate-900 dark:text-white leading-[1.08]">
              Hyperscale Google Data Center Infrastructure
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <RotateCw className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
              Drag Building to Rotate 360°
            </span>
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white dark:bg-white/[0.06] text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-900 hover:text-white dark:hover:bg-cyan-400 dark:hover:text-[#05080F] transition-colors cursor-pointer"
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {autoRotate ? 'Pause Rotation' : 'Auto Rotate'}
            </button>
          </div>
        </div>

        {/* Clean Discipline Layer Controls & Color-Coded MEP Legend ABOVE the 360° Viewport */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5 sm:gap-4 mb-4 sm:mb-5">
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 -mx-1 px-1 pb-1 sm:pb-0">
            {DC_LAYERS.map((layer) => {
              const isActive = layer.id === activeLayer
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveLayer(layer.id)}
                  className={`shrink-0 px-3 sm:px-3.5 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-cyan-400 dark:text-[#05080F] font-semibold'
                      : 'bg-white dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {layer.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-3.5 sm:gap-x-4 gap-y-1.5 sm:gap-y-2">
            {PIPE_LEGEND.map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Full-Width Unobstructed 360° 3D Google Data Center Viewport */}
        <div className="relative w-full h-[340px] sm:h-[520px] lg:h-[620px] rounded-2xl overflow-hidden bg-[#EEF2F7] dark:bg-[#05070B] shadow-[0_18px_48px_rgba(15,23,42,0.08)] dark:shadow-none">
          <DataCenterCanvas
            activeLayer={activeLayer}
            autoRotate={autoRotate}
            forceReducedMotion={reducedMotion}
          />
        </div>

        {/* Clean Executive Engineering Brief & Tier-IV Telemetry Strip BELOW the 3D Stage */}
        <div className="mt-6 sm:mt-8 rounded-2xl bg-white dark:bg-[#0B0F17] p-5 sm:p-8 shadow-[0_8px_28px_rgba(15,23,42,0.04)] dark:shadow-none">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-slate-900/10 dark:border-white/10">
            <div className="flex items-start gap-3 sm:gap-3.5 max-w-3xl">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-sky-500/10 dark:bg-cyan-400/12 flex items-center justify-center shrink-0 mt-0.5">
                <Server className="w-4 h-4 sm:w-5 sm:h-5 text-sky-600 dark:text-cyan-400" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-400">
                  Active Inspection Layer · {currentLayer.label}
                </div>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {currentLayer.summary}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-5 sm:pt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {DC_TELEMETRY.map((item, idx) => (
              <div
                key={item.label}
                className={idx === DC_TELEMETRY.length - 1 ? 'col-span-2 sm:col-span-1' : ''}
              >
                <div className="text-[10px] sm:text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {item.label}
                </div>
                <div className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white mt-1">
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
