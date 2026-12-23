import React, { Suspense, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { BIMTowerModel } from './BIMTowerModel'
import { StudioLighting } from './StudioLighting'
import { ResponsiveCamera } from './ResponsiveCamera'
import { useInViewElement, useReducedMotionPref, WebGLGuard } from './WebGLGuard'
import { useTheme } from '../../context/ThemeContext'

function smoothRange(v, start, end) {
  return THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((v - start) / (end - start), 0, 1), 0, 1)
}

function AboutTransformationRig({ progressRef, reducedMotion, isDark }) {
  const { camera } = useThree()
  const lookAtTarget = useRef(new THREE.Vector3(0, 6.8, 0))

  const stateRef = useRef({
    facadeOpacity: 1,
    wireframeOpacity: 0.08,
    structureOpacity: 0.96,
    slabOpacity: 0.95,
    hvacOpacity: 0.0,
    hvacGlow: 1.0,
    hvacFlow: 0.0,
    elecOpacity: 0.0,
    elecGlow: 1.0,
    elecFlow: 0.0,
    plumbOpacity: 0.0,
    plumbGlow: 1.0,
    plumbFlow: 0.0,
    fireOpacity: 0.0,
    fireGlow: 1.0,
    fireFlow: 0.0,
    explodeY: 0,
    explodeMEP: 0,
    autoRotate: false,
    targetRotationY: 0,
  })

  useFrame((_, delta) => {
    const p = progressRef?.current ?? 0
    const s = stateRef.current

    // Stage 1 -> Stage 2: External curtain wall fades transparent
    const fadeOutFacade = smoothRange(p, 0.16, 0.42)
    s.facadeOpacity = THREE.MathUtils.lerp(1.0, 0.05, fadeOutFacade)

    // Stage 3: Glowing structural wireframe intensifies
    const wfIn = smoothRange(p, 0.28, 0.5)
    const wfHold = 1 - smoothRange(p, 0.78, 0.96) * 0.5
    s.wireframeOpacity = wfIn * 0.72 * wfHold

    // Stage 4: Internal floors & wide-flange steel columns revealed with subtle floor separation
    const structReveal = smoothRange(p, 0.5, 0.72)
    s.structureOpacity = THREE.MathUtils.lerp(0.9, 1.0, structReveal)
    s.slabOpacity = THREE.MathUtils.lerp(0.95, 0.62, smoothRange(p, 0.7, 0.9))
    s.explodeY = smoothRange(p, 0.6, 0.95) * 0.28

    // Stage 5: Engineering MEP systems materialize inside
    const mepIn = smoothRange(p, 0.68, 0.94)
    const hvacIn = smoothRange(p, 0.66, 0.82)
    const elecIn = smoothRange(p, 0.72, 0.88)
    const plumbIn = smoothRange(p, 0.78, 0.94)
    const fireIn = smoothRange(p, 0.84, 0.98)

    s.hvacOpacity = hvacIn
    s.hvacGlow = 1 + hvacIn * 1.1
    s.hvacFlow = hvacIn
    s.elecOpacity = elecIn
    s.elecGlow = 1 + elecIn * 1.25
    s.elecFlow = elecIn
    s.plumbOpacity = plumbIn
    s.plumbGlow = 1 + plumbIn * 1.15
    s.plumbFlow = plumbIn
    s.fireOpacity = fireIn
    s.fireGlow = 1 + fireIn * 1.25
    s.fireFlow = fireIn
    s.explodeMEP = mepIn * 0.28

    // Full-building hospital orbit framing ambulance bay, clinical wings, medical cross & rooftop helipad cleanly
    const angle = THREE.MathUtils.lerp(0.55, 1.95, p)
    const radius = THREE.MathUtils.lerp(28.0, 26.0, p)
    const camY = THREE.MathUtils.lerp(13.8, 15.2, p)

    const targetX = Math.sin(angle) * radius
    const targetZ = Math.cos(angle) * radius

    const damp = Math.min(1, delta * 5.5)
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, damp)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, damp)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, damp)

    lookAtTarget.current.y = THREE.MathUtils.lerp(lookAtTarget.current.y, 6.6 + s.explodeY * 2.2, damp)
    camera.lookAt(lookAtTarget.current)
  })

  return (
    <>
      <ResponsiveCamera baseFov={40} maxPortraitFov={52} />
      <StudioLighting showGrid gridY={0.01} intensity={1.18} isDark={isDark} />
      <Suspense fallback={null}>
        <BIMTowerModel
          buildingType="hospital"
          stateRef={stateRef}
          showParticles
          reducedMotion={reducedMotion}
          isDark={isDark}
        />
      </Suspense>
    </>
  )
}

export function AboutCanvas({ progressRef, forceReducedMotion = false }) {
  // Lazy mount when scrolling near About section so startup GPU load stays focused on Hero
  const [containerRef, inView, shouldMount] = useInViewElement('550px 0px', false)
  const systemReduced = useReducedMotionPref()
  const reducedMotion = forceReducedMotion || systemReduced
  const { isDark } = useTheme()

  return (
    <div ref={containerRef} className="w-full h-full">
      {shouldMount ? (
        <WebGLGuard
          fallbackImage="/images/project-hospital.jpg"
          fallbackLabel="HOSPITAL BIM TRANSFORMATION — X-RAY VIEW"
        >
          <Canvas
            shadows="percentage"
            dpr={[1, 1.5]}
            frameloop={inView ? 'always' : 'never'}
            camera={{ position: [15.5, 13.8, 23.5], fov: 40, near: 0.2, far: 180 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <AboutTransformationRig
              progressRef={progressRef}
              reducedMotion={reducedMotion}
              isDark={isDark}
            />
          </Canvas>
        </WebGLGuard>
      ) : (
        <div className="w-full h-full bg-slate-100 dark:bg-[#060910] blueprint-grid-subtle" />
      )}
    </div>
  )
}
