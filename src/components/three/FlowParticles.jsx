import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const FLOOR_ELEVATIONS = [0.45, 3.25, 5.6, 7.95, 10.3]
const FLOOR_HEIGHTS = [2.8, 2.35, 2.35, 2.35, 2.35]

function roofArchY(z) {
  const nz = z / 6.2
  return 7.75 + 0.55 * Math.cos(nz * Math.PI * 1.15) + 0.48 * nz * nz
}

function samplePolyline(points, t, outVec, outDir) {
  const segCount = points.length - 1
  if (segCount <= 0) return
  const scaled = Math.min(Math.max(t, 0), 0.9999) * segCount
  const idx = Math.floor(scaled)
  const localT = scaled - idx
  const p0 = points[idx]
  const p1 = points[idx + 1]
  outVec.set(
    p0[0] + (p1[0] - p0[0]) * localT,
    p0[1] + (p1[1] - p0[1]) * localT,
    p0[2] + (p1[2] - p0[2]) * localT
  )
  outDir.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]).normalize()
}

function buildTowerHVACPaths() {
  const paths = [{ floor: -1, points: [[-1.42, 13.3, -0.45], [-1.42, 2.2, -0.45]] }]
  for (let f = 0; f < FLOOR_ELEVATIONS.length; f++) {
    const y = FLOOR_ELEVATIONS[f] + FLOOR_HEIGHTS[f] - 0.56
    paths.push({
      floor: f,
      points: [[-1.42, y, -0.45], [-1.42, y, -2.1], [3.6, y, -2.1], [3.6, y, 2.1], [-3.6, y, 2.1]],
    })
    paths.push({
      floor: f,
      points: [[-1.42, y, -2.1], [-3.6, y, -2.1], [-3.6, y, 2.1], [0.0, y, 2.1], [0.0, y, 3.25]],
    })
  }
  return paths
}

function buildAirportHVACPaths() {
  const yRoof = roofArchY(2.4) - 0.92
  return [
    { floor: -1, points: [[-4.96, 1.2, -0.45], [-4.96, yRoof, -0.45]] },
    { floor: -1, points: [[4.24, 1.2, -0.45], [4.24, yRoof, -0.45]] },
    { floor: 0, points: [[-10.4, 2.25, -2.2], [10.4, 2.25, -2.2]] },
    { floor: 0, points: [[10.4, 2.25, 2.0], [-10.4, 2.25, 2.0]] },
    { floor: 1, points: [[-10.4, 4.78, -2.2], [10.4, 4.78, -2.2]] },
    { floor: 2, points: [[-10.8, yRoof, -2.4], [10.8, yRoof, -2.4]] },
    { floor: 2, points: [[10.8, yRoof, 2.4], [-10.8, yRoof, 2.4]] },
  ]
}

function buildTowerElectricalPaths() {
  const paths = [{ floor: -1, points: [[1.38, 1.4, 0.45], [1.38, 12.1, 0.45]] }]
  for (let f = 0; f < FLOOR_ELEVATIONS.length; f++) {
    const y = FLOOR_ELEVATIONS[f] + FLOOR_HEIGHTS[f] - 0.78
    paths.push({
      floor: f,
      points: [[1.34, y, 0.45], [4.3, y, 0.45], [4.3, y, 2.85], [-4.3, y, 2.85], [-4.3, y, -2.85], [4.3, y, -2.85]],
    })
  }
  return paths
}

function buildAirportElectricalPaths() {
  const yTop = roofArchY(1.3) - 1.18
  return [
    { floor: -1, points: [[-3.85, 0.7, 0.45], [-3.85, yTop, 0.45]] },
    { floor: -1, points: [[3.85, 0.7, 0.45], [3.85, yTop, 0.45]] },
    { floor: 0, points: [[-10.8, 1.97, -3.1], [10.8, 1.97, -3.1]] },
    { floor: 0, points: [[10.8, 1.97, 2.9], [-10.8, 1.97, 2.9]] },
    { floor: 1, points: [[-10.8, 4.5, -3.1], [10.8, 4.5, -3.1]] },
    { floor: 2, points: [[-10.8, yTop, -1.3], [10.8, yTop, -1.3]] },
    { floor: 2, points: [[10.8, yTop, 1.3], [-10.8, yTop, 1.3]] },
  ]
}

function buildTowerPlumbingPaths() {
  const paths = [
    { floor: -1, colorIndex: 0, points: [[-0.55, 1.3, -1.25], [-0.55, 12.8, -1.25]] },
    { floor: -1, colorIndex: 1, points: [[-0.15, 1.3, -1.25], [-0.15, 12.0, -1.25]] },
    { floor: -1, colorIndex: 2, points: [[0.35, 11.8, -1.25], [0.35, 0.7, -1.25]] },
  ]
  for (let f = 0; f < FLOOR_ELEVATIONS.length; f++) {
    const fy = FLOOR_ELEVATIONS[f]
    const pipeY = fy + FLOOR_HEIGHTS[f] - 0.96
    const drainY = fy + 0.34
    paths.push({ floor: f, colorIndex: 0, points: [[-0.55, pipeY, -1.25], [-3.85, pipeY, -1.25], [-3.85, pipeY, -3.45]] })
    paths.push({ floor: f, colorIndex: 0, points: [[-0.55, pipeY, -1.25], [3.65, pipeY, -1.25], [3.65, pipeY, -3.45]] })
    paths.push({ floor: f, colorIndex: 1, points: [[-0.15, pipeY + 0.09, -1.25], [-0.15, pipeY + 0.09, -1.46], [3.45, pipeY + 0.09, -1.46], [3.45, pipeY + 0.09, -3.45]] })
    paths.push({ floor: f, colorIndex: 2, points: [[-3.8, drainY + 0.18, -3.45], [-3.8, drainY + 0.12, -1.65], [0.35, drainY, -1.25]] })
  }
  return paths
}

function buildAirportPlumbingPaths() {
  const ey = roofArchY(4.6) - 0.34
  return [
    { floor: -1, colorIndex: 0, points: [[-5.25, 1.1, -0.3], [-5.25, 5.5, -0.3]] },
    { floor: -1, colorIndex: 0, points: [[5.25, 1.1, -0.3], [5.25, 5.5, -0.3]] },
    { floor: -1, colorIndex: 1, points: [[-5.03, 1.1, -0.3], [-5.03, 5.5, -0.3]] },
    { floor: -1, colorIndex: 2, points: [[-11.2, ey, 4.6], [0, ey, 4.6], [0, 0.5, 4.6]] },
    { floor: -1, colorIndex: 2, points: [[11.2, ey, -4.6], [0, ey, -4.6], [0, 0.5, -4.6]] },
    { floor: 0, colorIndex: 0, points: [[-10.2, 1.81, -0.8], [10.2, 1.81, -0.8]] },
    { floor: 0, colorIndex: 1, points: [[10.2, 1.93, -1.05], [-10.2, 1.93, -1.05]] },
    { floor: 1, colorIndex: 0, points: [[-10.2, 4.36, -0.8], [10.2, 4.36, -0.8]] },
    { floor: 1, colorIndex: 1, points: [[10.2, 4.48, -1.05], [-10.2, 4.48, -1.05]] },
  ]
}

function buildTowerFirePaths() {
  const paths = [{ floor: -1, points: [[1.36, 1.3, -0.58], [1.36, 12.2, -0.58]] }]
  for (let f = 0; f < FLOOR_ELEVATIONS.length; f++) {
    const y = FLOOR_ELEVATIONS[f] + FLOOR_HEIGHTS[f] - 0.68
    paths.push({ floor: f, points: [[1.36, y, -0.58], [2.65, y, -0.58], [2.65, y, 3.1], [-4.55, y, 3.1]] })
    paths.push({ floor: f, points: [[1.36, y, -0.58], [2.65, y, -0.58], [2.65, y, -3.1], [-4.55, y, -3.1]] })
  }
  return paths
}

function buildAirportFirePaths() {
  const yCenter = roofArchY(0) - 0.74
  const yMid = roofArchY(1.8) - 0.74
  return [
    { floor: -1, points: [[-4.1, 1.1, 0.8], [-4.1, roofArchY(0.8) - 0.72, 0.8]] },
    { floor: -1, points: [[4.1, 1.1, 0.8], [4.1, roofArchY(0.8) - 0.72, 0.8]] },
    { floor: 0, points: [[-11.0, 2.11, -1.4], [11.0, 2.11, -1.4]] },
    { floor: 0, points: [[11.0, 2.11, 1.4], [-11.0, 2.11, 1.4]] },
    { floor: 1, points: [[-11.0, 4.64, -1.4], [11.0, 4.64, -1.4]] },
    { floor: 2, points: [[-11.0, yCenter, 0], [11.0, yCenter, 0]] },
    { floor: 2, points: [[-11.0, yMid, 1.8], [11.0, yMid, 1.8]] },
    { floor: 2, points: [[11.0, yMid, -1.8], [-11.0, yMid, -1.8]] },
  ]
}

function ParticleStream({
  paths,
  particlesPerPath = 10,
  color = '#00E5FF',
  palette = null,
  speed = 0.24,
  scale = [0.06, 0.24, 0.06],
  stateRef,
  visibilityKey,
  mepOffsetY = 0,
  reducedMotion = false,
}) {
  const meshRef = useRef()
  const matRef = useRef()

  const items = useMemo(() => {
    const arr = []
    paths.forEach((p, pathIdx) => {
      for (let i = 0; i < particlesPerPath; i++) {
        arr.push({
          path: p,
          phase: (i / particlesPerPath + ((pathIdx * 0.17) % 1)) % 1,
        })
      }
    })
    return arr
  }, [paths, particlesPerPath])

  const dummy = useMemo(() => new THREE.Object3D(), [])
  const pos = useMemo(() => new THREE.Vector3(), [])
  const dir = useMemo(() => new THREE.Vector3(), [])
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  const quat = useMemo(() => new THREE.Quaternion(), [])
  const colorInitRef = useRef(false)

  useFrame((state) => {
    const mesh = meshRef.current
    if (!mesh) return

    const s = stateRef?.current
    const vis = s ? s[visibilityKey] ?? 0 : 1
    if (vis < 0.04) {
      mesh.visible = false
      return
    }
    mesh.visible = true

    if (palette && !colorInitRef.current) {
      const c = new THREE.Color()
      items.forEach((it, i) => {
        c.set(palette[it.path.colorIndex ?? 0])
        mesh.setColorAt(i, c)
      })
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      colorInitRef.current = true
    }

    if (matRef.current) {
      matRef.current.opacity = Math.min(1, vis * 0.95)
    }

    const tClock = reducedMotion ? 0.25 : state.clock.elapsedTime * speed
    const explodeY = s?.explodeY ?? 0
    const explodeMEP = s?.explodeMEP ?? 0

    for (let i = 0; i < items.length; i++) {
      const it = items[i]
      const t = (it.phase + tClock) % 1
      samplePolyline(it.path.points, t, pos, dir)

      const floorIdx = it.path.floor
      if (floorIdx >= 0) {
        pos.y += floorIdx * explodeY * 0.92 + explodeMEP * mepOffsetY
      }

      dummy.position.copy(pos)
      if (dir.lengthSq() > 0.0001) {
        quat.setFromUnitVectors(up, dir)
        dummy.quaternion.copy(quat)
      }
      const pulse = 0.78 + 0.32 * Math.sin(t * Math.PI * 2 + i)
      dummy.scale.set(scale[0] * pulse, scale[1], scale[2] * pulse)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[null, null, items.length]} frustumCulled={false}>
      <capsuleGeometry args={[0.5, 1.0, 4, 6]} />
      <meshBasicMaterial
        ref={matRef}
        color={palette ? '#ffffff' : color}
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </instancedMesh>
  )
}

function buildHospitalHVACPaths() {
  const fY = [0.35, 3.05, 5.65, 8.0, 10.35]
  const fH = [2.7, 2.6, 2.35, 2.35, 2.35]
  const paths = [{ floor: -1, points: [[-1.6, 13.3, -0.45], [-1.6, 2.1, -0.45]] }]
  for (let f = 0; f < 5; f++) {
    const y = fY[f] + fH[f] - 0.54
    const sx = (f < 2 ? 7.8 : 6.0) - 1.1
    const cz = (f < 2 ? 4.6 : 3.5) - 1.55
    paths.push({ floor: f, points: [[-1.6, y, -0.45], [-1.6, y, -cz], [sx, y, -cz], [sx, y, cz], [-sx, y, cz]] })
  }
  return paths
}

function buildHospitalElectricalPaths() {
  const fY = [0.35, 3.05, 5.65, 8.0, 10.35]
  const fH = [2.7, 2.6, 2.35, 2.35, 2.35]
  const paths = [{ floor: -1, points: [[1.62, 1.6, 0.45], [1.62, 12.2, 0.45]] }]
  for (let f = 0; f < 5; f++) {
    const y = fY[f] + fH[f] - 0.78
    const sx = (f < 2 ? 7.8 : 6.0) - 0.9
    const sz = (f < 2 ? 4.6 : 3.5) - 1.0
    paths.push({ floor: f, points: [[1.62, y, 0.45], [sx, y, 0.45], [sx, y, sz], [-sx, y, sz], [-sx, y, -sz], [sx, y, -sz]] })
  }
  return paths
}

function buildHospitalPlumbingPaths() {
  const fY = [0.35, 3.05, 5.65, 8.0, 10.35]
  const fH = [2.7, 2.6, 2.35, 2.35, 2.35]
  const paths = [
    { floor: -1, colorIndex: 0, points: [[-0.6, 1.2, -1.55], [-0.6, 12.2, -1.55]] },
    { floor: -1, colorIndex: 1, points: [[-0.2, 1.2, -1.55], [-0.2, 12.2, -1.55]] },
    { floor: -1, colorIndex: 2, points: [[0.35, 12.2, -1.55], [0.35, 0.7, -1.55]] },
  ]
  for (let f = 0; f < 5; f++) {
    const py = fY[f] + fH[f] - 0.94
    const sx = (f < 2 ? 7.8 : 6.0) - 1.2
    paths.push({ floor: f, colorIndex: 0, points: [[-0.6, py, -1.55], [-sx, py, -1.55]] })
    paths.push({ floor: f, colorIndex: 0, points: [[-0.6, py, -1.55], [sx, py, -1.55]] })
    paths.push({ floor: f, colorIndex: 1, points: [[-0.2, py + 0.1, -1.78], [sx, py + 0.1, -1.78]] })
  }
  return paths
}

function buildHospitalFirePaths() {
  const fY = [0.35, 3.05, 5.65, 8.0, 10.35]
  const fH = [2.7, 2.6, 2.35, 2.35, 2.35]
  const paths = [{ floor: -1, points: [[1.6, 1.2, -0.7], [1.6, 12.2, -0.7]] }]
  for (let f = 0; f < 5; f++) {
    const y = fY[f] + fH[f] - 0.66
    const sx = (f < 2 ? 7.8 : 6.0) - 0.7
    const sz = (f < 2 ? 4.6 : 3.5) - 0.8
    paths.push({ floor: f, points: [[1.6, y, -0.7], [3.0, y, -0.7], [3.0, y, sz], [-sx, y, sz]] })
    paths.push({ floor: f, points: [[1.6, y, -0.7], [3.0, y, -0.7], [3.0, y, -sz], [-sx, y, -sz]] })
  }
  return paths
}

function buildDataCenterHVACPaths() {
  return [
    { floor: 1, points: [[-8.6, 5.45, -2.15], [3.85, 5.45, -2.15], [3.85, 5.45, 0.65]] },
    { floor: 1, points: [[-8.6, 5.45, 0.65], [3.85, 5.45, 0.65]] },
    { floor: 1, points: [[-8.6, 5.45, 3.45], [3.85, 5.45, 3.45], [3.85, 5.45, 0.65]] },
    { floor: -1, points: [[4.35, 0.72, -2.15], [-8.5, 0.72, -2.15]] },
    { floor: -1, points: [[4.35, 0.72, 0.65], [-8.5, 0.72, 0.65]] },
    { floor: -1, points: [[4.35, 0.72, 3.45], [-8.5, 0.72, 3.45]] },
  ]
}

function buildDataCenterElectricalPaths() {
  return [
    { floor: -1, points: [[9.5, 2.8, -3.4], [3.15, 4.35, -3.4], [3.15, 4.35, 4.1]] },
    { floor: 1, points: [[3.15, 4.35, -2.8], [-9.2, 4.35, -2.8]] },
    { floor: 1, points: [[3.15, 4.35, -1.5], [-9.2, 4.35, -1.5]] },
    { floor: 1, points: [[3.15, 4.35, 0.0], [-9.2, 4.35, 0.0]] },
    { floor: 1, points: [[3.15, 4.35, 1.3], [-9.2, 4.35, 1.3]] },
    { floor: 1, points: [[3.15, 4.35, 2.8], [-9.2, 4.35, 2.8]] },
    { floor: 1, points: [[3.15, 4.35, 4.1], [-9.2, 4.35, 4.1]] },
  ]
}

function buildDataCenterPlumbingPaths() {
  return [
    { floor: -1, colorIndex: 0, points: [[-9.6, 3.6, -6.9], [4.6, 3.6, -6.9]] },
    { floor: -1, colorIndex: 1, points: [[4.6, 4.15, -6.9], [-9.6, 4.15, -6.9]] },
    { floor: -1, colorIndex: 2, points: [[-9.6, 3.05, -6.9], [4.6, 3.05, -6.9]] },
    { floor: 1, colorIndex: 0, points: [[-9.2, 3.6, -4.0], [4.2, 3.6, -4.0], [4.2, 3.6, 4.8]] },
    { floor: 1, colorIndex: 1, points: [[4.2, 4.05, 4.8], [4.2, 4.05, -4.0], [-9.2, 4.05, -4.0]] },
    { floor: 1, colorIndex: 2, points: [[-9.2, 3.18, -4.0], [4.2, 3.18, -4.0], [4.2, 3.18, 4.8]] },
    { floor: 1, colorIndex: 0, points: [[4.2, 0.72, -2.33], [-9.0, 0.72, -2.33]] },
    { floor: 1, colorIndex: 1, points: [[-9.0, 0.72, 0.83], [4.2, 0.72, 0.83]] },
  ]
}

function buildDataCenterFirePaths() {
  return [
    { floor: -1, points: [[-9.85, 2.25, -1.0], [-9.85, 6.05, -1.0]] },
    { floor: 1, points: [[-9.85, 6.05, -3.4], [4.6, 6.05, -3.4]] },
    { floor: 1, points: [[-9.85, 6.05, 0.2], [4.6, 6.05, 0.2]] },
    { floor: 1, points: [[-9.85, 6.05, 3.8], [4.6, 6.05, 3.8]] },
  ]
}

export function MEPFlowParticles({ stateRef, reducedMotion = false, buildingType = 'tower' }) {
  const hvacPaths = useMemo(
    () =>
      buildingType === 'airport'
        ? buildAirportHVACPaths()
        : buildingType === 'hospital'
          ? buildHospitalHVACPaths()
          : buildingType === 'datacenter'
            ? buildDataCenterHVACPaths()
            : buildTowerHVACPaths(),
    [buildingType]
  )
  const elecPaths = useMemo(
    () =>
      buildingType === 'airport'
        ? buildAirportElectricalPaths()
        : buildingType === 'hospital'
          ? buildHospitalElectricalPaths()
          : buildingType === 'datacenter'
            ? buildDataCenterElectricalPaths()
            : buildTowerElectricalPaths(),
    [buildingType]
  )
  const plumbPaths = useMemo(
    () =>
      buildingType === 'airport'
        ? buildAirportPlumbingPaths()
        : buildingType === 'hospital'
          ? buildHospitalPlumbingPaths()
          : buildingType === 'datacenter'
            ? buildDataCenterPlumbingPaths()
            : buildTowerPlumbingPaths(),
    [buildingType]
  )
  const firePaths = useMemo(
    () =>
      buildingType === 'airport'
        ? buildAirportFirePaths()
        : buildingType === 'hospital'
          ? buildHospitalFirePaths()
          : buildingType === 'datacenter'
            ? buildDataCenterFirePaths()
            : buildTowerFirePaths(),
    [buildingType]
  )

  return (
    <group name="MEP_FlowParticles">
      <ParticleStream
        paths={hvacPaths}
        particlesPerPath={12}
        color="#38F2FF"
        speed={0.28}
        scale={[0.08, 0.38, 0.08]}
        stateRef={stateRef}
        visibilityKey="hvacFlow"
        mepOffsetY={0.26}
        reducedMotion={reducedMotion}
      />
      <ParticleStream
        paths={elecPaths}
        particlesPerPath={14}
        color="#FDE047"
        speed={0.4}
        scale={[0.06, 0.35, 0.06]}
        stateRef={stateRef}
        visibilityKey="elecFlow"
        mepOffsetY={-0.14}
        reducedMotion={reducedMotion}
      />
      <ParticleStream
        paths={plumbPaths}
        particlesPerPath={9}
        palette={['#60A5FA', '#FB923C', '#34D399']}
        speed={0.24}
        scale={[0.065, 0.25, 0.065]}
        stateRef={stateRef}
        visibilityKey="plumbFlow"
        mepOffsetY={-0.28}
        reducedMotion={reducedMotion}
      />
      <ParticleStream
        paths={firePaths}
        particlesPerPath={10}
        color="#FF4D4D"
        speed={0.3}
        scale={[0.06, 0.26, 0.06]}
        stateRef={stateRef}
        visibilityKey="fireFlow"
        mepOffsetY={0.08}
        reducedMotion={reducedMotion}
      />
    </group>
  )
}
