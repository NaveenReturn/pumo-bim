import React, { Suspense, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { BIMTowerModel } from './BIMTowerModel'
import { StudioLighting } from './StudioLighting'
import { ResponsiveCamera } from './ResponsiveCamera'
import { CalloutOverlay, CalloutProjector } from './ProjectedCallouts'
import { useInViewElement, useReducedMotionPref, WebGLGuard } from './WebGLGuard'
import { useTheme } from '../../context/ThemeContext'
import { INTERACTIVE_SCENES } from '../../data/siteData'

const AIRPORT_KEYFRAMES = [
  // Scene 01 – Complete International Airport Complex (Airside perspective showing Gull-Wing Roof, ATC Tower, 3 Jet-Bridges & 2 Commercial Jetliners!)
  {
    cam: [-27.5, 16.5, -28.5],
    look: [1.5, 4.2, -3.5],
    facadeOpacity: 0.96,
    wireframeOpacity: 0.05,
    structureOpacity: 0.98,
    slabOpacity: 0.95,
    hvacOpacity: 0.3,
    hvacGlow: 0.75,
    hvacFlow: 0.0,
    elecOpacity: 0.3,
    elecGlow: 0.75,
    elecFlow: 0.0,
    plumbOpacity: 0.2,
    plumbGlow: 0.55,
    plumbFlow: 0.0,
    fireOpacity: 0.2,
    fireGlow: 0.55,
    fireFlow: 0.0,
    explodeY: 0.0,
    explodeMEP: 0.0,
    rotY: 0.0,
  },
  // Scene 02 – Airport Structural BIM (Gull-Wing Steel Space-Frame Trusses & Y-Tree Columns)
  {
    cam: [26.0, 15.0, -24.0],
    look: [1.0, 4.6, -1.5],
    facadeOpacity: 0.05,
    wireframeOpacity: 0.44,
    structureOpacity: 1.0,
    slabOpacity: 0.86,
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
    explodeY: 0.16,
    explodeMEP: 0.0,
    rotY: 0.08,
  },
  // Scene 03 – HVAC System (High-Bay Spiral Ducts, Chillers & AHUs)
  {
    cam: [-25.5, 14.5, 22.0],
    look: [0.0, 4.6, 0],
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
    explodeY: 0.22,
    explodeMEP: 0.18,
    rotY: 0.14,
  },
  // Scene 04 – Electrical System (Substation, Busways & Ladder Cable Trays)
  {
    cam: [26.0, 12.8, 22.5],
    look: [0.5, 4.4, 0.2],
    facadeOpacity: 0.03,
    wireframeOpacity: 0.14,
    structureOpacity: 0.24,
    slabOpacity: 0.26,
    hvacOpacity: 0.06,
    hvacGlow: 0.3,
    hvacFlow: 0.0,
    elecOpacity: 1.0,
    elecGlow: 2.7,
    elecFlow: 1.0,
    plumbOpacity: 0.04,
    plumbGlow: 0.3,
    plumbFlow: 0.0,
    fireOpacity: 0.04,
    fireGlow: 0.3,
    fireFlow: 0.0,
    explodeY: 0.22,
    explodeMEP: 0.16,
    rotY: 0.06,
  },
  // Scene 05 – Plumbing System (Cold/Hot Loops & Siphonic Roof Drainage)
  {
    cam: [-25.0, 13.6, -24.5],
    look: [0, 4.5, -1.0],
    facadeOpacity: 0.03,
    wireframeOpacity: 0.14,
    structureOpacity: 0.24,
    slabOpacity: 0.26,
    hvacOpacity: 0.05,
    hvacGlow: 0.25,
    hvacFlow: 0.0,
    elecOpacity: 0.05,
    elecGlow: 0.25,
    elecFlow: 0.0,
    plumbOpacity: 1.0,
    plumbGlow: 2.6,
    plumbFlow: 1.0,
    fireOpacity: 0.05,
    fireGlow: 0.25,
    fireFlow: 0.0,
    explodeY: 0.22,
    explodeMEP: 0.16,
    rotY: -0.06,
  },
  // Scene 06 – Fire Protection System (High-Bay Sprinkler Grid & Pumps)
  {
    cam: [25.0, 14.0, -23.0],
    look: [0.5, 4.8, -0.5],
    facadeOpacity: 0.03,
    wireframeOpacity: 0.14,
    structureOpacity: 0.24,
    slabOpacity: 0.26,
    hvacOpacity: 0.05,
    hvacGlow: 0.25,
    hvacFlow: 0.0,
    elecOpacity: 0.05,
    elecGlow: 0.25,
    elecFlow: 0.0,
    plumbOpacity: 0.05,
    plumbGlow: 0.25,
    plumbFlow: 0.0,
    fireOpacity: 1.0,
    fireGlow: 2.7,
    fireFlow: 1.0,
    explodeY: 0.22,
    explodeMEP: 0.16,
    rotY: -0.14,
  },
  // Scene 07 – Complete Airport BIM Coordination (Exploded All-Systems Showcase)
  {
    cam: [-31.0, 19.5, -31.0],
    look: [1.0, 6.2, -2.5],
    facadeOpacity: 0.14,
    wireframeOpacity: 0.25,
    structureOpacity: 0.56,
    slabOpacity: 0.42,
    hvacOpacity: 1.0,
    hvacGlow: 1.8,
    hvacFlow: 1.0,
    elecOpacity: 1.0,
    elecGlow: 1.95,
    elecFlow: 1.0,
    plumbOpacity: 1.0,
    plumbGlow: 1.85,
    plumbFlow: 1.0,
    fireOpacity: 1.0,
    fireGlow: 1.95,
    fireFlow: 1.0,
    explodeY: 0.65,
    explodeMEP: 0.85,
    rotY: 0.04,
  },
]

function lerpScalar(a, b, t) {
  return a + (b - a) * t
}

function InteractiveBIMRig({
  progressRef,
  activeScene,
  showCallouts,
  reducedMotion,
  calloutRefs,
  isDark,
  buildingType,
}) {
  const { camera } = useThree()
  const lookTarget = useRef(new THREE.Vector3(1.5, 4.2, -3.5))
  const desiredCam = useRef(new THREE.Vector3(-27.5, 16.5, -28.5))
  const desiredLook = useRef(new THREE.Vector3(1.5, 4.2, -3.5))

  const stateRef = useRef({
    ...AIRPORT_KEYFRAMES[0],
    autoRotate: false,
    targetRotationY: 0,
  })

  useFrame((clockState, delta) => {
    const rawP = THREE.MathUtils.clamp(progressRef?.current ?? 0, 0, 1)
    const maxIdx = AIRPORT_KEYFRAMES.length - 1
    const scaled = rawP * maxIdx
    const idxA = Math.min(Math.floor(scaled), maxIdx - 1)
    const idxB = idxA + 1
    const localT = THREE.MathUtils.smoothstep(scaled - idxA, 0.05, 0.95)

    const kfA = AIRPORT_KEYFRAMES[idxA]
    const kfB = AIRPORT_KEYFRAMES[idxB]
    const s = stateRef.current

    s.facadeOpacity = lerpScalar(kfA.facadeOpacity, kfB.facadeOpacity, localT)
    s.wireframeOpacity = lerpScalar(kfA.wireframeOpacity, kfB.wireframeOpacity, localT)
    s.structureOpacity = lerpScalar(kfA.structureOpacity, kfB.structureOpacity, localT)
    s.slabOpacity = lerpScalar(kfA.slabOpacity, kfB.slabOpacity, localT)

    s.hvacOpacity = lerpScalar(kfA.hvacOpacity, kfB.hvacOpacity, localT)
    s.hvacGlow = lerpScalar(kfA.hvacGlow, kfB.hvacGlow, localT)
    s.hvacFlow = lerpScalar(kfA.hvacFlow, kfB.hvacFlow, localT)

    s.elecOpacity = lerpScalar(kfA.elecOpacity, kfB.elecOpacity, localT)
    s.elecGlow = lerpScalar(kfA.elecGlow, kfB.elecGlow, localT)
    s.elecFlow = lerpScalar(kfA.elecFlow, kfB.elecFlow, localT)

    s.plumbOpacity = lerpScalar(kfA.plumbOpacity, kfB.plumbOpacity, localT)
    s.plumbGlow = lerpScalar(kfA.plumbGlow, kfB.plumbGlow, localT)
    s.plumbFlow = lerpScalar(kfA.plumbFlow, kfB.plumbFlow, localT)

    s.fireOpacity = lerpScalar(kfA.fireOpacity, kfB.fireOpacity, localT)
    s.fireGlow = lerpScalar(kfA.fireGlow, kfB.fireGlow, localT)
    s.fireFlow = lerpScalar(kfA.fireFlow, kfB.fireFlow, localT)

    s.explodeY = lerpScalar(kfA.explodeY, kfB.explodeY, localT)
    s.explodeMEP = lerpScalar(kfA.explodeMEP, kfB.explodeMEP, localT)

    const idleSpin =
      !reducedMotion && (rawP < 0.08 || rawP > 0.92)
        ? Math.sin(clockState.clock.elapsedTime * 0.35) * 0.14
        : 0
    s.targetRotationY = lerpScalar(kfA.rotY, kfB.rotY, localT) + idleSpin

    const yOffset = buildingType === 'tower' ? 1.8 : 0
    desiredCam.current.set(
      lerpScalar(kfA.cam[0], kfB.cam[0], localT),
      lerpScalar(kfA.cam[1], kfB.cam[1], localT) + yOffset * 0.6,
      lerpScalar(kfA.cam[2], kfB.cam[2], localT)
    )
    desiredLook.current.set(
      lerpScalar(kfA.look[0], kfB.look[0], localT),
      lerpScalar(kfA.look[1], kfB.look[1], localT) + yOffset,
      lerpScalar(kfA.look[2], kfB.look[2], localT)
    )

    const damp = Math.min(1, delta * 5.2)
    camera.position.lerp(desiredCam.current, damp)
    lookTarget.current.lerp(desiredLook.current, damp)
    camera.lookAt(lookTarget.current)
  })

  const currentSceneObj = INTERACTIVE_SCENES[activeScene] || INTERACTIVE_SCENES[0]

  return (
    <>
      <ResponsiveCamera baseFov={38} maxPortraitFov={66} />
      <StudioLighting showGrid gridY={0.01} intensity={1.2} isDark={isDark} />

      <Suspense fallback={null}>
        <BIMTowerModel
          key={buildingType}
          buildingType={buildingType}
          stateRef={stateRef}
          showParticles
          reducedMotion={reducedMotion}
          isDark={isDark}
        />
      </Suspense>

      {showCallouts && buildingType === 'airport' && (
        <CalloutProjector callouts={currentSceneObj.callouts} itemRefs={calloutRefs} />
      )}
    </>
  )
}

export function InteractiveBIMCanvas({
  progressRef,
  activeScene = 0,
  showCallouts = true,
  buildingType = 'airport',
  forceReducedMotion = false,
}) {
  const [containerRef, inView, shouldMount] = useInViewElement('750px 0px', false)
  const systemReduced = useReducedMotionPref()
  const reducedMotion = forceReducedMotion || systemReduced
  const { isDark } = useTheme()
  const calloutRefs = useRef([])
  const currentSceneObj = INTERACTIVE_SCENES[activeScene] || INTERACTIVE_SCENES[0]

  return (
    <div ref={containerRef} className="relative w-full h-full">
      {shouldMount ? (
        <WebGLGuard
          fallbackImage="/images/project-airport.jpg"
          fallbackLabel="INTERACTIVE 3D AIRPORT BIM & MEP EXPERIENCE"
        >
          <Canvas
            shadows="percentage"
            dpr={[1, 1.5]}
            frameloop={inView ? 'always' : 'never'}
            camera={{ position: [-27.5, 16.5, -28.5], fov: 38, near: 0.2, far: 220 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <InteractiveBIMRig
              progressRef={progressRef}
              activeScene={activeScene}
              showCallouts={showCallouts}
              reducedMotion={reducedMotion}
              calloutRefs={calloutRefs}
              isDark={isDark}
              buildingType={buildingType}
            />
          </Canvas>
        </WebGLGuard>
      ) : (
        <div className="w-full h-full bg-[#EEF2F7] dark:bg-[#05070B]" />
      )}

      <CalloutOverlay
        key={`${buildingType}-${currentSceneObj.code}`}
        callouts={currentSceneObj.callouts}
        itemRefs={calloutRefs}
        accent={currentSceneObj.accent}
        visible={showCallouts && shouldMount && buildingType === 'airport'}
        isDark={isDark}
      />
    </div>
  )
}
