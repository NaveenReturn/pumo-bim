import React from 'react'
import { ArrowUp, Mail, MapPin, Phone } from 'lucide-react'
import { StratumLogo } from './Navbar'

const CURRENT_YEAR = new Date().getFullYear()

const SOCIALS = [
  {
    label: 'LinkedIn',
    href: '#contact',
    svg: (
      <path
        fill="currentColor"
        d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A1.96 1.96 0 1 0 5.25 7.42A1.96 1.96 0 1 0 5.25 3.5ZM20.44 13.02C20.44 9.75 18.69 8.23 16.36 8.23C14.48 8.23 13.64 9.26 13.17 9.99V8.5H9.8C9.84 9.48 9.8 19.5 9.8 19.5H13.17V13.36C13.17 13.03 13.19 12.7 13.29 12.46C13.56 11.8 14.17 11.12 15.19 11.12C16.53 11.12 17.07 12.14 17.07 13.64V19.5H20.44V13.02Z"
      />
    ),
  },
  {
    label: 'YouTube',
    href: '#bim-experience',
    svg: (
      <path
        fill="currentColor"
        d="M21.58 7.19A2.75 2.75 0 0 0 19.65 5.25C17.94 4.79 12 4.79 12 4.79C12 4.79 6.06 4.79 4.35 5.25A2.75 2.75 0 0 0 2.42 7.19C2 8.91 2 12.5 2 12.5C2 12.5 2 16.09 2.42 17.81A2.75 2.75 0 0 0 4.35 19.75C6.06 20.21 12 20.21 12 20.21C12 20.21 17.94 20.21 19.65 19.75A2.75 2.75 0 0 0 21.58 17.81C22 16.09 22 12.5 22 12.5C22 12.5 22 8.91 21.58 7.19ZM9.95 15.79V9.21L15.65 12.5L9.95 15.79Z"
      />
    ),
  },
  {
    label: 'X / Twitter',
    href: '#projects',
    svg: (
      <path
        fill="currentColor"
        d="M18.24 2.25H21.55L14.32 10.51L22.83 21.75H16.17L10.95 14.93L4.99 21.75H1.68L9.41 12.91L1.25 2.25H8.08L12.79 8.48L18.24 2.25ZM17.08 19.77H18.91L7.08 4.13H5.12L17.08 19.77Z"
      />
    ),
  },
  {
    label: 'GitHub BIM',
    href: '#bim-services',
    svg: (
      <path
        fill="currentColor"
        d="M12 2C6.48 2 2 6.58 2 12.23C2 16.75 4.87 20.58 8.84 21.93C9.34 22.02 9.52 21.71 9.52 21.44C9.52 21.2 9.51 20.38 9.51 19.51C7 19.98 6.35 18.88 6.15 18.31C6.04 18.02 5.55 17.13 5.12 16.89C4.77 16.7 4.27 16.23 5.11 16.22C5.9 16.21 6.46 16.96 6.65 17.27C7.55 18.82 8.99 18.39 9.56 18.12C9.65 17.46 9.91 17.01 10.2 16.75C7.98 16.49 5.66 15.61 5.66 11.7C5.66 10.59 6.05 9.67 6.69 8.96C6.59 8.7 6.24 7.64 6.79 6.22C6.79 6.22 7.63 5.95 9.54 7.27C10.34 7.04 11.19 6.93 12.04 6.93C12.89 6.93 13.74 7.04 14.54 7.27C16.45 5.94 17.29 6.22 17.29 6.22C17.84 7.64 17.49 8.7 17.39 8.96C18.03 9.67 18.42 10.58 18.42 11.7C18.42 15.62 16.09 16.49 13.87 16.75C14.23 17.07 14.54 17.68 14.54 18.63C14.54 19.99 14.53 21.08 14.53 21.44C14.53 21.71 14.71 22.03 15.22 21.93C19.18 20.58 22.04 16.74 22.04 12.23C22.04 6.58 17.56 2 12 2Z"
      />
    ),
  },
]

const BIM_LINKS = [
  'Architectural BIM Modeling',
  'Structural BIM Modeling',
  'MEP BIM Modeling',
  'BIM Coordination & Clash',
  'Scan to BIM',
  '4D & 5D BIM',
]

const MEP_LINKS = [
  'HVAC Design & Modeling',
  'Electrical Design & Modeling',
  'Plumbing Design & Modeling',
  'Fire Fighting Systems',
  'Shop & As-Built Drawings',
]

export function Footer({ onNavigate }) {
  const handleNav = (e, href) => {
    e.preventDefault()
    onNavigate?.(href)
  }

  return (
    <footer className="relative bg-white dark:bg-[#04060A] border-t border-slate-900/8 dark:border-white/8 overflow-hidden transition-colors duration-300">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-14 sm:pt-20 pb-10 sm:pb-12">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 pb-10 sm:pb-14 border-b border-slate-900/10 dark:border-white/10">
          <div className="col-span-2 lg:col-span-4 space-y-5">
            <StratumLogo />
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm font-light">
              International BIM &amp; MEP engineering consultancy delivering clash-free LOD 400–500
              digital twins across aviation terminals, skyscrapers, hospitals, and mission-critical
              facilities.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  onClick={(e) => handleNav(e, social.href)}
                  aria-label={social.label}
                  className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-900 hover:text-white dark:hover:bg-cyan-400 dark:hover:text-slate-950 text-slate-600 dark:text-slate-400 flex items-center justify-center transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4">
                    {social.svg}
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div className="col-span-1 lg:col-span-2">
            <h4 className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-sky-700 dark:text-cyan-400 mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              {[
                { label: 'Home', href: '#hero' },
                { label: 'Building Transformation', href: '#about' },
                { label: 'BIM Services', href: '#bim-services' },
                { label: 'MEP Services', href: '#mep-services' },
                { label: 'Project Showcase', href: '#projects' },
                { label: 'BIM & MEP Consulting', href: '#consulting' },
                { label: 'Client Reviews', href: '#reviews' },
                { label: '360° Data Center', href: '#datacenter' },
                { label: '3D BIM Explorer', href: '#bim-experience' },
                { label: 'Contact', href: '#contact' },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNav(e, link.href)}
                    className="hover:text-slate-950 dark:hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-1 lg:col-span-2">
            <h4 className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-sky-700 dark:text-cyan-400 mb-4">
              BIM Services
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              {BIM_LINKS.map((item) => (
                <li key={item}>
                  <a
                    href="#bim-services"
                    onClick={(e) => handleNav(e, '#bim-services')}
                    className="hover:text-slate-950 dark:hover:text-white transition-colors"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-1 lg:col-span-2">
            <h4 className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-sky-700 dark:text-cyan-400 mb-4">
              MEP Services
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              {MEP_LINKS.map((item) => (
                <li key={item}>
                  <a
                    href="#mep-services"
                    onClick={(e) => handleNav(e, '#mep-services')}
                    className="hover:text-slate-950 dark:hover:text-white transition-colors"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1 lg:col-span-2">
            <h4 className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-sky-700 dark:text-cyan-400 mb-4">
              Contact
            </h4>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-sky-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                <span>projects@stratum-bim.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-sky-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                <span>+44 20 7946 0821</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sky-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                <span>22 Bishopsgate, London EC2N 4BQ, UK</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="font-mono-tech text-[11px] tracking-wider text-slate-500">
            © {CURRENT_YEAR} STRATUM BIM &amp; MEP ENGINEERING LTD. ALL RIGHTS RESERVED · ISO 19650
            CERTIFIED
          </div>
          <button
            type="button"
            onClick={() => onNavigate?.('#hero')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 dark:bg-white/[0.06] text-xs font-mono-tech uppercase tracking-widest text-slate-700 dark:text-slate-300 hover:bg-slate-900 hover:text-white dark:hover:bg-cyan-400 dark:hover:text-slate-950 transition-colors cursor-pointer"
          >
            Back to Top
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  )
}
