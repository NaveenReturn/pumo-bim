import React, { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Navbar } from './components/Navbar'
import { HeroSection } from './components/HeroSection'
import { AboutSection } from './components/AboutSection'
import { BIMServicesSection } from './components/BIMServicesSection'
import { MEPServicesSection } from './components/MEPServicesSection'
import { ProjectShowcaseSection } from './components/ProjectShowcaseSection'
import { WhyChooseUsSection } from './components/WhyChooseUsSection'
import { ConsultingSection } from './components/ConsultingSection'
import { ClientReviewsSection } from './components/ClientReviewsSection'
import { ContactSection } from './components/ContactSection'
import { DataCenterSection } from './components/DataCenterSection'
import { InteractiveBIMSection } from './components/InteractiveBIMSection'
import { Footer } from './components/Footer'
import { useReducedMotionPref } from './components/three/WebGLGuard'
import { ThemeProvider } from './context/ThemeContext'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const lenisRef = useRef(null)
  const systemReduced = useReducedMotionPref()
  const [manualReduced, setManualReduced] = useState(false)
  const reducedMotion = systemReduced || manualReduced

  useEffect(() => {
    if (reducedMotion) {
      ScrollTrigger.refresh()
      return
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    })

    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)

    const raf = (time) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    const refresh = () => ScrollTrigger.refresh()
    const timer = setTimeout(refresh, 400)
    window.addEventListener('load', refresh)

    return () => {
      clearTimeout(timer)
      window.removeEventListener('load', refresh)
      gsap.ticker.remove(raf)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reducedMotion])

  const handleNavigate = useCallback((href) => {
    if (!href) return
    const target = document.querySelector(href)
    if (!target) return
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.2 })
    } else {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#05070B] text-slate-900 dark:text-[#F4F7FB] transition-colors duration-300">
        <Navbar
          onNavigate={handleNavigate}
          reducedMotion={reducedMotion}
          onToggleMotion={() => setManualReduced((v) => !v)}
        />

        <main>
          {/* Full-Screen Cinematic 3D Commercial Building Hero */}
          <HeroSection onNavigate={handleNavigate} reducedMotion={reducedMotion} />

          {/* Interactive 7-Scene Scroll-Controlled 3D Airport Terminal BIM & MEP Experience */}
          <InteractiveBIMSection lenisRef={lenisRef} reducedMotion={reducedMotion} />

          {/* Scroll-Controlled 3D Hospital Building Transformation */}
          <AboutSection reducedMotion={reducedMotion} />

          {/* BIM Services (10 Disciplines) */}
          <BIMServicesSection reducedMotion={reducedMotion} />

          {/* MEP Services (9 Disciplines) */}
          <MEPServicesSection reducedMotion={reducedMotion} />

          {/* Global Project Portfolio (7 Typologies + 360° Interactive BIM Viewer) */}
          <ProjectShowcaseSection reducedMotion={reducedMotion} />

          {/* Engineering Performance Metrics */}
          <WhyChooseUsSection reducedMotion={reducedMotion} />

          {/* Advisory & Strategic BIM/MEP Consulting */}
          <ConsultingSection onNavigate={handleNavigate} reducedMotion={reducedMotion} />

          {/* Client Reviews & Executive Endorsements */}
          <ClientReviewsSection reducedMotion={reducedMotion} />

          {/* Contact & Project Initiation with 3D Blueprint Background */}
          <ContactSection reducedMotion={reducedMotion} />

          {/* 360° Hyperscale Google Data Center BIM & MEP Experience (Immediately Above Footer) */}
          <DataCenterSection reducedMotion={reducedMotion} />
        </main>

        {/* 9. Premium Architectural Footer */}
        <Footer onNavigate={handleNavigate} />
      </div>
    </ThemeProvider>
  )
}
