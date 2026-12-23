import React, { Suspense, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { BIMTowerModel } from './BIMTowerModel'
import { StudioLighting } from './StudioLighting'
import { useInViewElement, useReducedMotionPref, WebGLGuard } from './WebGLGuard'
import { useTheme } from '../../context/ThemeContext'

function ContactWireframeRig({ reducedMotion, isDark }) {
  const { camera } = useThree()
  const stateRef = useRef({
    facadeOpacity: 0.1,
    wireframeOpacity: 0.5,
    structureOpacity: 0.26,
    slabOpacity: 0.2,
    hvacOpacity: 0.4,
    hvacGlow: 1.3,
    hvacFlow: 0.45,
    elecOpacity: 0.4,
    elecGlow: 1.2,
    elecFlow: 0.4,
    plumbOpacity: 0.3,
    plumbGlow: 1.0,
    plumbFlow: 0.0,
    fireOpacity: 0.3,
    fireGlow: 1.0,
    fireFlow: 0.0,
    explodeY: 0.14,
    explodeMEP: 0.0,
    autoRotate: true,
    rotateSpeed: 0.07,
  })

  const lookVec = useRef(new THREE.Vector3(-3.2, 6.8, 0))

  useFrame(() => {
    camera.lookAt(lookVec.current)
  })

  return (
    <>
      <StudioLighting showGrid gridY={0.01} intensity={0.85} isDark={isDark} />
      <Suspense fallback={null}>
        <BIMTowerModel
          stateRef={stateRef}
          showParticles={!reducedMotion}
          reducedMotion={reducedMotion}
          isDark={isDark}
        />
      </Suspense>
    </>
  )
}

export function ContactCanvas({ forceReducedMotion = false }) {
  const [containerRef, inView, shouldMount] = useInViewElement('500px 0px', false)
  const systemReduced = useReducedMotionPref()
  const reducedMotion = forceReducedMotion || systemReduced
  const { isDark } = useTheme()

  return (
    <div ref={containerRef} className="w-full h-full">
      {shouldMount ? (
        <WebGLGuard
          fallbackImage="/images/bim-architectural-structural.jpg"
          fallbackLabel="ARCHITECTURAL BLUEPRINT MATRIX"
        >
          <Canvas
            dpr={[1, 1.25]}
            frameloop={inView ? 'always' : 'never'}
            camera={{ position: [20, 13, 24], fov: 40, near: 0.2, far: 160 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <ContactWireframeRig reducedMotion={reducedMotion} isDark={isDark} />
          </Canvas>
        </WebGLGuard>
      ) : (
        <div className="w-full h-full bg-slate-100 dark:bg-[#05070B] blueprint-grid-subtle" />
      )}
    </div>
  )
}
