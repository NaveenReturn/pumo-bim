import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { MEPFlowParticles } from './FlowParticles'

export const MODEL_URLS = {
  tower: '/models/stratum-bim-tower.glb',
  airport: '/models/airport-terminal-bim.glb',
  hospital: '/models/hospital-medical-bim.glb',
  mall: '/models/shopping-mall-bim.glb',
  residential: '/models/residential-tower-bim.glb',
  industrial: '/models/industrial-fab-bim.glb',
  office: '/models/office-diagrid-bim.glb',
  datacenter: '/models/google-datacenter-bim.glb',
}

useGLTF.preload(MODEL_URLS.tower)
useGLTF.preload(MODEL_URLS.hospital)
useGLTF.preload(MODEL_URLS.airport)
useGLTF.preload(MODEL_URLS.datacenter)

const edgesGeometryCache = new Map()

function getCachedEdges(geometry) {
  if (!edgesGeometryCache.has(geometry.uuid)) {
    edgesGeometryCache.set(geometry.uuid, new THREE.EdgesGeometry(geometry, 28))
  }
  return edgesGeometryCache.get(geometry.uuid)
}

function cloneSceneWithUniqueMaterials(sourceScene) {
  const clone = sourceScene.clone(true)
  const matCache = new Map()

  clone.traverse((node) => {
    if (node.isMesh && node.material) {
      if (Array.isArray(node.material)) {
        node.material = node.material.map((m) => {
          if (!matCache.has(m.uuid)) {
            const c = m.clone()
            c.userData.baseOpacity = c.opacity
            c.userData.baseEmissiveIntensity = c.emissiveIntensity ?? 0.3
            matCache.set(m.uuid, c)
          }
          return matCache.get(m.uuid)
        })
      } else {
        const m = node.material
        if (!matCache.has(m.uuid)) {
          const c = m.clone()
          c.userData.baseOpacity = c.opacity
          c.userData.baseEmissiveIntensity = c.emissiveIntensity ?? 0.3
          matCache.set(m.uuid, c)
        }
        node.material = matCache.get(m.uuid)
      }
    }
  })
  return clone
}

/**
 * Supports both the International Airport Terminal (`buildingType="airport"`)
 * and the Commercial High-Rise Tower (`buildingType="tower"`) GLB models with
 * full layer dissolution, wireframe overlay, and exploded-view coordination.
 */
export function BIMTowerModel({
  stateRef,
  buildingType = 'tower',
  showParticles = true,
  reducedMotion = false,
  isDark = true,
  scale = 1,
  position = [0, 0, 0],
}) {
  const modelUrl = MODEL_URLS[buildingType] || MODEL_URLS.tower
  const { scene: gltfScene } = useGLTF(modelUrl)
  const groupRef = useRef()

  const { clonedScene, nodes, wireframeMat } = useMemo(() => {
    const cloned = cloneSceneWithUniqueMaterials(gltfScene)

    const facade = cloned.getObjectByName('ExteriorFacade')
    const structure = cloned.getObjectByName('StructuralFrame')
    const hvac = cloned.getObjectByName('HVAC_System')
    const elec = cloned.getObjectByName('Electrical_System')
    const plumb = cloned.getObjectByName('Plumbing_System')
    const fire = cloned.getObjectByName('Fire_System')
    const plinth = cloned.getObjectByName('SitePlinth')

    const structFloors = []
    const hvacFloors = []
    const elecFloors = []
    const plumbFloors = []
    const fireFloors = []

    for (let f = 0; f < 5; f++) {
      structFloors.push(cloned.getObjectByName(`Struct_Floor_${f}`))
      hvacFloors.push(cloned.getObjectByName(`HVAC_Floor_${f}`))
      elecFloors.push(cloned.getObjectByName(`Elec_Floor_${f}`))
      plumbFloors.push(cloned.getObjectByName(`Plumb_Floor_${f}`))
      fireFloors.push(cloned.getObjectByName(`Fire_Floor_${f}`))
    }

    const structRoof = cloned.getObjectByName('Struct_RoofSlab')
    const hvacPenthouse = cloned.getObjectByName('HVAC_Penthouse')

    const wfMat = new THREE.LineBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const wireTargets = [structure, facade].filter(Boolean)
    wireTargets.forEach((grp) => {
      grp.traverse((child) => {
        if (child.isMesh && child.geometry) {
          if (
            child.name === 'Facade_Glass' ||
            child.name === 'Facade_InteriorGlow' ||
            child.name === 'Airport_Skylight'
          ) {
            return
          }
          const edges = getCachedEdges(child.geometry)
          const lines = new THREE.LineSegments(edges, wfMat)
          lines.name = `${child.name}_Wireframe`
          lines.raycast = () => {}
          child.add(lines)
        }
      })
    })

    const collectMeshes = (obj) => {
      const list = []
      if (!obj) return list
      obj.traverse((c) => {
        if (c.isMesh) list.push(c)
      })
      return list
    }

    return {
      clonedScene: cloned,
      wireframeMat: wfMat,
      nodes: {
        facade,
        structure,
        hvac,
        elec,
        plumb,
        fire,
        plinth,
        structFloors,
        hvacFloors,
        elecFloors,
        plumbFloors,
        fireFloors,
        structRoof,
        hvacPenthouse,
        facadeMeshes: collectMeshes(facade),
        structMeshes: collectMeshes(structure),
        hvacMeshes: collectMeshes(hvac),
        elecMeshes: collectMeshes(elec),
        plumbMeshes: collectMeshes(plumb),
        fireMeshes: collectMeshes(fire),
      },
    }
  }, [gltfScene])

  useFrame((_, delta) => {
    const s = stateRef?.current
    if (!s || !groupRef.current) return

    const damp = Math.min(1, delta * 9)

    const facadeOp = s.facadeOpacity ?? 1
    if (nodes.facade) {
      nodes.facade.visible = facadeOp > 0.015
      for (const mesh of nodes.facadeMeshes) {
        const mat = mesh.material
        const targetOp = (mat.userData.baseOpacity ?? 1) * facadeOp
        mat.transparent = targetOp < 0.99
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOp, damp)
        mat.depthWrite = targetOp > 0.55
      }
    }

    const wfOp = s.wireframeOpacity ?? 0
    wireframeMat.color.setHex(isDark ? 0x00e5ff : 0x0284c7)
    wireframeMat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending
    wireframeMat.opacity = THREE.MathUtils.lerp(wireframeMat.opacity, isDark ? wfOp : wfOp * 0.85, damp)
    wireframeMat.visible = wireframeMat.opacity > 0.01

    const structOp = s.structureOpacity ?? 1
    if (nodes.structure) {
      nodes.structure.visible = structOp > 0.02
      for (const mesh of nodes.structMeshes) {
        const mat = mesh.material
        const isSlab = mesh.name.includes('Slab') || mesh.name.includes('Core')
        const targetOp = isSlab ? structOp * (s.slabOpacity ?? 1) : structOp
        mat.transparent = targetOp < 0.96
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOp, damp)
        mat.depthWrite = targetOp > 0.5
      }
    }

    const applySystem = (grp, meshes, vis, glow = 1) => {
      if (!grp) return
      grp.visible = vis > 0.02
      for (const mesh of meshes) {
        const mat = mesh.material
        const targetOp = (mat.userData.baseOpacity ?? 1) * vis
        mat.transparent = targetOp < 0.98
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOp, damp)
        mat.depthWrite = targetOp > 0.4
        if (mat.emissiveIntensity !== undefined) {
          const baseE = mat.userData.baseEmissiveIntensity ?? 0.35
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, baseE * glow, damp)
        }
      }
    }

    applySystem(nodes.hvac, nodes.hvacMeshes, s.hvacOpacity ?? 1, s.hvacGlow ?? 1)
    applySystem(nodes.elec, nodes.elecMeshes, s.elecOpacity ?? 1, s.elecGlow ?? 1)
    applySystem(nodes.plumb, nodes.plumbMeshes, s.plumbOpacity ?? 1, s.plumbGlow ?? 1)
    applySystem(nodes.fire, nodes.fireMeshes, s.fireOpacity ?? 1, s.fireGlow ?? 1)

    const explodeY = s.explodeY ?? 0
    const explodeMEP = s.explodeMEP ?? 0
    const floorStep = buildingType === 'airport' ? 1.15 : 0.92

    for (let f = 0; f < 5; f++) {
      const floorLift = f * explodeY * floorStep
      if (nodes.structFloors[f]) {
        nodes.structFloors[f].position.y = THREE.MathUtils.lerp(
          nodes.structFloors[f].position.y,
          floorLift,
          damp
        )
      }
      if (nodes.hvacFloors[f]) {
        nodes.hvacFloors[f].position.y = THREE.MathUtils.lerp(
          nodes.hvacFloors[f].position.y,
          floorLift + explodeMEP * 0.28,
          damp
        )
      }
      if (nodes.fireFloors[f]) {
        nodes.fireFloors[f].position.y = THREE.MathUtils.lerp(
          nodes.fireFloors[f].position.y,
          floorLift + explodeMEP * 0.1,
          damp
        )
      }
      if (nodes.elecFloors[f]) {
        nodes.elecFloors[f].position.y = THREE.MathUtils.lerp(
          nodes.elecFloors[f].position.y,
          floorLift - explodeMEP * 0.16,
          damp
        )
      }
      if (nodes.plumbFloors[f]) {
        nodes.plumbFloors[f].position.y = THREE.MathUtils.lerp(
          nodes.plumbFloors[f].position.y,
          floorLift - explodeMEP * 0.3,
          damp
        )
      }
    }

    const roofLift = (buildingType === 'airport' ? 3.2 : 5.0) * explodeY * floorStep
    if (nodes.structRoof) {
      nodes.structRoof.position.y = THREE.MathUtils.lerp(nodes.structRoof.position.y, roofLift, damp)
    }
    if (nodes.hvacPenthouse && buildingType === 'tower') {
      nodes.hvacPenthouse.position.y = THREE.MathUtils.lerp(
        nodes.hvacPenthouse.position.y,
        roofLift * 0.45,
        damp
      )
    }

    if (s.autoRotate && !reducedMotion) {
      groupRef.current.rotation.y += delta * (s.rotateSpeed ?? 0.12)
    } else if (s.targetRotationY !== undefined) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        s.targetRotationY,
        damp * 0.75
      )
    }
  })

  return (
    <group ref={groupRef} scale={scale} position={position}>
      <primitive object={clonedScene} />
      {showParticles && (
        <MEPFlowParticles
          stateRef={stateRef}
          reducedMotion={reducedMotion}
          buildingType={buildingType}
        />
      )}
    </group>
  )
}
