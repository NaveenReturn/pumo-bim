import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  Building,
  Building2,
  Factory,
  Home,
  Hospital,
  Image as ImageIcon,
  Layers,
  MapPin,
  Maximize2,
  Plane,
  RotateCw,
  ShoppingBag,
  X,
} from 'lucide-react'
import { PROJECTS } from '../data/siteData'
import { OrbitBIMViewer } from './three/OrbitBIMViewer'

const CATEGORIES = [
  'All Projects',
  'Airport Terminals',
  'Commercial Buildings',
  'Residential Towers',
  'Hospitals',
  'Industrial Facilities',
  'Office Buildings',
  'Shopping Malls',
]

const SHOWCASE_MODELS = [
  {
    id: 'airport',
    label: 'Airport',
    icon: Plane,
    title: 'Skybridge International Terminal T4',
    subtitle: 'Gull-Wing Steel BIM · ATC Tower · High-Bay HVAC · Siphonic Drainage · NFPA Fire Grid',
    fallback: '/images/project-airport.jpg',
  },
  {
    id: 'tower',
    label: 'Commercial',
    icon: Building2,
    title: 'Meridian Financial Tower',
    subtitle: 'High-Rise Structural Steel BIM · Central Chilled Water · Busways · Sprinkler Grid',
    fallback: '/images/project-commercial.jpg',
  },
  {
    id: 'residential',
    label: 'Residential',
    icon: Home,
    title: 'Solaris Sky Residences',
    subtitle: 'Cantilevered Balcony Tower · Rooftop Sky-Pool · Zoned HVAC · Stacked Plumbing Pods',
    fallback: '/images/project-residential.jpg',
  },
  {
    id: 'hospital',
    label: 'Hospital',
    icon: Hospital,
    title: 'Aegis Clinical & Surgical Center',
    subtitle: 'Healthcare Interstitial BIM · Helipad · ISO-5 HEPA HVAC · Isolated Power · Medical Risers',
    fallback: '/images/project-hospital.jpg',
  },
  {
    id: 'industrial',
    label: 'Industrial',
    icon: Factory,
    title: 'Hyperion Semiconductor Fab',
    subtitle: 'Sawtooth Steel Trusses · Cleanroom Exhaust Stacks · Ultra-Pure Water & Sub-Fab Busways',
    fallback: '/images/project-industrial.jpg',
  },
  {
    id: 'office',
    label: 'Office HQ',
    icon: Building,
    title: 'Kinetix Global Headquarters',
    subtitle: 'Exposed Steel Diagrid Exoskeleton · Chilled Beams · UFAD Electrical & Core Risers',
    fallback: '/images/project-office.jpg',
  },
  {
    id: 'mall',
    label: 'Shopping Mall',
    icon: ShoppingBag,
    title: 'Veridian Grand Galleria',
    subtitle: 'Domed Glass Skylight Atrium · Crisscross Escalators · Displacement HVAC & Deluge Fire Ring',
    fallback: '/images/project-mall.jpg',
  },
]

function getModelTypeForProject(project) {
  if (!project) return 'tower'
  switch (project.type) {
    case 'Airport Terminals':
      return 'airport'
    case 'Commercial Buildings':
      return 'tower'
    case 'Residential Towers':
      return 'residential'
    case 'Hospitals':
      return 'hospital'
    case 'Industrial Facilities':
      return 'industrial'
    case 'Office Buildings':
      return 'office'
    case 'Shopping Malls':
      return 'mall'
    default:
      return 'tower'
  }
}

export function ProjectShowcaseSection({ reducedMotion }) {
  const [category, setCategory] = useState('All Projects')
  const [activeModel, setActiveModel] = useState('airport')
  const [selectedProject, setSelectedProject] = useState(null)
  const [modalTab, setModalTab] = useState('3d')

  const visibleProjects =
    category === 'All Projects' ? PROJECTS : PROJECTS.filter((p) => p.type === category)

  const currentShowcase = SHOWCASE_MODELS.find((m) => m.id === activeModel) || SHOWCASE_MODELS[0]

  const openProjectModal = (project) => {
    setSelectedProject(project)
    setModalTab('3d')
  }

  return (
    <section
      id="projects"
      className="relative py-16 sm:py-24 lg:py-32 bg-white dark:bg-[#070A10] overflow-hidden transition-colors duration-300"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        {/* Clean Formal Header (No Section Count) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-8 sm:mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-sky-700 dark:text-cyan-400 uppercase mb-3">
              <span className="w-6 h-px bg-sky-600 dark:bg-cyan-400" />
              Global Project Portfolio
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-slate-900 dark:text-white leading-[1.08]">
              Engineered Across Every Building Typology
            </h2>
          </div>

          <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-2 -mx-1 px-1 pb-1 sm:pb-0">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all cursor-pointer ${
                  category === cat
                    ? 'bg-slate-900 text-white dark:bg-cyan-400 dark:text-[#05080F]'
                    : 'bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* INTERACTIVE 360° ROTATABLE 3D BIM & MEP PORTFOLIO STAGE */}
        <div className="mb-10 sm:mb-14 rounded-2xl bg-slate-50 dark:bg-[#0B0F17] p-4 sm:p-7 shadow-[0_12px_36px_rgba(15,23,42,0.06)] dark:shadow-none">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-4 mb-4 sm:mb-5">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-sky-700 dark:text-cyan-400">
                <RotateCw className="w-3.5 h-3.5" />
                Interactive 360° BIM &amp; MEP Inspector
              </div>
              <h3 className="font-display text-lg sm:text-2xl font-semibold text-slate-900 dark:text-white mt-1">
                {currentShowcase.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                {currentShowcase.subtitle}
              </p>
            </div>

            {/* 360° Model Selector */}
            <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 bg-white dark:bg-white/[0.04] p-1 rounded-full">
              {SHOWCASE_MODELS.map((m) => {
                const Icon = m.icon
                const active = activeModel === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveModel(m.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-cyan-400 dark:text-[#05080F]'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {m.label}
                  </button>
                )
              })}
            </div>
          </div>

          <OrbitBIMViewer
            buildingType={activeModel}
            initialLayer="showcase"
            fallbackImage={currentShowcase.fallback}
            forceReducedMotion={reducedMotion}
            className="h-[320px] sm:h-[460px] lg:h-[520px]"
          />
        </div>

        {/* Portfolio Grid (Click any project to inspect its 360° 3D BIM & MEP model + Dossier) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {visibleProjects.map((project, idx) => {
            const isHeroFeature = category === 'All Projects' && idx === 0
            return (
              <motion.article
                key={project.id}
                layout={!reducedMotion}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.45 }}
                onClick={() => openProjectModal(project)}
                className={`group relative rounded-2xl overflow-hidden bg-slate-50 dark:bg-[#0B0F17] transition-all cursor-pointer shadow-[0_8px_28px_rgba(15,23,42,0.05)] dark:shadow-none hover:shadow-xl ${
                  isHeroFeature ? 'md:col-span-2 grid grid-cols-1 lg:grid-cols-12' : ''
                }`}
              >
                <div
                  className={`relative w-full overflow-hidden bg-[#060910] ${
                    isHeroFeature
                      ? 'lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[380px]'
                      : 'aspect-[16/10]'
                  }`}
                >
                  <img
                    src={project.image}
                    alt={project.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070B12]/90 via-[#070B12]/25 to-transparent" />

                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                    <span className="bg-black/65 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-medium tracking-wide text-cyan-300">
                      {project.type}
                    </span>
                    <span className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[11px] font-medium text-white flex items-center gap-1.5">
                      <RotateCw className="w-3 h-3 text-cyan-400" />
                      360° BIM View
                    </span>
                  </div>

                  {!isHeroFeature && (
                    <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-300 mb-1">
                          <MapPin className="w-3 h-3 text-cyan-400" />
                          {project.location} · {project.year} · {project.area}
                        </div>
                        <h3 className="font-display text-2xl font-semibold text-white group-hover:text-cyan-200 transition-colors">
                          {project.name}
                        </h3>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md group-hover:bg-cyan-400 group-hover:text-[#05080F] text-white flex items-center justify-center shrink-0 transition-all">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>
                  )}
                </div>

                <div
                  className={`p-6 sm:p-7 flex flex-col justify-between space-y-5 ${
                    isHeroFeature ? 'lg:col-span-5 lg:p-9' : ''
                  }`}
                >
                  <div>
                    {isHeroFeature && (
                      <div className="mb-4">
                        <div className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-sky-700 dark:text-cyan-400 mb-1.5">
                          <MapPin className="w-3.5 h-3.5" />
                          {project.location} · {project.year} · {project.area}
                        </div>
                        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-cyan-300 transition-colors">
                          {project.name}
                        </h3>
                      </div>
                    )}
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-900/8 dark:border-white/8">
                    <div>
                      <div className="text-[11px] font-semibold tracking-wider uppercase text-sky-700 dark:text-cyan-400 mb-1">
                        BIM Scope
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {project.bimScope}
                      </p>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold tracking-wider uppercase text-amber-700 dark:text-amber-300 mb-1">
                        MEP Scope
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {project.mepScope}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      </div>

      {/* Project Engineering Dossier Modal with Live 360° 3D BIM & MEP Rotation */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="rounded-2xl bg-white dark:bg-[#0B101A] max-w-4xl w-full overflow-hidden shadow-2xl max-h-[92vh] overflow-y-auto"
            >
              {/* Modal Top Bar: Switch between 360° 3D BIM & MEP and Photography */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-slate-900/10 dark:border-white/10">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-400 block truncate">
                      {selectedProject.type} · {selectedProject.location}
                    </span>
                    <h3 className="font-display text-lg sm:text-2xl font-semibold text-slate-900 dark:text-white leading-snug">
                      {selectedProject.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="sm:hidden w-9 h-9 rounded-full bg-slate-100 dark:bg-white/[0.08] flex items-center justify-center text-slate-800 dark:text-white shrink-0 cursor-pointer"
                    aria-label="Close project details"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2">
                  <div className="flex items-center bg-slate-100 dark:bg-white/[0.06] p-1 rounded-full">
                    <button
                      type="button"
                      onClick={() => setModalTab('3d')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                        modalTab === '3d'
                          ? 'bg-slate-900 text-white dark:bg-cyan-400 dark:text-[#05080F]'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      360° BIM &amp; MEP
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalTab('photo')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                        modalTab === 'photo'
                          ? 'bg-slate-900 text-white dark:bg-cyan-400 dark:text-[#05080F]'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      Photography
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="hidden sm:flex w-9 h-9 rounded-full bg-slate-100 dark:bg-white/[0.08] items-center justify-center text-slate-800 dark:text-white hover:bg-slate-900 hover:text-white dark:hover:bg-cyan-400 dark:hover:text-slate-950 cursor-pointer transition-colors"
                    aria-label="Close project details"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Visual Stage: Live 360° 3D Orbit Viewer OR High-Res Architectural Photo */}
              <div className="p-4 sm:p-6 pb-0">
                {modalTab === '3d' ? (
                  <OrbitBIMViewer
                    buildingType={getModelTypeForProject(selectedProject)}
                    initialLayer="showcase"
                    fallbackImage={selectedProject.image}
                    forceReducedMotion={reducedMotion}
                    eager
                    className="h-[260px] sm:h-[400px] lg:h-[440px]"
                  />
                ) : (
                  <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-[#060910]">
                    <img
                      src={selectedProject.image}
                      alt={selectedProject.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4 pb-4 sm:pb-5 border-b border-slate-900/10 dark:border-white/10">
                  <div>
                    <div className="text-[10px] sm:text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Clashes Resolved
                    </div>
                    <div className="font-display text-base sm:text-xl font-semibold text-sky-700 dark:text-cyan-300 mt-0.5">
                      {selectedProject.stats.clashesResolved}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] sm:text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Maturity
                    </div>
                    <div className="font-display text-base sm:text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
                      {selectedProject.stats.lod}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] sm:text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Scale
                    </div>
                    <div className="font-display text-base sm:text-xl font-semibold text-slate-900 dark:text-white mt-0.5 flex items-center gap-1 sm:gap-1.5">
                      <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-600 dark:text-cyan-400 shrink-0" />
                      <span className="truncate">{selectedProject.area}</span>
                    </div>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedProject.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 rounded-xl bg-slate-50 dark:bg-white/[0.04]">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-cyan-300 mb-2">
                      <Layers className="w-3.5 h-3.5" /> BIM Engineering Scope
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {selectedProject.bimScope}
                    </p>
                  </div>
                  <div className="p-5 rounded-xl bg-slate-50 dark:bg-white/[0.04]">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-2">
                      <Building2 className="w-3.5 h-3.5" /> MEP Systems Scope
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {selectedProject.mepScope}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
