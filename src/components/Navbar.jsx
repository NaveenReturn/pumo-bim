import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

const NAV_ITEMS = [
  { id: 'bim-experience', label: '3D Explorer', href: '#bim-experience' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'bim-services', label: 'BIM', href: '#bim-services' },
  { id: 'mep-services', label: 'MEP', href: '#mep-services' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'consulting', label: 'Consulting', href: '#consulting' },
  { id: 'reviews', label: 'Reviews', href: '#reviews' },
]

export function StratumLogo({ className = '' }) {
  return (
    <a href="#hero" className={`inline-flex items-center gap-3 group ${className}`}>
      <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" fill="none">
        <path
          d="M4 22L18 8L32 22"
          className="stroke-sky-600 dark:stroke-[#00E5FF]"
          strokeWidth="2"
          strokeLinecap="square"
        />
        <path
          d="M9 26L18 17L27 26"
          className="stroke-slate-900 dark:stroke-white"
          strokeWidth="1.7"
          strokeLinecap="square"
        />
        <line
          x1="4"
          y1="30"
          x2="32"
          y2="30"
          className="stroke-slate-400 dark:stroke-slate-500"
          strokeWidth="1.4"
        />
      </svg>
      <div className="flex items-baseline gap-2.5 leading-none">
        <span className="font-display text-sm sm:text-base font-semibold tracking-[0.26em] text-slate-900 dark:text-white">
          STRATUM
        </span>
        <span className="hidden sm:inline-block h-3 w-px bg-slate-900/20 dark:bg-white/20" />
        <span className="hidden sm:inline-block font-mono-tech text-[9px] tracking-[0.22em] text-slate-500 dark:text-slate-400 uppercase">
          BIM · MEP
        </span>
      </div>
    </a>
  )
}

/**
 * Unique Architectural Floating Pill-Dock Header:
 * Split frameless brand mark on left, floating glass navigation capsule centered,
 * and refined sliding theme pill + inquiry trigger on right.
 */
export function Navbar({ onNavigate, reducedMotion, onToggleMotion }) {
  const [scrolled, setScrolled] = useState(false)
  const [activeId, setActiveId] = useState('bim-experience')
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isDark, toggleTheme } = useTheme()

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40)
      const mid = window.scrollY + window.innerHeight * 0.35
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id)
        if (el && mid >= el.offsetTop && mid < el.offsetTop + el.offsetHeight) {
          setActiveId(item.id)
          break
        }
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLink = (e, href, id) => {
    e.preventDefault()
    setMobileOpen(false)
    if (id) setActiveId(id)
    onNavigate?.(href)
  }

  return (
    <header className="fixed top-0 inset-x-0 z-50 pointer-events-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-3 sm:pt-5 flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Clean Frameless Brand Monolith */}
        <div
          className={`pointer-events-auto transition-all duration-300 rounded-full ${
            scrolled
              ? 'px-4 py-2 bg-white/80 dark:bg-[#0A0E16]/80 backdrop-blur-xl shadow-sm dark:shadow-none'
              : 'py-1'
          }`}
        >
          <StratumLogo />
        </div>

        {/* Center: Signature Floating Architectural Pill Dock */}
        <nav
          aria-label="Primary"
          className={`hidden lg:flex pointer-events-auto items-center gap-1 p-1.5 rounded-full transition-all duration-300 ${
            scrolled
              ? 'bg-white/88 dark:bg-[#0B101A]/88 backdrop-blur-2xl shadow-[0_12px_40px_rgba(15,23,42,0.1)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.55)]'
              : 'bg-white/65 dark:bg-[#0B101A]/65 backdrop-blur-xl shadow-[0_8px_28px_rgba(15,23,42,0.06)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.35)]'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLink(e, item.href, item.id)}
                className={`relative px-3.5 py-1.5 rounded-full text-[11px] font-medium tracking-[0.11em] uppercase whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-white dark:text-[#05080F]'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-slate-900 dark:bg-cyan-400 -z-10"
                  />
                )}
                {item.label}
              </a>
            )
          })}
        </nav>

        {/* Right: Minimal Theme Switcher Capsule & Direct Action */}
        <div className="hidden lg:flex pointer-events-auto items-center gap-2.5">
          {/* Iconic Sliding Dark/White Switch */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to White Mode' : 'Switch to Dark Mode'}
            className="flex items-center gap-1 p-1 rounded-full bg-white/80 dark:bg-[#0B101A]/80 backdrop-blur-xl shadow-sm dark:shadow-none cursor-pointer"
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                !isDark
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
            </span>
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                isDark
                  ? 'bg-cyan-400 text-[#05080F]'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMotion}
            title="Toggle reduced motion"
            className="px-3 py-2 rounded-full bg-white/80 dark:bg-[#0B101A]/80 backdrop-blur-xl text-[10px] font-mono-tech uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-cyan-300 transition-colors cursor-pointer"
          >
            {reducedMotion ? 'Low Motion' : '3D'}
          </button>

          <a
            href="#contact"
            onClick={(e) => handleLink(e, '#contact', 'contact')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-display text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-sky-700 dark:hover:bg-cyan-300 transition-colors whitespace-nowrap"
          >
            Inquire
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Mobile Right Controls */}
        <div className="lg:hidden pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-9 h-9 rounded-full bg-white/85 dark:bg-[#0B101A]/85 backdrop-blur-xl flex items-center justify-center text-slate-800 dark:text-slate-100 shadow-sm"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-sky-700" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="w-9 h-9 rounded-full bg-white/85 dark:bg-[#0B101A]/85 backdrop-blur-xl flex items-center justify-center text-slate-900 dark:text-white shadow-sm"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Floating Drawer */}
      {mobileOpen && (
        <div className="lg:hidden pointer-events-auto mx-4 sm:mx-5 mt-2.5 rounded-2xl bg-white/95 dark:bg-[#0A0E16]/95 backdrop-blur-2xl shadow-2xl p-5 space-y-3.5 max-h-[calc(100dvh-5.5rem)] overflow-y-auto">
          <div className="flex flex-col space-y-1">
            {[...NAV_ITEMS, { id: 'datacenter', label: '360° Data Center', href: '#datacenter' }].map(
              (item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleLink(e, item.href, item.id)}
                  className={`text-sm font-medium tracking-[0.12em] uppercase py-2 px-2 rounded-lg transition-colors ${
                    activeId === item.id
                      ? 'text-sky-700 dark:text-cyan-300 bg-sky-500/8 dark:bg-cyan-400/10'
                      : 'text-slate-800 dark:text-slate-200 hover:text-sky-600 dark:hover:text-cyan-300'
                  }`}
                >
                  {item.label}
                </a>
              )
            )}
          </div>
          <div className="pt-3 border-t border-slate-900/10 dark:border-white/10 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onToggleMotion}
              className="text-xs font-mono-tech uppercase tracking-wider text-slate-600 dark:text-slate-400 py-1"
            >
              {reducedMotion ? 'Motion: Low' : '3D Motion: On'}
            </button>
            <a
              href="#contact"
              onClick={(e) => handleLink(e, '#contact', 'contact')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-900 dark:bg-cyan-400 text-white dark:text-slate-950 text-xs font-semibold uppercase tracking-wider"
            >
              Inquire
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
