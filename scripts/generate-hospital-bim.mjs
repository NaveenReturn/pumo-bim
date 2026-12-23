import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class NodeFileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf
        if (this.onloadend) this.onloadend()
        else if (this.onload) this.onload({ target: this })
      })
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        const b64 = Buffer.from(buf).toString('base64')
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`
        if (this.onloadend) this.onloadend()
        else if (this.onload) this.onload({ target: this })
      })
    }
  }
}

// ============================================================================
// MODERN HOSPITAL & SURGICAL MEDICAL CENTER — ARCHITECTURAL DIMENSIONS (meters)
// - Ground + Level 1 Diagnostic & Surgical Podium: 16.0m wide (X: -8..8) x 9.6m deep (Z: -4.8..4.8)
// - Upper 3 Patient Ward Floors (Levels 2, 3, 4): 12.4m wide (X: -6.2..6.2) x 7.4m deep (Z: -3.7..3.7)
// - Elevated Rooftop Medical Helipad ('H') on West Roof Wing at Y = 14.2m
// - Cantilevered Emergency Ambulance Bay Canopy (+Z) with Medical Red Cross Emblem & 2 Ambulances
// - 5 Floors matching Struct_Floor_0..4, HVAC_Floor_0..4, Elec_Floor_0..4, Plumb_Floor_0..4, Fire_Floor_0..4
// ============================================================================
const FLOOR_Y = [0.35, 3.05, 5.65, 8.0, 10.35]
const FLOOR_H = [2.7, 2.6, 2.35, 2.35, 2.35]
const ROOF_Y = 12.7

function floorHalfW(f) {
  return f < 2 ? 7.8 : 6.0
}
function floorHalfD(f) {
  return f < 2 ? 4.6 : 3.5
}

function normalizeForMerge(geom) {
  let g = geom.index ? geom.toNonIndexed() : geom.clone()
  if (!g.attributes.normal) g.computeVertexNormals()
  for (const key of Object.keys(g.attributes)) {
    if (key !== 'position' && key !== 'normal') g.deleteAttribute(key)
  }
  return g
}

function addBox(bucket, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d)
  if (rx || ry || rz) {
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)))
  }
  g.translate(x, y, z)
  bucket.push(normalizeForMerge(g))
}

function addCylinder(bucket, rTop, rBot, len, segs, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.CylinderGeometry(rTop, rBot, len, segs)
  if (rx || ry || rz) {
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)))
  }
  g.translate(x, y, z)
  bucket.push(normalizeForMerge(g))
}

function addTube(bucket, p1, p2, radius, segs = 10) {
  const v1 = new THREE.Vector3(...p1)
  const v2 = new THREE.Vector3(...p2)
  const dir = new THREE.Vector3().subVectors(v2, v1)
  const len = dir.length()
  if (len < 0.005) return
  const g = new THREE.CylinderGeometry(radius, radius, len, segs)
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
  const mid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5)
  g.applyMatrix4(new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1)))
  bucket.push(normalizeForMerge(g))
}

function addWideFlange(bucket, fw, depth, wt, ft, length, x, y, z, rx = 0, ry = 0, rz = 0) {
  const hw = fw / 2
  const hd = depth / 2
  const hwt = wt / 2
  const shape = new THREE.Shape()
  shape.moveTo(-hw, -hd)
  shape.lineTo(hw, -hd)
  shape.lineTo(hw, -hd + ft)
  shape.lineTo(hwt, -hd + ft)
  shape.lineTo(hwt, hd - ft)
  shape.lineTo(hw, hd - ft)
  shape.lineTo(hw, hd)
  shape.lineTo(-hw, hd)
  shape.lineTo(-hw, hd - ft)
  shape.lineTo(-hwt, hd - ft)
  shape.lineTo(-hwt, -hd + ft)
  shape.lineTo(-hw, -hd + ft)
  shape.closePath()
  const g = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false, steps: 1 })
  g.translate(0, 0, -length / 2)
  g.rotateX(Math.PI / 2)
  if (rx || ry || rz) {
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)))
  }
  g.translate(x, y, z)
  bucket.push(normalizeForMerge(g))
}

function addFlangedDuct(bucket, flangeBucket, p1, p2, width, height) {
  const v1 = new THREE.Vector3(...p1)
  const v2 = new THREE.Vector3(...p2)
  const dir = new THREE.Vector3().subVectors(v2, v1)
  const len = dir.length()
  if (len < 0.05) return
  const mid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5)
  const alongX = Math.abs(dir.x) >= Math.abs(dir.z)
  if (alongX) {
    addBox(bucket, len, height, width, mid.x, mid.y, mid.z)
    const steps = Math.max(2, Math.floor(len / 1.3))
    for (let i = 0; i <= steps; i++) {
      addBox(flangeBucket, 0.045, height + 0.055, width + 0.055, THREE.MathUtils.lerp(v1.x, v2.x, i / steps), mid.y, mid.z)
    }
  } else {
    addBox(bucket, width, height, len, mid.x, mid.y, mid.z)
    const steps = Math.max(2, Math.floor(len / 1.3))
    for (let i = 0; i <= steps; i++) {
      addBox(flangeBucket, width + 0.055, height + 0.055, 0.045, mid.x, mid.y, THREE.MathUtils.lerp(v1.z, v2.z, i / steps))
    }
  }
}

function addLadderTray(railBucket, cableBucket, p1, p2, trayWidth = 0.32) {
  const v1 = new THREE.Vector3(...p1)
  const v2 = new THREE.Vector3(...p2)
  const dir = new THREE.Vector3().subVectors(v2, v1)
  const len = dir.length()
  if (len < 0.1) return
  const mid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5)
  const alongX = Math.abs(dir.x) >= Math.abs(dir.z)
  const hw = trayWidth / 2
  if (alongX) {
    addBox(railBucket, len, 0.06, 0.018, mid.x, mid.y, mid.z - hw)
    addBox(railBucket, len, 0.06, 0.018, mid.x, mid.y, mid.z + hw)
    const rungs = Math.max(2, Math.floor(len / 0.4))
    for (let i = 0; i <= rungs; i++) {
      addBox(railBucket, 0.022, 0.015, trayWidth, THREE.MathUtils.lerp(v1.x, v2.x, i / rungs), mid.y - 0.022, mid.z)
    }
    for (const off of [-0.075, 0, 0.075]) {
      addTube(cableBucket, [v1.x, mid.y + 0.01, mid.z + off], [v2.x, mid.y + 0.01, mid.z + off], 0.02, 6)
    }
  } else {
    addBox(railBucket, 0.018, 0.06, len, mid.x - hw, mid.y, mid.z)
    addBox(railBucket, 0.018, 0.06, len, mid.x + hw, mid.y, mid.z)
    const rungs = Math.max(2, Math.floor(len / 0.4))
    for (let i = 0; i <= rungs; i++) {
      addBox(railBucket, trayWidth, 0.015, 0.022, mid.x, mid.y - 0.022, THREE.MathUtils.lerp(v1.z, v2.z, i / rungs))
    }
    for (const off of [-0.075, 0, 0.075]) {
      addTube(cableBucket, [mid.x + off, mid.y + 0.01, v1.z], [mid.x + off, mid.y + 0.01, v2.z], 0.02, 6)
    }
  }
}

function addValve(bodyBucket, wheelBucket, x, y, z, r = 0.065) {
  addCylinder(bodyBucket, r * 1.4, r * 1.4, 0.04, 10, x, y, z, 0, 0, Math.PI / 2)
  addCylinder(bodyBucket, r * 0.5, r * 0.5, 0.14, 8, x, y + 0.08, z)
  const torus = new THREE.TorusGeometry(r * 1.15, 0.014, 6, 12)
  torus.rotateX(Math.PI / 2)
  torus.translate(x, y + 0.15, z)
  wheelBucket.push(normalizeForMerge(torus))
}

function addSprinklerHead(brassBucket, x, y, z) {
  addCylinder(brassBucket, 0.036, 0.028, 0.018, 8, x, y, z)
  addCylinder(brassBucket, 0.013, 0.016, 0.05, 6, x, y - 0.032, z)
  addCylinder(brassBucket, 0.032, 0.032, 0.008, 8, x, y - 0.062, z)
}

function addMedicalCross(bucket, x, y, z, size = 0.95, thickness = 0.1, rotY = 0) {
  const armW = size * 0.3
  addBox(bucket, size, armW, thickness, x, y, z, 0, rotY, 0)
  addBox(bucket, armW, size, thickness, x, y, z, 0, rotY, 0)
}

function addAmbulance(bodyBucket, redBucket, darkBucket, x, baseY, z, yaw = 0) {
  const bBody = []
  const bRed = []
  const bDark = []
  // Box medical cabin + forward van cab
  addBox(bBody, 1.15, 1.02, 1.85, 0, 0.72, -0.25)
  addBox(bBody, 1.05, 0.74, 0.88, 0, 0.58, 1.08)
  addBox(bDark, 0.96, 0.34, 0.06, 0, 0.76, 1.51, -0.25, 0, 0) // windshield
  // Red emergency stripe + roof lightbar
  addBox(bRed, 1.18, 0.16, 1.86, 0, 0.62, -0.25)
  addBox(bRed, 0.72, 0.1, 0.16, 0, 1.28, 0.58)
  // 4 wheels
  for (const wx of [-0.56, 0.56]) {
    for (const wz of [-0.72, 1.02]) {
      addCylinder(bDark, 0.22, 0.22, 0.16, 10, wx, 0.22, wz, 0, 0, Math.PI / 2)
    }
  }
  const mat = new THREE.Matrix4().compose(
    new THREE.Vector3(x, baseY, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)),
    new THREE.Vector3(1, 1, 1)
  )
  bBody.forEach((g) => {
    g.applyMatrix4(mat)
    bodyBucket.push(g)
  })
  bRed.forEach((g) => {
    g.applyMatrix4(mat)
    redBucket.push(g)
  })
  bDark.forEach((g) => {
    g.applyMatrix4(mat)
    darkBucket.push(g)
  })
}

function finalizeMesh(name, bucket, material) {
  if (!bucket.length) return null
  const merged = mergeGeometries(bucket, false)
  if (!merged) return null
  const indexed = mergeVertices(merged, 1e-4)
  indexed.computeBoundingSphere()
  const mesh = new THREE.Mesh(indexed, material)
  mesh.name = name
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

// ============================================================================
// REALISTIC HOSPITAL ARCHITECTURAL & MEP MATERIALS
// ============================================================================
const MAT = {
  plazaBase: new THREE.MeshStandardMaterial({
    name: 'Mat_HospitalPlaza',
    color: 0x202938,
    roughness: 0.84,
    metalness: 0.1,
  }),
  claddingWhite: new THREE.MeshStandardMaterial({
    name: 'Mat_ClinicalWhite',
    color: 0xdce6f2,
    roughness: 0.34,
    metalness: 0.35,
    transparent: true,
    opacity: 0.94,
  }),
  curtainGlass: new THREE.MeshPhysicalMaterial({
    name: 'Mat_ClinicalGlass',
    color: 0x2b5882,
    emissive: 0x0b2540,
    emissiveIntensity: 0.45,
    roughness: 0.1,
    metalness: 0.3,
    transparent: true,
    opacity: 0.54,
    ior: 1.5,
  }),
  mullionAlum: new THREE.MeshStandardMaterial({
    name: 'Mat_HospitalMullion',
    color: 0x627894,
    roughness: 0.3,
    metalness: 0.85,
    transparent: true,
    opacity: 1.0,
  }),
  interiorGlow: new THREE.MeshStandardMaterial({
    name: 'Mat_HospitalGlow',
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.85,
    roughness: 0.3,
    metalness: 0.1,
    transparent: true,
    opacity: 0.52,
  }),
  medicalRed: new THREE.MeshStandardMaterial({
    name: 'Mat_MedicalCrossRed',
    color: 0xef4444,
    emissive: 0xb91c1c,
    emissiveIntensity: 1.15,
    roughness: 0.25,
    metalness: 0.25,
    transparent: true,
    opacity: 1.0,
  }),
  helipadDeck: new THREE.MeshStandardMaterial({
    name: 'Mat_HelipadDeck',
    color: 0x293548,
    roughness: 0.65,
    metalness: 0.35,
    transparent: true,
    opacity: 0.96,
  }),
  helipadAccent: new THREE.MeshStandardMaterial({
    name: 'Mat_HelipadAccent',
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.25,
    roughness: 0.25,
    metalness: 0.2,
    transparent: true,
    opacity: 1.0,
  }),
  ambulanceDark: new THREE.MeshStandardMaterial({
    name: 'Mat_AmbulanceDark',
    color: 0x1e293b,
    roughness: 0.4,
    metalness: 0.6,
  }),
  structuralSteel: new THREE.MeshStandardMaterial({
    name: 'Mat_StructuralSteel',
    color: 0x8299b5,
    roughness: 0.32,
    metalness: 0.86,
  }),
  concreteSlab: new THREE.MeshStandardMaterial({
    name: 'Mat_ConcreteSlab',
    color: 0x415066,
    roughness: 0.78,
    metalness: 0.14,
    transparent: true,
    opacity: 0.94,
  }),
  hvacSupply: new THREE.MeshStandardMaterial({
    name: 'Mat_HVAC_Supply',
    color: 0x00d8ff,
    emissive: 0x044357,
    emissiveIntensity: 0.42,
    roughness: 0.26,
    metalness: 0.84,
  }),
  hvacReturn: new THREE.MeshStandardMaterial({
    name: 'Mat_HVAC_Return',
    color: 0x2f79cc,
    emissive: 0x08264f,
    emissiveIntensity: 0.3,
    roughness: 0.32,
    metalness: 0.78,
  }),
  hvacFlange: new THREE.MeshStandardMaterial({
    name: 'Mat_HVAC_Flange',
    color: 0xb3e6f5,
    roughness: 0.24,
    metalness: 0.92,
  }),
  hvacPlant: new THREE.MeshStandardMaterial({
    name: 'Mat_HVAC_Plant',
    color: 0x4e647c,
    roughness: 0.36,
    metalness: 0.76,
  }),
  elecTray: new THREE.MeshStandardMaterial({
    name: 'Mat_Elec_Tray',
    color: 0xc9922c,
    emissive: 0x422a04,
    emissiveIntensity: 0.36,
    roughness: 0.28,
    metalness: 0.88,
  }),
  elecCable: new THREE.MeshStandardMaterial({
    name: 'Mat_Elec_Cable',
    color: 0xfbbf24,
    emissive: 0x9e5b04,
    emissiveIntensity: 0.62,
    roughness: 0.32,
    metalness: 0.52,
  }),
  elecLight: new THREE.MeshStandardMaterial({
    name: 'Mat_Elec_Light',
    color: 0xe6f8ff,
    emissive: 0x67e8f9,
    emissiveIntensity: 0.95,
    roughness: 0.2,
    metalness: 0.2,
  }),
  elecCabinet: new THREE.MeshStandardMaterial({
    name: 'Mat_Elec_Cabinet',
    color: 0x384961,
    roughness: 0.4,
    metalness: 0.78,
  }),
  plumbCold: new THREE.MeshStandardMaterial({
    name: 'Mat_Plumb_Cold',
    color: 0x2563eb,
    emissive: 0x0b2a73,
    emissiveIntensity: 0.42,
    roughness: 0.22,
    metalness: 0.55,
    transparent: true,
    opacity: 0.9,
  }),
  plumbHot: new THREE.MeshStandardMaterial({
    name: 'Mat_Plumb_Hot',
    color: 0xf97316,
    emissive: 0x632406,
    emissiveIntensity: 0.42,
    roughness: 0.26,
    metalness: 0.5,
    transparent: true,
    opacity: 0.9,
  }),
  plumbDrain: new THREE.MeshStandardMaterial({
    name: 'Mat_Plumb_Drain',
    color: 0x10b981,
    emissive: 0x054731,
    emissiveIntensity: 0.38,
    roughness: 0.32,
    metalness: 0.45,
    transparent: true,
    opacity: 0.9,
  }),
  brassValve: new THREE.MeshStandardMaterial({
    name: 'Mat_Brass_Valve',
    color: 0xd9a441,
    roughness: 0.24,
    metalness: 0.92,
  }),
  firePipe: new THREE.MeshStandardMaterial({
    name: 'Mat_Fire_Pipe',
    color: 0xdc2626,
    emissive: 0x630b0b,
    emissiveIntensity: 0.48,
    roughness: 0.26,
    metalness: 0.66,
  }),
}

const root = new THREE.Group()
root.name = 'STRATUM_Hospital_Medical_BIM'

// ----------------------------------------------------------------------------
// 1. SITE PLAZA, EMERGENCY DRIVEWAY & 2 PARKED AMBULANCES
// ----------------------------------------------------------------------------
const plinthGroup = new THREE.Group()
plinthGroup.name = 'SitePlinth'
{
  const bPlaza = []
  const bAmbWhite = []
  const bAmbRed = []
  const bAmbDark = []

  addBox(bPlaza, 21.5, 0.22, 16.5, 0, 0.11, 1.2)
  addBox(bPlaza, 18.0, 0.14, 12.2, 0, 0.28, 0.4)

  // Two stylized emergency ambulances at the South Emergency Drop-off Bay!
  addAmbulance(bAmbWhite, bAmbRed, bAmbDark, -2.6, 0.22, 6.8, Math.PI / 2 - 0.15)
  addAmbulance(bAmbWhite, bAmbRed, bAmbDark, 2.8, 0.22, 7.1, Math.PI / 2 + 0.08)

  ;[
    finalizeMesh('Hospital_Plaza', bPlaza, MAT.plazaBase),
    finalizeMesh('Hospital_AmbWhite', bAmbWhite, MAT.claddingWhite),
    finalizeMesh('Hospital_AmbRed', bAmbRed, MAT.medicalRed),
    finalizeMesh('Hospital_AmbDark', bAmbDark, MAT.ambulanceDark),
  ].forEach((m) => m && plinthGroup.add(m))
}
root.add(plinthGroup)

// ----------------------------------------------------------------------------
// 2. EXTERIOR FACADE: CLINICAL PODIUM + WARD TOWER + RED CROSS + EMERGENCY CANOPY + HELIPAD
// ----------------------------------------------------------------------------
const facadeGroup = new THREE.Group()
facadeGroup.name = 'ExteriorFacade'
{
  const bWhite = []
  const bGlass = []
  const bMul = []
  const bGlow = []
  const bRed = []
  const bHeliDeck = []
  const bHeliGlow = []

  // Helper to build crisp clinical ribbon facade bands per level
  for (let f = 0; f < FLOOR_Y.length; f++) {
    const fy = FLOOR_Y[f]
    const fh = FLOOR_H[f]
    const hw = floorHalfW(f)
    const hd = floorHalfD(f)
    const midY = fy + fh / 2

    // Recessed continuous clinical ribbon glazing
    addBox(bGlass, hw * 2 - 0.14, fh - 0.42, 0.06, 0, midY, hd - 0.05)
    addBox(bGlass, hw * 2 - 0.14, fh - 0.42, 0.06, 0, midY, -(hd - 0.05))
    addBox(bGlass, 0.06, fh - 0.42, hd * 2 - 0.14, hw - 0.05, midY, 0)
    addBox(bGlass, 0.06, fh - 0.42, hd * 2 - 0.14, -(hw - 0.05), midY, 0)

    // Crisp horizontal white architectural spandrel & shading fin bands (iconic modern hospital look!)
    addBox(bWhite, hw * 2 + 0.18, 0.44, 0.22, 0, fy + 0.1, hd + 0.04)
    addBox(bWhite, hw * 2 + 0.18, 0.44, 0.22, 0, fy + 0.1, -(hd + 0.04))
    addBox(bWhite, 0.22, 0.44, hd * 2 + 0.18, hw + 0.04, fy + 0.1, 0)
    addBox(bWhite, 0.22, 0.44, hd * 2 + 0.18, -(hw + 0.04), fy + 0.1, 0)

    // Vertical anodized mullions
    for (let x = -hw; x <= hw + 0.05; x += 1.5) {
      addBox(bMul, 0.075, fh, 0.16, x, midY, hd + 0.01)
      addBox(bMul, 0.075, fh, 0.16, x, midY, -(hd + 0.01))
    }
    for (let z = -hd; z <= hd + 0.05; z += 1.5) {
      addBox(bMul, 0.16, fh, 0.075, hw + 0.01, midY, z)
      addBox(bMul, 0.16, fh, 0.075, -(hw + 0.01), midY, z)
    }

    // Warm/cool clinical interior ceiling glow visible through ribbon glass
    addBox(bGlow, hw * 2 - 0.6, 0.12, 0.12, 0, fy + fh - 0.36, hd - 0.3)
    addBox(bGlow, hw * 2 - 0.6, 0.12, 0.12, 0, fy + fh - 0.36, -(hd - 0.3))
  }

  // Podium Roof Terrace Parapet (Level 2 setback ledge at Y = 5.65)
  addBox(bWhite, 16.0, 0.55, 0.2, 0, FLOOR_Y[2] + 0.28, 4.65)
  addBox(bWhite, 16.0, 0.55, 0.2, 0, FLOOR_Y[2] + 0.28, -4.65)
  addBox(bWhite, 0.2, 0.55, 9.4, 7.9, FLOOR_Y[2] + 0.28, 0)
  addBox(bWhite, 0.2, 0.55, 9.4, -7.9, FLOOR_Y[2] + 0.28, 0)

  // Upper Ward Tower Roof Parapet & Clean White Mechanical Penthouse Fascia
  const topHW = floorHalfW(4)
  const topHD = floorHalfD(4)
  addBox(bWhite, topHW * 2 + 0.28, 0.72, 0.24, 0, ROOF_Y + 0.34, topHD + 0.05)
  addBox(bWhite, topHW * 2 + 0.28, 0.72, 0.24, 0, ROOF_Y + 0.34, -(topHD + 0.05))
  addBox(bWhite, 0.24, 0.72, topHD * 2 + 0.28, topHW + 0.05, ROOF_Y + 0.34, 0)
  addBox(bWhite, 0.24, 0.72, topHD * 2 + 0.28, -(topHW + 0.05), ROOF_Y + 0.34, 0)

  // Cantilevered Emergency Ambulance Drop-Off Canopy (+Z South Entrance)
  addBox(bWhite, 8.2, 0.34, 3.2, 0, 3.15, 6.2)
  addBox(bGlass, 7.4, 0.06, 2.6, 0, 3.22, 6.2)
  for (const cx of [-3.6, 3.6]) {
    addCylinder(bMul, 0.14, 0.16, 2.85, 10, cx, 1.65, 7.45)
  }

  // ICONIC HOSPITAL RED MEDICAL CROSS EMBLEMS (Entrance Canopy Fascia + Upper Clinical Tower!)
  addMedicalCross(bRed, 0, 3.18, 7.86, 1.05, 0.12)
  addMedicalCross(bRed, 4.2, ROOF_Y + 0.45, topHD + 0.24, 1.55, 0.14)
  addMedicalCross(bRed, topHW + 0.24, ROOF_Y + 0.45, 1.6, 1.55, 0.14, Math.PI / 2)

  // ICONIC ELEVATED ROOFTOP MEDICAL HELIPAD ('H' Landing Pad on West Roof Wing!)
  const hx = -3.1
  const hy = ROOF_Y + 1.45
  const hz = 0.0
  // Steel outrigger tripod support struts
  for (const [sx, sz] of [
    [-1.8, -1.8],
    [1.8, -1.8],
    [-1.8, 1.8],
    [1.8, 1.8],
  ]) {
    addTube(bMul, [hx + sx * 0.65, ROOF_Y + 0.08, hz + sz * 0.65], [hx + sx, hy - 0.12, hz + sz], 0.1, 8)
  }
  // Circular Helipad Deck + Safety Net Ring + Raised White 'H' Marking + Glowing Perimeter Beacons
  addCylinder(bHeliDeck, 3.1, 2.95, 0.24, 24, hx, hy, hz)
  const ring = new THREE.TorusGeometry(3.25, 0.06, 6, 28)
  ring.rotateX(Math.PI / 2)
  ring.translate(hx, hy + 0.08, hz)
  bHeliGlow.push(normalizeForMerge(ring))
  // Crisp White 'H' on Helipad Deck
  addBox(bWhite, 0.36, 0.05, 2.4, hx - 0.78, hy + 0.15, hz)
  addBox(bWhite, 0.36, 0.05, 2.4, hx + 0.78, hy + 0.15, hz)
  addBox(bWhite, 1.56, 0.05, 0.36, hx, hy + 0.15, hz)

  ;[
    finalizeMesh('Facade_Cladding', bWhite, MAT.claddingWhite),
    finalizeMesh('Facade_Glass', bGlass, MAT.curtainGlass),
    finalizeMesh('Facade_Mullions', bMul, MAT.mullionAlum),
    finalizeMesh('Facade_InteriorGlow', bGlow, MAT.interiorGlow),
    finalizeMesh('Facade_MedicalCross', bRed, MAT.medicalRed),
    finalizeMesh('Facade_HelipadDeck', bHeliDeck, MAT.helipadDeck),
    finalizeMesh('Facade_HelipadRing', bHeliGlow, MAT.helipadAccent),
  ].forEach((m) => m && facadeGroup.add(m))
}
root.add(facadeGroup)

// ----------------------------------------------------------------------------
// 3. STRUCTURAL FRAMEWORK (Wide-Flange Steel Frame, Vibration-Controlled Podium, Bed-Lift Core)
// ----------------------------------------------------------------------------
const structGroup = new THREE.Group()
structGroup.name = 'StructuralFrame'
{
  // Central Reinforced-Concrete Bed-Elevator & Clinical Shaft Core
  const bCore = []
  const coreH = ROOF_Y - FLOOR_Y[0] + 0.8
  addBox(bCore, 2.6, coreH, 2.2, 0, FLOOR_Y[0] + coreH / 2, -0.2)
  const coreMesh = finalizeMesh('Struct_Core', bCore, MAT.concreteSlab)
  if (coreMesh) structGroup.add(coreMesh)

  for (let f = 0; f < FLOOR_Y.length; f++) {
    const fg = new THREE.Group()
    fg.name = `Struct_Floor_${f}`
    const bSteel = []
    const bSlab = []
    const fy = FLOOR_Y[f]
    const fh = FLOOR_H[f]
    const hw = floorHalfW(f)
    const hd = floorHalfD(f)
    const beamY = fy + fh - 0.2

    // Floor Slab
    addBox(bSlab, hw * 2 - 0.12, 0.22, hd * 2 - 0.12, 0, fy, 0)

    const colXs = f < 2 ? [-7.2, -3.6, 0.0, 3.6, 7.2] : [-5.5, -2.75, 0.0, 2.75, 5.5]
    const colZs = f < 2 ? [-4.0, 0.0, 4.0] : [-3.0, 0.0, 3.0]

    for (const cx of colXs) {
      for (const cz of colZs) {
        if (Math.abs(cx) < 1.3 && Math.abs(cz) < 1.2) continue
        addWideFlange(bSteel, 0.28, 0.28, 0.045, 0.045, fh, cx, fy + fh / 2, cz)
      }
    }
    for (const cz of colZs) {
      addWideFlange(bSteel, 0.2, 0.28, 0.036, 0.04, hw * 2 - 0.6, 0, beamY, cz, 0, 0, Math.PI / 2)
    }
    for (const cx of colXs) {
      addWideFlange(bSteel, 0.18, 0.26, 0.034, 0.038, hd * 2 - 0.6, cx, beamY, 0, Math.PI / 2, 0, 0)
    }

    const mS = finalizeMesh(`Struct_Steel_F${f}`, bSteel, MAT.structuralSteel)
    const mD = finalizeMesh(`Struct_Slab_F${f}`, bSlab, MAT.concreteSlab)
    if (mS) fg.add(mS)
    if (mD) fg.add(mD)
    structGroup.add(fg)
  }

  // Roof Structural Slab
  const bRoof = []
  addBox(bRoof, floorHalfW(4) * 2 - 0.1, 0.24, floorHalfD(4) * 2 - 0.1, 0, ROOF_Y, 0)
  const rMesh = finalizeMesh('Struct_RoofSlab', bRoof, MAT.concreteSlab)
  if (rMesh) structGroup.add(rMesh)
}
root.add(structGroup)

// ----------------------------------------------------------------------------
// 4. HOSPITAL HVAC SYSTEM (ISO-5 HEPA Rooftop AHUs, Medical Exhaust & Cleanroom Ducts)
// ----------------------------------------------------------------------------
const hvacGroup = new THREE.Group()
hvacGroup.name = 'HVAC_System'
{
  const plantGrp = new THREE.Group()
  plantGrp.name = 'HVAC_Penthouse'
  const bPlant = []
  const bSup = []
  const bRet = []
  const bFl = []
  const ry = ROOF_Y + 0.14

  // Twin Medical HEPA Air Handling Units on East Roof Bay (opposite Helipad!)
  for (const az of [-1.45, 1.35]) {
    addBox(bPlant, 2.8, 1.15, 1.75, 2.6, ry + 0.62, az)
    for (let l = 0; l < 3; l++) {
      addBox(bFl, 0.06, 0.06, 1.35, 4.04, ry + 0.35 + l * 0.24, az)
    }
    addFlangedDuct(bSup, bFl, [1.2, ry + 0.65, az], [-0.4, ry + 0.65, az], 0.48, 0.36)
  }
  // Isolation Ward High-Plume Laboratory Exhaust Stacks
  for (const ez of [-1.8, -0.8]) {
    addCylinder(bRet, 0.18, 0.24, 1.85, 12, 4.75, ry + 0.95, ez)
  }

  // Main Vertical Medical HEPA Supply & Return Duct Shafts
  const sBot = FLOOR_Y[0] + 1.8
  const sTop = ry + 0.65
  addBox(bSup, 0.5, sTop - sBot, 0.4, -1.6, (sTop + sBot) / 2, -0.45)
  addBox(bRet, 0.44, sTop - sBot, 0.36, -1.6, (sTop + sBot) / 2, 0.42)
  ;[
    finalizeMesh('HVAC_PlantEquip', bPlant, MAT.hvacPlant),
    finalizeMesh('HVAC_SupplyShaft', bSup, MAT.hvacSupply),
    finalizeMesh('HVAC_ReturnShaft', bRet, MAT.hvacReturn),
    finalizeMesh('HVAC_MainFlanges', bFl, MAT.hvacFlange),
  ].forEach((m) => m && plantGrp.add(m))
  hvacGroup.add(plantGrp)

  for (let f = 0; f < FLOOR_Y.length; f++) {
    const fg = new THREE.Group()
    fg.name = `HVAC_Floor_${f}`
    const fSup = []
    const fRet = []
    const fFl = []
    const ductY = FLOOR_Y[f] + FLOOR_H[f] - 0.54
    const spanX = floorHalfW(f) - 1.1
    const corZ = floorHalfD(f) - 1.55

    addFlangedDuct(fSup, fFl, [-1.6, ductY, -0.45], [-1.6, ductY, -corZ], 0.4, 0.24)
    addFlangedDuct(fSup, fFl, [-spanX, ductY, -corZ], [spanX, ductY, -corZ], 0.36, 0.22)
    addFlangedDuct(fSup, fFl, [-spanX, ductY, corZ], [spanX, ductY, corZ], 0.34, 0.22)
    addFlangedDuct(fSup, fFl, [spanX - 0.4, ductY, -corZ], [spanX - 0.4, ductY, corZ], 0.32, 0.2)
    addFlangedDuct(fSup, fFl, [-(spanX - 0.4), ductY, -corZ], [-(spanX - 0.4), ductY, corZ], 0.32, 0.2)
    addFlangedDuct(fRet, fFl, [-spanX + 0.8, ductY, corZ - 0.65], [spanX - 0.8, ductY, corZ - 0.65], 0.28, 0.18)

    for (const bx of [-spanX + 0.8, -1.8, 1.8, spanX - 0.8]) {
      addTube(fSup, [bx, ductY, -corZ], [bx, ductY, -(corZ + 0.95)], 0.085, 8)
      addBox(fFl, 0.36, 0.05, 0.36, bx, ductY - 0.14, -(corZ + 0.95))
      addTube(fSup, [bx, ductY, corZ], [bx, ductY, corZ + 0.95], 0.085, 8)
      addBox(fFl, 0.36, 0.05, 0.36, bx, ductY - 0.14, corZ + 0.95)
    }
    ;[
      finalizeMesh(`HVAC_Sup_F${f}`, fSup, MAT.hvacSupply),
      finalizeMesh(`HVAC_Ret_F${f}`, fRet, MAT.hvacReturn),
      finalizeMesh(`HVAC_Fl_F${f}`, fFl, MAT.hvacFlange),
    ].forEach((m) => m && fg.add(m))
    hvacGroup.add(fg)
  }
}
root.add(hvacGroup)

// ----------------------------------------------------------------------------
// 5. HOSPITAL ELECTRICAL SYSTEM (Isolated Power, Emergency UPS, Ladder Trays & Surgical Lights)
// ----------------------------------------------------------------------------
const elecGroup = new THREE.Group()
elecGroup.name = 'Electrical_System'
{
  const mainGrp = new THREE.Group()
  mainGrp.name = 'Elec_Main'
  const bCab = []
  const bTray = []
  const bCable = []
  const gy = FLOOR_Y[0] + 0.1

  for (let i = 0; i < 5; i++) {
    addBox(bCab, 0.56, 1.55, 0.65, 2.6 + i * 0.62, gy + 0.78, 0.85)
    addBox(bCable, 0.4, 0.05, 0.03, 2.6 + i * 0.62, gy + 1.32, 1.2)
  }
  const busTop = FLOOR_Y[4] + 1.9
  addBox(bTray, 0.24, busTop - 1.6, 0.28, 1.62, (busTop + 1.6) / 2, 0.45)
  addBox(bCable, 0.07, busTop - 1.6, 0.18, 1.75, (busTop + 1.6) / 2, 0.45)
  ;[
    finalizeMesh('Elec_Switchgear', bCab, MAT.elecCabinet),
    finalizeMesh('Elec_Busway', bTray, MAT.elecTray),
    finalizeMesh('Elec_BusCore', bCable, MAT.elecCable),
  ].forEach((m) => m && mainGrp.add(m))
  elecGroup.add(mainGrp)

  for (let f = 0; f < FLOOR_Y.length; f++) {
    const fg = new THREE.Group()
    fg.name = `Elec_Floor_${f}`
    const fTray = []
    const fCable = []
    const fLight = []
    const trayY = FLOOR_Y[f] + FLOOR_H[f] - 0.78
    const spanX = floorHalfW(f) - 0.9
    const spanZ = floorHalfD(f) - 1.0

    addLadderTray(fTray, fCable, [1.62, trayY, 0.45], [spanX, trayY, 0.45], 0.3)
    addLadderTray(fTray, fCable, [-spanX, trayY, spanZ], [spanX, trayY, spanZ], 0.3)
    addLadderTray(fTray, fCable, [-spanX, trayY, -spanZ], [spanX, trayY, -spanZ], 0.3)
    addLadderTray(fTray, fCable, [spanX, trayY, -spanZ], [spanX, trayY, spanZ], 0.3)
    addLadderTray(fTray, fCable, [-spanX, trayY, -spanZ], [-spanX, trayY, spanZ], 0.3)

    for (const lx of [-spanX * 0.6, 0, spanX * 0.6]) {
      for (const lz of [-spanZ, spanZ]) {
        addBox(fLight, 2.2, 0.04, 0.08, lx, trayY - 0.18, lz)
      }
    }
    ;[
      finalizeMesh(`Elec_Tray_F${f}`, fTray, MAT.elecTray),
      finalizeMesh(`Elec_Cable_F${f}`, fCable, MAT.elecCable),
      finalizeMesh(`Elec_Light_F${f}`, fLight, MAT.elecLight),
    ].forEach((m) => m && fg.add(m))
    elecGroup.add(fg)
  }
}
root.add(elecGroup)

// ----------------------------------------------------------------------------
// 6. HOSPITAL PLUMBING & MEDICAL GAS SYSTEM (Cold, Hot, Clinical Drainage & Booster Plant)
// ----------------------------------------------------------------------------
const plumbGroup = new THREE.Group()
plumbGroup.name = 'Plumbing_System'
{
  const plantGrp = new THREE.Group()
  plantGrp.name = 'Plumb_Plant'
  const bCold = []
  const bHot = []
  const bDrain = []
  const bBrass = []
  const gy = FLOOR_Y[0] + 0.12

  for (let p = 0; p < 3; p++) {
    addCylinder(bCold, 0.14, 0.14, 0.58, 10, -3.6 + p * 0.4, gy + 0.36, -1.8)
  }
  addCylinder(bHot, 0.3, 0.3, 1.2, 12, -2.2, gy + 0.64, -1.8)
  addTube(bCold, [-0.6, gy + 0.8, -1.55], [-0.6, ROOF_Y - 0.4, -1.55], 0.068, 10)
  addTube(bHot, [-0.2, gy + 0.8, -1.55], [-0.2, ROOF_Y - 0.4, -1.55], 0.058, 10)
  addTube(bDrain, [0.35, gy + 0.2, -1.55], [0.35, ROOF_Y + 0.4, -1.55], 0.09, 10)
  ;[
    finalizeMesh('Plumb_ColdRiser', bCold, MAT.plumbCold),
    finalizeMesh('Plumb_HotRiser', bHot, MAT.plumbHot),
    finalizeMesh('Plumb_DrainStack', bDrain, MAT.plumbDrain),
    finalizeMesh('Plumb_Valves', bBrass, MAT.brassValve),
  ].forEach((m) => m && plantGrp.add(m))
  plumbGroup.add(plantGrp)

  for (let f = 0; f < FLOOR_Y.length; f++) {
    const fg = new THREE.Group()
    fg.name = `Plumb_Floor_${f}`
    const fC = []
    const fH = []
    const fD = []
    const fB = []
    const py = FLOOR_Y[f] + FLOOR_H[f] - 0.94
    const dy = FLOOR_Y[f] + 0.34
    const spanX = floorHalfW(f) - 1.2

    addTube(fC, [-spanX, py, -1.55], [spanX, py, -1.55], 0.048, 8)
    addTube(fH, [-spanX, py + 0.1, -1.78], [spanX, py + 0.1, -1.78], 0.042, 8)
    addValve(fC, fB, -1.9, py, -1.55, 0.055)
    addValve(fC, fB, 1.9, py, -1.55, 0.055)
    addTube(fD, [-spanX, dy + 0.18, -2.8], [0.35, dy, -1.55], 0.066, 8)
    addTube(fD, [spanX, dy + 0.18, -2.8], [0.35, dy, -1.55], 0.066, 8)
    ;[
      finalizeMesh(`Plumb_Cold_F${f}`, fC, MAT.plumbCold),
      finalizeMesh(`Plumb_Hot_F${f}`, fH, MAT.plumbHot),
      finalizeMesh(`Plumb_Drain_F${f}`, fD, MAT.plumbDrain),
      finalizeMesh(`Plumb_Valves_F${f}`, fB, MAT.brassValve),
    ].forEach((m) => m && fg.add(m))
    plumbGroup.add(fg)
  }
}
root.add(plumbGroup)

// ----------------------------------------------------------------------------
// 7. HOSPITAL FIRE PROTECTION SYSTEM (NFPA 13 Healthcare Occupancy Wet Sprinkler Grid)
// ----------------------------------------------------------------------------
const fireGroup = new THREE.Group()
fireGroup.name = 'Fire_System'
{
  const mainGrp = new THREE.Group()
  mainGrp.name = 'Fire_Main'
  const bFire = []
  const bBrass = []
  const gy = FLOOR_Y[0] + 0.12

  addCylinder(bFire, 0.22, 0.22, 0.9, 12, 3.2, gy + 0.42, -2.2, 0, 0, Math.PI / 2)
  addTube(bFire, [3.2, gy + 0.85, -2.2], [1.6, gy + 0.85, -0.7], 0.075, 10)
  addTube(bFire, [1.6, gy + 0.85, -0.7], [1.6, FLOOR_Y[4] + 2.0, -0.7], 0.08, 12)
  addValve(bFire, bBrass, 2.3, gy + 0.85, -1.45, 0.075)
  ;[
    finalizeMesh('Fire_MainRiser', bFire, MAT.firePipe),
    finalizeMesh('Fire_MainValves', bBrass, MAT.brassValve),
  ].forEach((m) => m && mainGrp.add(m))
  fireGroup.add(mainGrp)

  for (let f = 0; f < FLOOR_Y.length; f++) {
    const fg = new THREE.Group()
    fg.name = `Fire_Floor_${f}`
    const fPipe = []
    const fBrass = []
    const sprY = FLOOR_Y[f] + FLOOR_H[f] - 0.66
    const spanX = floorHalfW(f) - 0.7
    const spanZ = floorHalfD(f) - 0.8

    addTube(fPipe, [1.6, sprY, -0.7], [3.0, sprY, -0.7], 0.052, 8)
    addValve(fPipe, fBrass, 2.2, sprY, -0.7, 0.056)
    addTube(fPipe, [3.0, sprY, -spanZ], [3.0, sprY, spanZ], 0.045, 8)
    addTube(fPipe, [-3.0, sprY, -spanZ], [-3.0, sprY, spanZ], 0.045, 8)

    const bzs = [-spanZ, -spanZ * 0.45, spanZ * 0.45, spanZ]
    for (const bz of bzs) {
      addTube(fPipe, [-spanX, sprY, bz], [spanX, sprY, bz], 0.028, 6)
      for (let hx = -spanX + 0.4; hx <= spanX - 0.3; hx += 2.2) {
        addTube(fPipe, [hx, sprY, bz], [hx, sprY - 0.14, bz], 0.014, 6)
        addSprinklerHead(fBrass, hx, sprY - 0.15, bz)
      }
    }
    ;[
      finalizeMesh(`Fire_Pipes_F${f}`, fPipe, MAT.firePipe),
      finalizeMesh(`Fire_Heads_F${f}`, fBrass, MAT.brassValve),
    ].forEach((m) => m && fg.add(m))
    fireGroup.add(fg)
  }
}
root.add(fireGroup)

// ============================================================================
// EXPORT OPTIMIZED BINARY .GLB
// ============================================================================
const exporter = new GLTFExporter()
const outPath = path.resolve('public/models/hospital-medical-bim.glb')

exporter.parse(
  root,
  (result) => {
    const buffer = Buffer.from(result)
    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    fs.writeFileSync(outPath, buffer)
    let meshCount = 0
    let triCount = 0
    root.traverse((obj) => {
      if (obj.isMesh) {
        meshCount++
        triCount += obj.geometry.index
          ? Math.floor(obj.geometry.index.count / 3)
          : Math.floor(obj.geometry.attributes.position.count / 3)
      }
    })
    console.log(`Exported ${outPath}`)
    console.log(`Size: ${(buffer.byteLength / 1024).toFixed(1)} KB | Meshes: ${meshCount} | Triangles: ${triCount.toLocaleString()}`)
  },
  (err) => {
    console.error('GLTFExporter failed:', err)
    process.exit(1)
  },
  { binary: true }
)
