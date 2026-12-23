import React, { useState } from 'react'
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react'
import { ContactCanvas } from './three/ContactCanvas'

const PROJECT_TYPES = [
  'Airport Terminal / Aviation Hub',
  'Commercial Building',
  'Residential Tower',
  'Hospital / Healthcare',
  'Industrial Facility',
  'Office Headquarters',
  'Shopping Mall / Retail',
]

export function ContactSection({ reducedMotion }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    projectType: PROJECT_TYPES[0],
    message: '',
  })
  const [submitted, setSubmitted] = useState(null)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const refId = `STR-${Math.floor(100000 + Math.random() * 900000)}`
    setSubmitted({ refId, name: form.name, projectType: form.projectType })
  }

  return (
    <section
      id="contact"
      className="relative py-16 sm:py-24 lg:py-32 bg-[#EEF2F7] dark:bg-[#05070B] overflow-hidden transition-colors duration-300"
    >
      <div className="absolute inset-0 z-0 opacity-70 dark:opacity-60">
        <ContactCanvas forceReducedMotion={reducedMotion} />
      </div>
      <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#EEF2F7]/96 via-[#EEF2F7]/88 to-[#EEF2F7]/68 dark:from-[#05070B] dark:via-[#05070B]/88 dark:to-[#05070B]/65 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-sky-700 dark:text-cyan-400 uppercase mb-4">
              <span className="w-6 h-px bg-sky-600 dark:bg-cyan-400" />
              Project Initiation
            </div>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-semibold tracking-[-0.03em] leading-[1.05] text-slate-900 dark:text-white">
              LET&apos;S BUILD SOMETHING
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-sky-700 to-cyan-600 dark:from-cyan-300 dark:to-sky-500">
                EXTRAORDINARY.
              </span>
            </h2>

            <p className="mt-5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-light">
              Share your architectural drawings, RFP scope, or BIM Execution Plan (BEP). Our lead
              BIM and MEP directors respond within 24 business hours with a tailored modeling
              roadmap and coordination schedule.
            </p>

            <div className="mt-9 space-y-5 pt-6 border-t border-slate-900/10 dark:border-white/10">
              <div className="flex items-start gap-3.5">
                <Mail className="w-4 h-4 text-sky-600 dark:text-cyan-400 mt-1 shrink-0" />
                <div>
                  <div className="font-mono-tech text-[10px] tracking-widest uppercase text-slate-500 dark:text-slate-400">
                    Engineering Desk
                  </div>
                  <div className="text-sm text-slate-900 dark:text-white font-medium mt-0.5">
                    projects@stratum-bim.com
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="w-4 h-4 text-sky-600 dark:text-cyan-400 mt-1 shrink-0" />
                <div>
                  <div className="font-mono-tech text-[10px] tracking-widest uppercase text-slate-500 dark:text-slate-400">
                    Direct Coordination Line
                  </div>
                  <div className="text-sm text-slate-900 dark:text-white font-medium mt-0.5">
                    +44 20 7946 0821
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-sky-600 dark:text-cyan-400 mt-1 shrink-0" />
                <div>
                  <div className="font-mono-tech text-[10px] tracking-widest uppercase text-slate-500 dark:text-slate-400">
                    Global Studios
                  </div>
                  <div className="text-sm text-slate-900 dark:text-white font-medium mt-0.5">
                    London · Frankfurt · Dubai · Singapore
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="glass-panel-strong rounded-2xl p-5 sm:p-9">
              {submitted ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-sky-500/15 dark:bg-cyan-400/15 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7 text-sky-600 dark:text-cyan-300" />
                  </div>
                  <div className="font-mono-tech text-xs tracking-[0.2em] uppercase text-sky-700 dark:text-cyan-300">
                    INQUIRY REGISTERED · {submitted.refId}
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                    Thank you, {submitted.name}.
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                    Your{' '}
                    <span className="text-slate-900 dark:text-white font-medium">
                      {submitted.projectType}
                    </span>{' '}
                    engineering brief has been routed to our principal BIM &amp; MEP coordination
                    team.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(null)
                      setForm({
                        name: '',
                        email: '',
                        phone: '',
                        company: '',
                        projectType: PROJECT_TYPES[0],
                        message: '',
                      })
                    }}
                    className="mt-2 inline-flex items-center px-5 py-2.5 rounded-full bg-slate-900 dark:bg-cyan-400 text-white dark:text-slate-950 text-xs font-mono-tech uppercase tracking-widest cursor-pointer"
                  >
                    Submit Another Brief
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-900/10 dark:border-white/10">
                    <span className="font-mono-tech text-[11px] tracking-[0.2em] uppercase text-sky-700 dark:text-cyan-300">
                      PROJECT INQUIRY BRIEF
                    </span>
                    <span className="font-mono-tech text-[10px] text-slate-500 dark:text-slate-400">
                      NDA PROTECTED
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-slate-600 dark:text-slate-300 mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Elena Vance, PE"
                        className="w-full px-4 py-3 rounded-lg bg-slate-100/80 dark:bg-white/[0.05] text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:focus:ring-cyan-400/40 transition-all"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-slate-600 dark:text-slate-300 mb-1.5"
                      >
                        Work Email *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        placeholder="elena@meridian-arch.com"
                        className="w-full px-4 py-3 rounded-lg bg-slate-100/80 dark:bg-white/[0.05] text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:focus:ring-cyan-400/40 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-slate-600 dark:text-slate-300 mb-1.5"
                      >
                        Phone Number
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="+44 7700 900142"
                        className="w-full px-4 py-3 rounded-lg bg-slate-100/80 dark:bg-white/[0.05] text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:focus:ring-cyan-400/40 transition-all"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-company"
                        className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-slate-600 dark:text-slate-300 mb-1.5"
                      >
                        Company / Firm *
                      </label>
                      <input
                        id="contact-company"
                        name="company"
                        type="text"
                        required
                        value={form.company}
                        onChange={handleChange}
                        placeholder="Meridian Architects LLP"
                        className="w-full px-4 py-3 rounded-lg bg-slate-100/80 dark:bg-white/[0.05] text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:focus:ring-cyan-400/40 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-type"
                      className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      Project Type *
                    </label>
                    <select
                      id="contact-type"
                      name="projectType"
                      value={form.projectType}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-lg bg-slate-100/80 dark:bg-[#0E1524] text-base sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:focus:ring-cyan-400/40 transition-all"
                    >
                      {PROJECT_TYPES.map((pt) => (
                        <option key={pt} value={pt}>
                          {pt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block font-mono-tech text-[10px] tracking-[0.18em] uppercase text-slate-600 dark:text-slate-300 mb-1.5"
                    >
                      Project Scope &amp; Deliverables *
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Describe gross floor area, target LOD (300/400/500), required MEP disciplines, and milestone dates..."
                      className="w-full px-4 py-3 rounded-lg bg-slate-100/80 dark:bg-white/[0.05] text-base sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40 dark:focus:ring-cyan-400/40 transition-all resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-slate-900 dark:bg-cyan-400 text-white dark:text-[#041019] font-display text-sm font-semibold uppercase tracking-[0.14em] hover:bg-sky-700 dark:hover:bg-cyan-300 transition-all cursor-pointer"
                  >
                    Request BIM &amp; MEP Consultation
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
