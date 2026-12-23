import React, { Component, useEffect, useRef, useState } from 'react'

let cachedWebGLSupport = null

export function detectWebGL() {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport
  if (typeof window === 'undefined') return true
  try {
    const canvas = document.createElement('canvas')
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl')
    cachedWebGLSupport = Boolean(gl)
  } catch {
    cachedWebGLSupport = false
  }
  return cachedWebGLSupport
}

export function useReducedMotionPref() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  })

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    const onChange = (e) => setReduced(e.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  return reduced
}

/**
 * Tracks both active rendering visibility (`inView`) and lazy mounting (`shouldMount`)
 * so only nearby 3D scenes allocate a WebGL context, preventing multi-context GPU stalls.
 */
export function useInViewElement(rootMargin = '220px 0px', eager = false) {
  const ref = useRef(null)
  const [inView, setInView] = useState(eager)
  const [shouldMount, setShouldMount] = useState(eager)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      setShouldMount(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting
        setInView(visible)
        if (visible) setShouldMount(true)
      },
      { rootMargin, threshold: 0.01 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [rootMargin])

  return [ref, inView, shouldMount]
}

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch() {
    // Gracefully fall back to architectural visual
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

export function ArchitecturalFallback({
  image = '/images/bim-architectural-structural.jpg',
  label = '3D BIM VISUALIZATION — HIGH-COMPATIBILITY MODE',
  className = '',
}) {
  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#060A11] blueprint-grid flex items-center justify-center ${className}`}
    >
      <img
        src={image}
        alt="BIM & MEP Engineering 3D Building Cutaway"
        className="w-full h-full object-cover opacity-80"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#05070B] via-transparent to-[#05070B]/60" />
      <div className="absolute bottom-5 left-5 glass-panel px-3.5 py-2 rounded-md border border-cyan-400/25">
        <span className="font-mono-tech text-[11px] tracking-widest text-cyan-300 uppercase">
          {label}
        </span>
      </div>
    </div>
  )
}

export function WebGLGuard({ children, fallbackImage, fallbackLabel, className = '' }) {
  const [supported] = useState(() => detectWebGL())
  const fallback = (
    <ArchitecturalFallback image={fallbackImage} label={fallbackLabel} className={className} />
  )

  if (!supported) return fallback

  return <CanvasErrorBoundary fallback={fallback}>{children}</CanvasErrorBoundary>
}
