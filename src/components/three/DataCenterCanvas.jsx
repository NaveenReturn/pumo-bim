import React, { Suspense, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { BIMTowerModel } from './BIMTowerModel'
import { StudioLighting } from './StudioLighting'
import { ResponsiveCamera } from './ResponsiveCamera'
import { useInViewElement, useReducedMotionPref, WebGLGuard } from './WebGLGuard'
import { useTheme } from '../../context/ThemeContext'

export const DC_LAYERS = [
  {
    id: 'xray',
    label: 'BIM + MEP X-Ray',
    summary:
      'Translucent white-space envelope revealing 60 high-density 42U server racks in hot-aisle containment alongside Google’s signature color-coded chilled water pipe bridges, dual A+B busways, and evaporative cooling towers.',
    state: {
      facadeOpacity: 0.34,
      wireframeOpacity: 0.2,
      structureOpacity: 0.92,
      slabOpacity: 0.72,
      hvacOpacity: 1.0,
      hvacGlow: 1.8,
      hvacFlow: 1.0,
      elecOpacity: 1.0,
      elecGlow: 1.9,
      elecFlow: 1.0,
      plumbOpacity: 1.0,
      plumbGlow: 1.85,
      plumbFlow: 1.0,
      fireOpacity: 1.0,
      fireGlow: 1.9,
      fireFlow: 1.0,
      explodeY: 0.14,
      explodeMEP: 0.16,
    },
  },
  {
    id: 'complete',
    label: 'Complete Campus',
    summary:
      'Full hyperscale architectural facility featuring insulated metal cladding, glazed NOC security lobby, 6-unit north evaporative cooling tower yard, and east Tier-IV diesel generator & MV transformer yard.',
    state: {
      facadeOpacity: 0.96,
      wireframeOpacity: 0.05,
      structureOpacity: 0.98,
      slabOpacity: 0.96,
      hvacOpacity: 0.95,
      hvacGlow: 1.0,
      hvacFlow: 0.45,
      elecOpacity: 0.95,
      elecGlow: 1.0,
      elecFlow: 0.45,
      plumbOpacity: 0.95,
      plumbGlow: 1.1,
      plumbFlow: 0.6,
      fireOpacity: 0.85,
      fireGlow: 0.9,
      fireFlow: 0.2,
      explodeY: 0.0,
      explodeMEP: 0.0,
    },
  },
  {
    id: 'structure',
    label: 'BIM Structure',
    summary:
      'Column-free white-space hall framed by long-span open-web steel roof trusses, wide-flange perimeter H-columns, and a 900mm pressurized raised-access floor deck supporting 60 server cabinets.',
    state: {
      facadeOpacity: 0.05,
      wireframeOpacity: 0.42,
      structureOpacity: 1.0,
      slabOpacity: 0.86,
      hvacOpacity: 0.0,
      hvacGlow: 0.4,
      hvacFlow: 0.0,
      elecOpacity: 0.0,
      elecGlow: 0.4,
      elecFlow: 0.0,
      plumbOpacity: 0.0,
      plumbGlow: 0.4,
      plumbFlow: 0.0,
      fireOpacity: 0.0,
      fireGlow: 0.4,
      fireFlow: 0.0,
      explodeY: 0.18,
      explodeMEP: 0.0,
    },
  },
  {
    id: 'hvac',
    label: 'Cooling & HVAC',
    summary:
      'Six exterior evaporative cooling towers and four centrifugal chillers drive cold air through the CRAH gallery and underfloor plenum while hot-aisle extraction chimneys exhaust warm air overhead.',
    state: {
      facadeOpacity: 0.04,
      wireframeOpacity: 0.14,
      structureOpacity: 0.35,
      slabOpacity: 0.3,
      hvacOpacity: 1.0,
      hvacGlow: 2.5,
      hvacFlow: 1.0,
      elecOpacity: 0.06,
      elecGlow: 0.3,
      elecFlow: 0.0,
      plumbOpacity: 0.25,
      plumbGlow: 0.6,
      plumbFlow: 0.4,
      fireOpacity: 0.05,
      fireGlow: 0.3,
      fireFlow: 0.0,
      explodeY: 0.18,
      explodeMEP: 0.15,
    },
  },
  {
    id: 'electrical',
    label: 'Tier-IV Power',
    summary:
      'Four acoustic-enclosed standby diesel generators and twin MV step-down transformers feed dual redundant A+B 415V overhead busways and fiber ladder trays running cleanly above all six server rows.',
    state: {
      facadeOpacity: 0.04,
      wireframeOpacity: 0.14,
      structureOpacity: 0.35,
      slabOpacity: 0.3,
      hvacOpacity: 0.06,
      hvacGlow: 0.3,
      hvacFlow: 0.0,
      elecOpacity: 1.0,
      elecGlow: 2.6,
      elecFlow: 1.0,
      plumbOpacity: 0.06,
      plumbGlow: 0.3,
      plumbFlow: 0.0,
      fireOpacity: 0.05,
      fireGlow: 0.3,
      fireFlow: 0.0,
      explodeY: 0.18,
      explodeMEP: 0.14,
    },
  },
  {
    id: 'plumbing',
    label: 'Chilled Piping',
    summary:
      'Signature color-coded chilled-water supply (blue), thermal warm return (orange/red), and process makeup water (green) overhead bridges feeding CRAH heat exchangers and direct-to-chip underfloor loops.',
    state: {
      facadeOpacity: 0.04,
      wireframeOpacity: 0.14,
      structureOpacity: 0.32,
      slabOpacity: 0.28,
      hvacOpacity: 0.16,
      hvacGlow: 0.45,
      hvacFlow: 0.0,
      elecOpacity: 0.06,
      elecGlow: 0.3,
      elecFlow: 0.0,
      plumbOpacity: 1.0,
      plumbGlow: 2.5,
      plumbFlow: 1.0,
      fireOpacity: 0.05,
      fireGlow: 0.3,
      fireFlow: 0.0,
      explodeY: 0.18,
      explodeMEP: 0.14,
    },
  },
  {
    id: 'fire',
    label: 'Fire Suppression',
    summary:
      'Eight high-pressure FM-200 / Novec 1230 clean-agent gas suppression cylinders coupled with a double-interlock pre-action overhead crimson sprinkler grid protecting every mission-critical server aisle.',
    state: {
      facadeOpacity: 0.04,
      wireframeOpacity: 0.14,
      structureOpacity: 0.35,
      slabOpacity: 0.3,
      hvacOpacity: 0.05,
      hvacGlow: 0.3,
      hvacFlow: 0.0,
      elecOpacity: 0.05,
      elecGlow: 0.3,
      elecFlow: 0.0,
      plumbOpacity: 0.05,
      plumbGlow: 0.3,
      plumbFlow: 0.0,
      fireOpacity: 1.0,
      fireGlow: 2.7,
      fireFlow: 1.0,
      explodeY: 0.18,
      explodeMEP: 0.14,
    },
  },
  {
    id: 'exploded',
    label: 'Exploded View',
    summary:
      'Full 360° exploded BIM coordination lifting the open-web steel roof trusses and separating overhead busways, hot-aisle ducts, color-coded chilled water headers, and pre-action fire grids with zero spatial clashes.',
    state: {
      facadeOpacity: 0.12,
      wireframeOpacity: 0.24,
      structureOpacity: 0.72,
      slabOpacity: 0.52,
      hvacOpacity: 1.0,
      hvacGlow: 1.85,
      hvacFlow: 1.0,
      elecOpacity: 1.0,
      elecGlow: 1.95,
      elecFlow: 1.0,
      plumbOpacity: 1.0,
      plumbGlow: 1.9,
      plumbFlow: 1.0,
      fireOpacity: 1.0,
      fireGlow: 1.95,
      fireFlow: 1.0,
      explodeY: 0.65,
      explodeMEP: 0.75,
    },
  },
]

function DataCenterRig({ activeLayer, autoRotate, reducedMotion, isDark }) {
  const initialState = (DC_LAYERS.find((l) => l.id === activeLayer) || DC_LAYERS[0]).state
  const stateRef = useRef({
    ...initialState,
    autoRotate: false,
  })

  useEffect(() => {
    const found = DC_LAYERS.find((l) => l.id === activeLayer) || DC_LAYERS[0]
    Object.assign(stateRef.current, found.state)
  }, [activeLayer])

  return (
    <>
      <ResponsiveCamera baseFov={38} maxPortraitFov={52} allowVerticalTouchScroll />
      <StudioLighting showGrid gridY={0.01} intensity={1.22} isDark={isDark} />

      <Suspense fallback={null}>
        <BIMTowerModel
          buildingType="datacenter"
          stateRef={stateRef}
          showParticles
          reducedMotion={reducedMotion}
          isDark={isDark}
        />
      </Suspense>

      <OrbitControls
        makeDefault
        target={[0.4, 3.4, -1.2]}
        enableDamping
        dampingFactor={0.06}
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.85}
        minPolarAngle={Math.PI * 0.14}
        maxPolarAngle={Math.PI / 2 - 0.04}
        autoRotate={autoRotate && !reducedMotion}
        autoRotateSpeed={0.95}
      />
    </>
  )
}

export function DataCenterCanvas({
  activeLayer = 'xray',
  autoRotate = true,
  forceReducedMotion = false,
}) {
  const [containerRef, inView, shouldMount] = useInViewElement('650px 0px', false)
  const systemReduced = useReducedMotionPref()
  const reducedMotion = forceReducedMotion || systemReduced
  const { isDark } = useTheme()

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full cursor-grab active:cursor-grabbing select-none"
    >
      {shouldMount ? (
        <WebGLGuard
          fallbackImage="/images/project-industrial.jpg"
          fallbackLabel="HYPERSCALE DATA CENTER — 360° BIM & MEP"
        >
          <Canvas
            shadows="percentage"
            dpr={[1, 1.5]}
            frameloop={inView ? 'always' : 'never'}
            camera={{ position: [24.5, 15.5, 22.5], fov: 38, near: 0.2, far: 220 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <DataCenterRig
              activeLayer={activeLayer}
              autoRotate={autoRotate}
              reducedMotion={reducedMotion}
              isDark={isDark}
            />
          </Canvas>
        </WebGLGuard>
      ) : (
        <div className="w-full h-full bg-[#EEF2F7] dark:bg-[#05070B]" />
      )}
    </div>
  )
}
