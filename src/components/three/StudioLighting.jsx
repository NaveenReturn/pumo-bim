import React from 'react'
import { Environment, Grid, Lightformer } from '@react-three/drei'

export function StudioLighting({ showGrid = true, gridY = 0.01, intensity = 1, isDark = true }) {
  const bg = isDark ? '#05070B' : '#EEF2F7'
  const cellColor = isDark ? '#102942' : '#CBD5E1'
  const sectionColor = isDark ? '#0ea5e9' : '#64748B'

  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 42, 96]} />

      {/* Studio architectural lighting rig */}
      <hemisphereLight
        args={isDark ? ['#c2e5ff', '#0f1b2e', 0.95 * intensity] : ['#ffffff', '#cbd5e1', 1.35 * intensity]}
      />

      <directionalLight
        position={[18, 26, 20]}
        intensity={(isDark ? 2.45 : 2.8) * intensity}
        color={isDark ? '#edf7ff' : '#ffffff'}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={4}
        shadow-camera-far={64}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={20}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
      />

      {/* Engineering rim light */}
      <directionalLight
        position={[-18, 14, -14]}
        intensity={(isDark ? 1.55 : 1.1) * intensity}
        color={isDark ? '#22d3ee' : '#38bdf8'}
      />

      {/* Architectural fill light */}
      <directionalLight
        position={[12, 8, -16]}
        intensity={(isDark ? 0.9 : 1.0) * intensity}
        color={isDark ? '#93c5fd' : '#e2e8f0'}
      />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={isDark ? 3.0 : 2.6}
          position={[0, 16, 10]}
          rotation={[Math.PI / 3, 0, 0]}
          scale={[24, 8, 1]}
          color="#e0f2fe"
        />
        <Lightformer
          form="rect"
          intensity={isDark ? 2.2 : 1.5}
          position={[-16, 10, -4]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[18, 10, 1]}
          color={isDark ? '#22d3ee' : '#93c5fd'}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[16, 6, 6]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[16, 8, 1]}
          color="#cbd5e1"
        />
        <Lightformer
          form="ring"
          intensity={1.8}
          position={[0, 22, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[14, 14, 1]}
          color="#f8fafc"
        />
      </Environment>

      {showGrid && (
        <Grid
          position={[0, gridY, 0]}
          args={[64, 64]}
          cellSize={1.2}
          cellThickness={isDark ? 0.55 : 0.65}
          cellColor={cellColor}
          sectionSize={6}
          sectionThickness={1.1}
          sectionColor={sectionColor}
          fadeDistance={48}
          fadeStrength={1.5}
          followCamera={false}
          infiniteGrid={false}
        />
      )}
    </>
  )
}
