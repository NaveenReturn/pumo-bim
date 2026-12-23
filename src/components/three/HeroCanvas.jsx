import React, { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { BIMTowerModel } from './BIMTowerModel'
import { StudioLighting } from './StudioLighting'
import { ResponsiveCamera } from './ResponsiveCamera'
import { useInViewElement, useReducedMotionPref, WebGLGuard } from './WebGLGuard'
import { useTheme } from '../../context/ThemeContext'

function LoadingSilhouette() {
  return (
    <mesh position={[0, 6.4, 0]}>
      <boxGeometry args={[10.8, 12.2, 8.4]} />
      <meshBasicMaterial color="#0EA5E9" wireframe transparent opacity={0.18} />
    </mesh>
  )
}

/**
 * Shifts the camera frustum so the building sits gracefully on the right side on desktop
 * while OrbitControls rotates a full 360° cleanly around the building's exact center axis!
 */
function CameraFrustumOffset({ isCompact }) {
  const { camera, size } = useThree()

  useEffect(() => {
    if (!isCompact && size.width > 0 && size.height > 0) {
      camera.setViewOffset(size.width, size.height, -size.width * 0.22, 0, size.width, size.height)
    } else {
      camera.clearViewOffset()
    }
    camera.updateProjectionMatrix()
    return () => {
      camera.clearViewOffset()
      camera.updateProjectionMatrix()
    }
  }, [camera, size.width, size.height, isCompact])

  return null
}

/**
 * Interactive 360° mouse-rotatable 3D Commercial Building Tower in the Hero section:
 * Drag horizontally/vertically with mouse or touch for full 360° orbit rotation while
 * keeping mouse-wheel vertical page scrolling completely unobstructed.
 */
function HeroCommercialRig({ reducedMotion, isCompact, isDark }) {
  const stateRef = useRef({
    facadeOpacity: 0.88,
    wireframeOpacity: 0.2,
    structureOpacity: 0.98,
    slabOpacity: 0.92,
    hvacOpacity: 0.94,
    hvacGlow: 1.4,
    hvacFlow: 0.75,
    elecOpacity: 0.9,
    elecGlow: 1.35,
    elecFlow: 0.65,
    plumbOpacity: 0.85,
    plumbGlow: 1.1,
    plumbFlow: 0.45,
    fireOpacity: 0.85,
    fireGlow: 1.1,
    fireFlow: 0.45,
    explodeY: 0,
    explodeMEP: 0,
    autoRotate: false,
  })

  useFrame((state) => {
    const t = state.clock.elapsedTime
    stateRef.current.wireframeOpacity = reducedMotion ? 0.18 : 0.18 + Math.sin(t * 0.75) * 0.06
    stateRef.current.facadeOpacity = reducedMotion ? 0.86 : 0.82 + Math.cos(t * 0.45) * 0.07
  })

  return (
    <>
      <CameraFrustumOffset isCompact={isCompact} />
      <ResponsiveCamera baseFov={38} maxPortraitFov={48} allowVerticalTouchScroll />
      <StudioLighting showGrid={false} intensity={1.22} isDark={isDark} />

      <Suspense fallback={<LoadingSilhouette />}>
        <BIMTowerModel
          buildingType="tower"
          stateRef={stateRef}
          showParticles
          reducedMotion={reducedMotion}
          isDark={isDark}
          position={[0, 0, 0]}
        />
      </Suspense>

      <OrbitControls
        makeDefault
        target={[0, 6.6, 0]}
        enableDamping
        dampingFactor={0.06}
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.9}
        minPolarAngle={Math.PI * 0.16}
        maxPolarAngle={Math.PI / 2 - 0.04}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.95}
      />
    </>
  )
}

export function HeroCanvas({ forceReducedMotion = false }) {
  const [containerRef, inView] = useInViewElement('200px 0px', true)
  const systemReduced = useReducedMotionPref()
  const reducedMotion = forceReducedMotion || systemReduced
  const { isDark } = useTheme()
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  )

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 1024)
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full cursor-grab active:cursor-grabbing select-none"
    >
      <WebGLGuard
        fallbackImage="/images/project-commercial.jpg"
        fallbackLabel="STRATUM COMMERCIAL TOWER — 3D BIM"
      >
        <Canvas
          shadows="percentage"
          dpr={isCompact ? [1, 1.25] : [1, 1.5]}
          frameloop={inView ? 'always' : 'never'}
          camera={{ position: [21.5, 14.2, 26.5], fov: 38, near: 0.2, far: 180 }}
          gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        >
          <HeroCommercialRig
            reducedMotion={reducedMotion}
            isCompact={isCompact}
            isDark={isDark}
          />
        </Canvas>
      </WebGLGuard>
    </div>
  )
}
