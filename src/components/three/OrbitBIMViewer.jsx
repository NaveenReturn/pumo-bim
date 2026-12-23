import React, { Suspense, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { BIMTowerModel } from './BIMTowerModel'
import { StudioLighting } from './StudioLighting'
import { ResponsiveCamera } from './ResponsiveCamera'
import { useInViewElement, useReducedMotionPref, WebGLGuard } from './WebGLGuard'
import { useTheme } from '../../context/ThemeContext'

const LAYER_MODES = [
  {
    id: 'complete',
    label: 'Complete',
    state: {
      facadeOpacity: 0.92,
      wireframeOpacity: 0.06,
      structureOpacity: 0.98,
      slabOpacity: 0.95,
      hvacOpacity: 0.35,
      hvacGlow: 0.9,
      hvacFlow: 0.35,
      elecOpacity: 0.35,
      elecGlow: 0.9,
      elecFlow: 0.35,
      plumbOpacity: 0.25,
      plumbGlow: 0.7,
      plumbFlow: 0.25,
      fireOpacity: 0.25,
      fireGlow: 0.7,
      fireFlow: 0.25,
      explodeY: 0,
      explodeMEP: 0,
    },
  },
  {
    id: 'structure',
    label: 'Structure',
    state: {
      facadeOpacity: 0.05,
      wireframeOpacity: 0.42,
      structureOpacity: 1.0,
      slabOpacity: 0.85,
      hvacOpacity: 0.0,
      hvacGlow: 0.5,
      hvacFlow: 0.0,
      elecOpacity: 0.0,
      elecGlow: 0.5,
      elecFlow: 0.0,
      plumbOpacity: 0.0,
      plumbGlow: 0.5,
      plumbFlow: 0.0,
      fireOpacity: 0.0,
      fireGlow: 0.5,
      fireFlow: 0.0,
      explodeY: 0.14,
      explodeMEP: 0,
    },
  },
  {
    id: 'hvac',
    label: 'HVAC',
    state: {
      facadeOpacity: 0.03,
      wireframeOpacity: 0.14,
      structureOpacity: 0.24,
      slabOpacity: 0.28,
      hvacOpacity: 1.0,
      hvacGlow: 2.5,
      hvacFlow: 1.0,
      elecOpacity: 0.04,
      elecGlow: 0.3,
      elecFlow: 0.0,
      plumbOpacity: 0.04,
      plumbGlow: 0.3,
      plumbFlow: 0.0,
      fireOpacity: 0.04,
      fireGlow: 0.3,
      fireFlow: 0.0,
      explodeY: 0.18,
      explodeMEP: 0.18,
    },
  },
  {
    id: 'electrical',
    label: 'Electrical',
    state: {
      facadeOpacity: 0.03,
      wireframeOpacity: 0.14,
      structureOpacity: 0.24,
      slabOpacity: 0.28,
      hvacOpacity: 0.04,
      hvacGlow: 0.3,
      hvacFlow: 0.0,
      elecOpacity: 1.0,
      elecGlow: 2.6,
      elecFlow: 1.0,
      plumbOpacity: 0.04,
      plumbGlow: 0.3,
      plumbFlow: 0.0,
      fireOpacity: 0.04,
      fireGlow: 0.3,
      fireFlow: 0.0,
      explodeY: 0.18,
      explodeMEP: 0.16,
    },
  },
  {
    id: 'plumbing',
    label: 'Plumbing',
    state: {
      facadeOpacity: 0.03,
      wireframeOpacity: 0.14,
      structureOpacity: 0.24,
      slabOpacity: 0.28,
      hvacOpacity: 0.04,
      hvacGlow: 0.3,
      hvacFlow: 0.0,
      elecOpacity: 0.04,
      elecGlow: 0.3,
      elecFlow: 0.0,
      plumbOpacity: 1.0,
      plumbGlow: 2.5,
      plumbFlow: 1.0,
      fireOpacity: 0.04,
      fireGlow: 0.3,
      fireFlow: 0.0,
      explodeY: 0.18,
      explodeMEP: 0.16,
    },
  },
  {
    id: 'fire',
    label: 'Fire Safety',
    state: {
      facadeOpacity: 0.03,
      wireframeOpacity: 0.14,
      structureOpacity: 0.24,
      slabOpacity: 0.28,
      hvacOpacity: 0.04,
      hvacGlow: 0.3,
      hvacFlow: 0.0,
      elecOpacity: 0.04,
      elecGlow: 0.3,
      elecFlow: 0.0,
      plumbOpacity: 0.04,
      plumbGlow: 0.3,
      plumbFlow: 0.0,
      fireOpacity: 1.0,
      fireGlow: 2.7,
      fireFlow: 1.0,
      explodeY: 0.18,
      explodeMEP: 0.16,
    },
  },
  {
    id: 'showcase',
    label: 'BIM + MEP X-Ray',
    state: {
      facadeOpacity: 0.46,
      wireframeOpacity: 0.22,
      structureOpacity: 0.86,
      slabOpacity: 0.65,
      hvacOpacity: 1.0,
      hvacGlow: 1.85,
      hvacFlow: 1.0,
      elecOpacity: 1.0,
      elecGlow: 1.9,
      elecFlow: 1.0,
      plumbOpacity: 1.0,
      plumbGlow: 1.85,
      plumbFlow: 1.0,
      fireOpacity: 1.0,
      fireGlow: 1.95,
      fireFlow: 1.0,
      explodeY: 0.14,
      explodeMEP: 0.22,
    },
  },
  {
    id: 'exploded',
    label: 'All BIM + MEP',
    state: {
      facadeOpacity: 0.12,
      wireframeOpacity: 0.24,
      structureOpacity: 0.52,
      slabOpacity: 0.38,
      hvacOpacity: 1.0,
      hvacGlow: 1.8,
      hvacFlow: 1.0,
      elecOpacity: 1.0,
      elecGlow: 1.9,
      elecFlow: 1.0,
      plumbOpacity: 1.0,
      plumbGlow: 1.8,
      plumbFlow: 1.0,
      fireOpacity: 1.0,
      fireGlow: 1.9,
      fireFlow: 1.0,
      explodeY: 0.56,
      explodeMEP: 0.78,
    },
  },
]

function getCameraPreset(buildingType) {
  switch (buildingType) {
    case 'airport':
      return { pos: [-29, 16.5, -29], target: [1.0, 4.6, -2.5], min: 14, max: 58 }
    case 'hospital':
      return { pos: [20, 14.5, 24], target: [0, 6.4, 0], min: 14, max: 48 }
    case 'mall':
      return { pos: [22, 14.0, 24], target: [0, 4.8, 0], min: 14, max: 52 }
    case 'residential':
      return { pos: [21, 16.5, 24], target: [0, 8.2, 0], min: 14, max: 52 }
    case 'industrial':
      return { pos: [23, 13.5, 24], target: [0, 4.2, -1.0], min: 14, max: 52 }
    case 'office':
      return { pos: [20, 15.5, 23], target: [0, 7.8, 0], min: 14, max: 50 }
    default:
      return { pos: [19, 13.5, 21], target: [0, 6.4, 0], min: 12, max: 46 }
  }
}

function OrbitScene({ buildingType, layerMode, autoRotate, reducedMotion, isDark }) {
  const preset = getCameraPreset(buildingType)
  const initialState = (LAYER_MODES.find((m) => m.id === layerMode) || LAYER_MODES[6]).state
  const stateRef = useRef({
    ...initialState,
    autoRotate: false,
  })

  useEffect(() => {
    const found = LAYER_MODES.find((m) => m.id === layerMode) || LAYER_MODES[6]
    Object.assign(stateRef.current, found.state)
  }, [layerMode])

  const hasFlowPaths =
    buildingType === 'airport' || buildingType === 'hospital' || buildingType === 'tower'

  return (
    <>
      <ResponsiveCamera baseFov={38} maxPortraitFov={52} allowVerticalTouchScroll />
      <StudioLighting showGrid gridY={0.01} intensity={1.2} isDark={isDark} />
      <Suspense fallback={null}>
        <BIMTowerModel
          key={buildingType}
          buildingType={buildingType}
          stateRef={stateRef}
          showParticles={hasFlowPaths}
          reducedMotion={reducedMotion}
          isDark={isDark}
        />
      </Suspense>
      <OrbitControls
        makeDefault
        target={preset.target}
        enableDamping
        dampingFactor={0.06}
        enablePan={false}
        minDistance={preset.min}
        maxDistance={preset.max}
        maxPolarAngle={Math.PI / 2 - 0.04}
        autoRotate={autoRotate && !reducedMotion}
        autoRotateSpeed={1.25}
      />
    </>
  )
}

/**
 * Interactive 360° 3D BIM & MEP Orbit Viewer with full mouse/touch rotation,
 * zoom, auto-rotation toggle, and live discipline layer inspection.
 */
export function OrbitBIMViewer({
  buildingType = 'airport',
  initialLayer = 'exploded',
  fallbackImage = '/images/project-airport.jpg',
  forceReducedMotion = false,
  eager = false,
  className = 'h-[460px] sm:h-[520px]',
}) {
  const [containerRef, inView, shouldMount] = useInViewElement('500px 0px', eager)
  const systemReduced = useReducedMotionPref()
  const reducedMotion = forceReducedMotion || systemReduced
  const { isDark } = useTheme()

  const preset = getCameraPreset(buildingType)

  return (
    <div
      ref={containerRef}
      className={`relative w-full rounded-2xl overflow-hidden bg-[#EEF2F7] dark:bg-[#060910] ${className}`}
    >
      {shouldMount ? (
        <WebGLGuard fallbackImage={fallbackImage} fallbackLabel="360° INTERACTIVE BIM & MEP VIEW">
          <Canvas
            key={buildingType}
            shadows="percentage"
            dpr={[1, 1.5]}
            frameloop={inView ? 'always' : 'never'}
            camera={{ position: preset.pos, fov: 38, near: 0.2, far: 220 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <OrbitScene
              buildingType={buildingType}
              layerMode={initialLayer}
              autoRotate
              reducedMotion={reducedMotion}
              isDark={isDark}
            />
          </Canvas>
        </WebGLGuard>
      ) : (
        <div className="w-full h-full bg-[#EEF2F7] dark:bg-[#060910]" />
      )}
    </div>
  )
}
