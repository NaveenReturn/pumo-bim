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
// REALISTIC INTERNATIONAL AIRPORT TERMINAL COMPLEX (meters)
// - Wide sleek aerodynamic gull-wing terminal concourse: 24m wide (X: -12..12) x 9.6m deep (Z: -4.8..4.8)
// - Iconic Air Traffic Control (ATC) Tower on East flank (X: 14.5, Z: -3.2, height: 15.5m)
// - 3 Glazed Passenger Boarding Jet-Bridges extending airside (-Z) to Gates G1, G2, G3
// - 2 Realistic Commercial Passenger Jetliners parked on the tarmac apron docked at Jet-Bridges!
// - 3 Structural Levels:
//     Level 0 (Y = 0.25): Ground Baggage Handling & Central MEP Energy Plant
//     Level 1 (Y = 2.75): Main Departures & Check-In Grand Concourse
//     Level 2 (Y = 5.30): Airside Mezzanine Lounge & Gate Concourse Deck
//     Aerodynamic Gull-Wing Space-Frame Roof: Y = 7.4m (center dip/crest) flaring to 8.6m winged eaves!
// ============================================================================
const HALF_W = 11.6
const HALF_D = 4.6
const LEVEL_Y = [0.25, 2.75, 5.3]

/**
 * Iconic aerodynamic double-curved airport gull-wing roof profile:
 * Graceful slight upward-swept cantilevered eaves at airside (-Z) and landside (+Z)
 * with a sleek shallow central vault — unmistakable modern airport silhouette!
 */
function gullWingY(z) {
  const nz = z / 6.2 // -1..1
  // Subtle aerodynamic wave: lifts gracefully at cantilevered eaves + shallow dome crest in center
  return 7.75 + 0.55 * Math.cos(nz * Math.PI * 1.15) + 0.48 * nz * nz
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

function addSphere(bucket, r, segs, x, y, z, sx = 1, sy = 1, sz = 1) {
  const g = new THREE.SphereGeometry(r, segs, segs)
  g.scale(sx, sy, sz)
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
    const steps = Math.max(2, Math.floor(len / 1.5))
    for (let i = 0; i <= steps; i++) {
      addBox(flangeBucket, 0.05, height + 0.06, width + 0.06, THREE.MathUtils.lerp(v1.x, v2.x, i / steps), mid.y, mid.z)
    }
  } else {
    addBox(bucket, width, height, len, mid.x, mid.y, mid.z)
    const steps = Math.max(2, Math.floor(len / 1.5))
    for (let i = 0; i <= steps; i++) {
      addBox(flangeBucket, width + 0.06, height + 0.06, 0.05, mid.x, mid.y, THREE.MathUtils.lerp(v1.z, v2.z, i / steps))
    }
  }
}

function addLadderTray(railBucket, cableBucket, p1, p2, trayWidth = 0.36) {
  const v1 = new THREE.Vector3(...p1)
  const v2 = new THREE.Vector3(...p2)
  const dir = new THREE.Vector3().subVectors(v2, v1)
  const len = dir.length()
  if (len < 0.1) return
  const mid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5)
  const alongX = Math.abs(dir.x) >= Math.abs(dir.z)
  const hw = trayWidth / 2
  if (alongX) {
    addBox(railBucket, len, 0.065, 0.02, mid.x, mid.y, mid.z - hw)
    addBox(railBucket, len, 0.065, 0.02, mid.x, mid.y, mid.z + hw)
    const rungs = Math.max(2, Math.floor(len / 0.45))
    for (let i = 0; i <= rungs; i++) {
      addBox(railBucket, 0.024, 0.016, trayWidth, THREE.MathUtils.lerp(v1.x, v2.x, i / rungs), mid.y - 0.024, mid.z)
    }
    for (const off of [-0.085, 0, 0.085]) {
      addTube(cableBucket, [v1.x, mid.y + 0.01, mid.z + off], [v2.x, mid.y + 0.01, mid.z + off], 0.022, 6)
    }
  } else {
    addBox(railBucket, 0.02, 0.065, len, mid.x - hw, mid.y, mid.z)
    addBox(railBucket, 0.02, 0.065, len, mid.x + hw, mid.y, mid.z)
    const rungs = Math.max(2, Math.floor(len / 0.45))
    for (let i = 0; i <= rungs; i++) {
      addBox(railBucket, trayWidth, 0.016, 0.024, mid.x, mid.y - 0.024, THREE.MathUtils.lerp(v1.z, v2.z, i / rungs))
    }
    for (const off of [-0.085, 0, 0.085]) {
      addTube(cableBucket, [mid.x + off, mid.y + 0.01, v1.z], [mid.x + off, mid.y + 0.01, v2.z], 0.022, 6)
    }
  }
}

function addValve(bodyBucket, wheelBucket, x, y, z, r = 0.075) {
  addCylinder(bodyBucket, r * 1.4, r * 1.4, 0.045, 10, x, y, z, 0, 0, Math.PI / 2)
  addCylinder(bodyBucket, r * 0.5, r * 0.5, 0.15, 8, x, y + 0.085, z)
  const torus = new THREE.TorusGeometry(r * 1.15, 0.015, 6, 12)
  torus.rotateX(Math.PI / 2)
  torus.translate(x, y + 0.16, z)
  wheelBucket.push(normalizeForMerge(torus))
}

function addSprinklerHead(brassBucket, x, y, z) {
  addCylinder(brassBucket, 0.038, 0.03, 0.02, 8, x, y, z)
  addCylinder(brassBucket, 0.014, 0.018, 0.055, 6, x, y - 0.035, z)
  addCylinder(brassBucket, 0.035, 0.035, 0.008, 8, x, y - 0.068, z)
}

/**
 * Adds a sleek realistic commercial passenger jetliner (A350/787 style) parked at an airside gate!
 * Nose faces +Z (toward terminal jet-bridge) at (cx, 0.25, cz)
 */
function addCommercialJetliner(bodyBucket, darkBucket, accentBucket, cx, baseY, cz, yaw = 0) {
  const localBody = []
  const localDark = []
  const localAccent = []

  const fy = 1.45 // Fuselage centerline height above apron
  // Cylindrical fuselage + tapered nose cone + tail cone
  addCylinder(localBody, 0.56, 0.56, 7.6, 14, 0, fy, 0, Math.PI / 2, 0, 0)
  addSphere(localBody, 0.56, 12, 0, fy, 3.8, 1, 0.96, 2.2) // streamlined nose
  addCylinder(localBody, 0.16, 0.56, 2.2, 12, 0, fy + 0.06, -4.85, Math.PI / 2, 0, 0) // tapered tail

  // Cockpit windshield wrap
  addBox(localDark, 0.72, 0.22, 0.52, 0, fy + 0.24, 4.35, 0.25, 0, 0)

  // Swept Main Wings (Left & Right) + Upward Sharklet Winglets
  for (const side of [-1, 1]) {
    const wingShape = new THREE.Shape()
    wingShape.moveTo(0, 1.35)
    wingShape.lineTo(side * 4.5, -1.25)
    wingShape.lineTo(side * 4.5, -1.85)
    wingShape.lineTo(0, -0.55)
    wingShape.closePath()
    const wg = new THREE.ExtrudeGeometry(wingShape, { depth: 0.12, bevelEnabled: false })
    wg.rotateX(Math.PI / 2)
    wg.translate(0, fy - 0.18, 0.35)
    localBody.push(normalizeForMerge(wg))

    // Sharklet Wingtip
    addBox(localAccent, 0.06, 0.65, 0.48, side * 4.52, fy + 0.12, -1.15, -0.25, 0, -side * 0.22)

    // Under-wing High-Bypass Turbofan Engine Nacelle + Pylon
    addCylinder(localDark, 0.28, 0.25, 1.15, 12, side * 1.75, fy - 0.48, 0.65, Math.PI / 2, 0, 0)
    addCylinder(localBody, 0.3, 0.28, 0.95, 12, side * 1.75, fy - 0.48, 0.72, Math.PI / 2, 0, 0)
    addBox(localDark, 0.08, 0.32, 0.65, side * 1.75, fy - 0.28, 0.55)

    // Horizontal Tail Stabilizer
    const hShape = new THREE.Shape()
    hShape.moveTo(0, 0.45)
    hShape.lineTo(side * 1.65, -0.55)
    hShape.lineTo(side * 1.65, -0.9)
    hShape.lineTo(0, -0.3)
    hShape.closePath()
    const hg = new THREE.ExtrudeGeometry(hShape, { depth: 0.07, bevelEnabled: false })
    hg.rotateX(Math.PI / 2)
    hg.translate(0, fy + 0.16, -4.85)
    localBody.push(normalizeForMerge(hg))
  }

  // Swept Vertical Tail Fin (Signature Airline Cyan Accent)
  const vShape = new THREE.Shape()
  vShape.moveTo(0, 0)
  vShape.lineTo(-1.35, 2.05)
  vShape.lineTo(-2.1, 2.05)
  vShape.lineTo(-1.45, 0)
  vShape.closePath()
  const vg = new THREE.ExtrudeGeometry(vShape, { depth: 0.1, bevelEnabled: false })
  vg.rotateY(Math.PI / 2)
  vg.translate(-0.05, fy + 0.32, -4.05)
  localAccent.push(normalizeForMerge(vg))

  // Landing gear struts
  addCylinder(localDark, 0.05, 0.05, 1.0, 6, 0, 0.5, 3.3)
  addCylinder(localDark, 0.07, 0.07, 1.0, 6, -0.85, 0.5, -0.1)
  addCylinder(localDark, 0.07, 0.07, 1.0, 6, 0.85, 0.5, -0.1)

  const transform = new THREE.Matrix4().compose(
    new THREE.Vector3(cx, baseY, cz),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)),
    new THREE.Vector3(1, 1, 1)
  )
  for (const g of localBody) {
    g.applyMatrix4(transform)
    bodyBucket.push(g)
  }
  for (const g of localDark) {
    g.applyMatrix4(transform)
    darkBucket.push(g)
  }
  for (const g of localAccent) {
    g.applyMatrix4(transform)
    accentBucket.push(g)
  }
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
// REALISTIC AIRPORT ARCHITECTURAL & MEP MATERIALS
// ============================================================================
const MAT = {
  apronAsphalt: new THREE.MeshStandardMaterial({
    name: 'Mat_ApronAsphalt',
    color: 0x1e2633,
    roughness: 0.88,
    metalness: 0.08,
  }),
  tarmacMarkings: new THREE.MeshStandardMaterial({
    name: 'Mat_TarmacMarkings',
    color: 0xfacc15,
    emissive: 0x714b04,
    emissiveIntensity: 0.35,
    roughness: 0.5,
    metalness: 0.1,
  }),
  runwayLights: new THREE.MeshStandardMaterial({
    name: 'Mat_RunwayLights',
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.2,
  }),
  aircraftWhite: new THREE.MeshStandardMaterial({
    name: 'Mat_AircraftWhite',
    color: 0xe2e8f0,
    roughness: 0.26,
    metalness: 0.35,
  }),
  aircraftDark: new THREE.MeshStandardMaterial({
    name: 'Mat_AircraftDark',
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.65,
  }),
  aircraftTail: new THREE.MeshStandardMaterial({
    name: 'Mat_AircraftTail',
    color: 0x0284c7,
    emissive: 0x043454,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.45,
  }),
  roofCladding: new THREE.MeshStandardMaterial({
    name: 'Mat_RoofCladding',
    color: 0xdbe4ef,
    roughness: 0.32,
    metalness: 0.68,
    transparent: true,
    opacity: 0.94,
  }),
  curtainGlass: new THREE.MeshPhysicalMaterial({
    name: 'Mat_CurtainGlass',
    color: 0x2a5480,
    emissive: 0x0a223b,
    emissiveIntensity: 0.48,
    roughness: 0.09,
    metalness: 0.3,
    transparent: true,
    opacity: 0.52,
    ior: 1.5,
  }),
  skylightGlass: new THREE.MeshPhysicalMaterial({
    name: 'Mat_SkylightGlass',
    color: 0x5ea3d6,
    emissive: 0x0e3459,
    emissiveIntensity: 0.4,
    roughness: 0.12,
    metalness: 0.22,
    transparent: true,
    opacity: 0.46,
  }),
  interiorWarmGlow: new THREE.MeshStandardMaterial({
    name: 'Mat_InteriorGlow',
    color: 0xfef3c7,
    emissive: 0x7dd3fc,
    emissiveIntensity: 0.85,
    roughness: 0.3,
    metalness: 0.1,
    transparent: true,
    opacity: 0.55,
  }),
  mullionAlum: new THREE.MeshStandardMaterial({
    name: 'Mat_MullionAlum',
    color: 0x5c718a,
    roughness: 0.28,
    metalness: 0.86,
    transparent: true,
    opacity: 1.0,
  }),
  structuralSteel: new THREE.MeshStandardMaterial({
    name: 'Mat_StructuralSteel',
    color: 0x8ea4bd,
    roughness: 0.32,
    metalness: 0.85,
  }),
  concreteSlab: new THREE.MeshStandardMaterial({
    name: 'Mat_ConcreteSlab',
    color: 0x45546a,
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
    color: 0x2e78cc,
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
    color: 0x516880,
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
root.name = 'STRATUM_Airport_Terminal_BIM'

// ----------------------------------------------------------------------------
// 1. AIRPORT TARMAC APRON, TAXIWAY MARKINGS, LANDSIDE ROADWAY & 2 PARKED JETLINERS
// ----------------------------------------------------------------------------
const plinthGroup = new THREE.Group()
plinthGroup.name = 'SitePlinth'
{
  const bApron = []
  const bMark = []
  const bLights = []
  const bPlaneBody = []
  const bPlaneDark = []
  const bPlaneTail = []

  // Wide International Airport Tarmac Apron Slab
  addBox(bApron, 36.0, 0.22, 26.0, 1.0, 0.11, -3.5)

  // Elevated Departures Drop-off Curbside Viaduct along South Landside (+Z)
  addBox(bApron, 25.0, 0.24, 2.4, 0, 2.66, 6.2)
  for (const px of [-9.5, -4.75, 0, 4.75, 9.5]) {
    addCylinder(bApron, 0.24, 0.28, 2.45, 10, px, 1.38, 6.2)
  }

  // Yellow Airside Gate Lead-in Taxilines & Nose-Wheel Stop Bars at Gates G1, G2, G3
  for (const gx of [-7.5, 0.0, 7.5]) {
    addBox(bMark, 0.14, 0.02, 7.8, gx, 0.23, -11.5)
    addBox(bMark, 1.6, 0.02, 0.14, gx, 0.23, -8.2)
    // Wingtip safety envelope ticks
    addBox(bMark, 0.1, 0.02, 4.2, gx - 3.6, 0.23, -11.2)
    addBox(bMark, 0.1, 0.02, 4.2, gx + 3.6, 0.23, -11.2)
  }
  // Horizontal Airside Service Road Line & Blue Taxiway Edge Lights
  addBox(bMark, 32.0, 0.02, 0.16, 0, 0.23, -15.4)
  for (let lx = -14; lx <= 14; lx += 2.8) {
    addCylinder(bLights, 0.09, 0.09, 0.14, 8, lx, 0.28, -15.8)
  }

  // Two Realistic Commercial Passenger Jetliners parked right at Gates G1 (-7.5) & G3 (+7.5)!
  addCommercialJetliner(bPlaneBody, bPlaneDark, bPlaneTail, -7.5, 0.22, -12.6, 0.04)
  addCommercialJetliner(bPlaneBody, bPlaneDark, bPlaneTail, 7.5, 0.22, -12.6, -0.04)

  const m1 = finalizeMesh('Airport_TarmacApron', bApron, MAT.apronAsphalt)
  const m2 = finalizeMesh('Airport_TaxiMarkings', bMark, MAT.tarmacMarkings)
  const m3 = finalizeMesh('Airport_EdgeLights', bLights, MAT.runwayLights)
  const m4 = finalizeMesh('Airport_AircraftBody', bPlaneBody, MAT.aircraftWhite)
  const m5 = finalizeMesh('Airport_AircraftDark', bPlaneDark, MAT.aircraftDark)
  const m6 = finalizeMesh('Airport_AircraftLivery', bPlaneTail, MAT.aircraftTail)
  ;[m1, m2, m3, m4, m5, m6].forEach((m) => m && plinthGroup.add(m))
}
root.add(plinthGroup)

// ----------------------------------------------------------------------------
// 2. EXTERIOR FACADE: GULL-WING ROOF, PANORAMIC CURTAIN WALLS, 3 JET-BRIDGES & ATC TOWER
// ----------------------------------------------------------------------------
const facadeGroup = new THREE.Group()
facadeGroup.name = 'ExteriorFacade'
{
  const bRoof = []
  const bSky = []
  const bGlass = []
  const bMul = []
  const bGlow = []

  // Iconic Sweeping Aerodynamic Gull-Wing Cantilevered Roof (27.6m span x 13.0m cantilevered depth)
  const zSegs = 16
  const zMin = -6.5
  const zMax = 6.5
  for (let i = 0; i < zSegs; i++) {
    const z0 = THREE.MathUtils.lerp(zMin, zMax, i / zSegs)
    const z1 = THREE.MathUtils.lerp(zMin, zMax, (i + 1) / zSegs)
    const zm = (z0 + z1) / 2
    const y0 = gullWingY(z0)
    const y1 = gullWingY(z1)
    const ym = (y0 + y1) / 2
    const dz = z1 - z0
    const dy = y1 - y0
    const segLen = Math.hypot(dz, dy) + 0.04
    const pitch = -Math.atan2(dy, dz)

    const isSkylight = i === 6 || i === 7 || i === 8 || i === 9
    if (isSkylight) {
      addBox(bSky, HALF_W * 2 + 2.4, 0.09, segLen, 0, ym + 0.12, zm, pitch, 0, 0)
    } else {
      addBox(bRoof, HALF_W * 2 + 3.6, 0.16, segLen, 0, ym + 0.14, zm, pitch, 0, 0)
    }
    // Sleek standing-seam aluminum roof purlins
    addBox(bMul, HALF_W * 2 + 3.65, 0.06, 0.06, 0, ym + 0.22, zm, pitch, 0, 0)
  }

  // Tapered Aerodynamic Wing Fascia Leading & Trailing Edges
  addBox(bMul, HALF_W * 2 + 3.8, 0.24, 0.34, 0, gullWingY(zMin) + 0.14, zMin)
  addBox(bMul, HALF_W * 2 + 3.8, 0.24, 0.34, 0, gullWingY(zMax) + 0.14, zMax)

  // Panoramic Outward-Sloped Airport Curtain Walls (North Airside & South Landside)
  const wallTopY = gullWingY(HALF_D) - 0.15
  const wallH = wallTopY - LEVEL_Y[0]
  const wallMidY = LEVEL_Y[0] + wallH / 2
  addBox(bGlass, HALF_W * 2 - 0.1, wallH, 0.07, 0, wallMidY, HALF_D, -0.09, 0, 0)
  addBox(bGlass, HALF_W * 2 - 0.1, wallH, 0.07, 0, wallMidY, -HALF_D, 0.09, 0, 0)

  // East & West End Curtain Walls
  addBox(bGlass, 0.07, wallH, HALF_D * 2 - 0.1, HALF_W, wallMidY, 0)
  addBox(bGlass, 0.07, wallH, HALF_D * 2 - 0.1, -HALF_W, wallMidY, 0)

  // Crisp Structural Curtain-Wall Mullions & Horizontal Transoms
  for (let x = -HALF_W; x <= HALF_W + 0.05; x += 1.45) {
    const major = Math.abs(x % 2.9) < 0.12
    addBox(bMul, major ? 0.11 : 0.055, wallH, major ? 0.24 : 0.12, x, wallMidY, HALF_D + 0.04, -0.09, 0, 0)
    addBox(bMul, major ? 0.11 : 0.055, wallH, major ? 0.24 : 0.12, x, wallMidY, -(HALF_D + 0.04), 0.09, 0, 0)
  }
  for (let z = -HALF_D; z <= HALF_D + 0.05; z += 1.53) {
    addBox(bMul, 0.14, wallH, 0.07, HALF_W + 0.02, wallMidY, z)
    addBox(bMul, 0.14, wallH, 0.07, -(HALF_W + 0.02), wallMidY, z)
  }
  for (const ty of [2.75, 5.3, 6.8]) {
    addBox(bMul, HALF_W * 2 + 0.12, 0.1, 0.15, 0, ty, HALF_D + 0.02)
    addBox(bMul, HALF_W * 2 + 0.12, 0.1, 0.15, 0, ty, -(HALF_D + 0.02))
  }

  // Warm Concourse Interior Ceiling Light Bands visible through Glass
  for (const gx of [-8.0, -4.0, 0, 4.0, 8.0]) {
    addBox(bGlow, 3.0, 0.09, 0.16, gx, 5.05, HALF_D - 0.45)
    addBox(bGlow, 3.0, 0.09, 0.16, gx, 5.05, -(HALF_D - 0.45))
    addBox(bGlow, 3.0, 0.09, 0.14, gx, 2.5, HALF_D - 0.45)
  }

  // THREE Detailed Glazed Passenger Boarding Jet-Bridges extending Airside (-Z) to Gates G1, G2, G3!
  const gateConfigs = [
    { x: -7.5, dockX: -7.0, dockZ: -8.6 },
    { x: 0.0, dockX: 0.4, dockZ: -8.1 },
    { x: 7.5, dockX: 7.0, dockZ: -8.6 },
  ]
  for (const g of gateConfigs) {
    // Fixed Terminal Pier Connector Node
    addBox(bGlass, 1.55, 2.2, 1.8, g.x, 3.9, -5.4)
    addBox(bMul, 1.65, 0.14, 1.9, g.x, 5.05, -5.4)
    addBox(bMul, 1.65, 0.18, 1.9, g.x, 2.8, -5.4)
    // Rotunda Column
    addCylinder(bMul, 0.82, 0.82, 2.25, 14, g.x, 3.9, -6.3)
    addCylinder(bMul, 0.24, 0.3, 2.75, 10, g.x, 1.45, -6.3)
    // Telescoping Boarding Gangway Tunnel reaching aircraft forward door
    const yaw = Math.atan2(g.dockX - g.x, g.dockZ - -6.3)
    const len = Math.hypot(g.dockX - g.x, g.dockZ - -6.3)
    const mx = (g.x + g.dockX) / 2
    const mz = (-6.3 + g.dockZ) / 2
    addBox(bGlass, 1.05, 1.55, len, mx, 3.45, mz, 0, yaw, 0)
    addBox(bMul, 1.14, 0.14, len + 0.08, mx, 4.26, mz, 0, yaw, 0)
    addBox(bMul, 1.14, 0.16, len + 0.08, mx, 2.66, mz, 0, yaw, 0)
    // Adjustable bogie wheel stanchion + docking bellows cab
    addCylinder(bMul, 0.11, 0.14, 2.45, 8, g.dockX, 1.45, g.dockZ + 0.3)
    addBox(bMul, 1.25, 1.65, 0.55, g.dockX, 3.3, g.dockZ - 0.1, 0, yaw, 0)
  }

  // ICONIC AIR TRAFFIC CONTROL (ATC) TOWER on East Flank (X = 14.6, Z = -2.2, Height = 15.2m)!
  const atcX = 14.6
  const atcZ = -2.2
  // Sculptural tapered concrete/steel shaft
  addCylinder(bRoof, 1.05, 1.65, 10.6, 12, atcX, 5.5, atcZ)
  // Technical equipment collar pod below control cab
  addCylinder(bMul, 2.25, 1.3, 1.35, 12, atcX, 11.35, atcZ)
  // Outward-canted panoramic 360-degree tinted ATC Control Cab Glass
  addCylinder(bGlass, 2.65, 2.15, 1.85, 12, atcX, 12.9, atcZ)
  addCylinder(bGlow, 1.9, 1.9, 0.32, 12, atcX, 13.5, atcZ)
  // Cantilevered ATC roof visor + spherical white Airport Surface Radar Dome (Radome) + Spire
  addCylinder(bRoof, 2.95, 2.75, 0.34, 12, atcX, 14.0, atcZ)
  addSphere(bRoof, 0.72, 12, atcX - 0.45, 14.75, atcZ) // radar dome
  addCylinder(bMul, 0.04, 0.08, 2.2, 8, atcX + 0.65, 15.2, atcZ) // VHF antenna mast

  const mRoof = finalizeMesh('Airport_WingRoof', bRoof, MAT.roofCladding)
  const mSky = finalizeMesh('Airport_Skylight', bSky, MAT.skylightGlass)
  const mGlass = finalizeMesh('Facade_Glass', bGlass, MAT.curtainGlass)
  const mMul = finalizeMesh('Facade_Mullions', bMul, MAT.mullionAlum)
  const mGlow = finalizeMesh('Facade_InteriorGlow', bGlow, MAT.interiorWarmGlow)
  ;[mRoof, mSky, mGlass, mMul, mGlow].forEach((m) => m && facadeGroup.add(m))
}
root.add(facadeGroup)

// ----------------------------------------------------------------------------
// 3. STRUCTURAL FRAMEWORK (Long-Span Gull-Wing Steel Trusses, Y-Tree Columns, Decks)
// ----------------------------------------------------------------------------
const structGroup = new THREE.Group()
structGroup.name = 'StructuralFrame'
{
  // Twin Airport Vertical Escalator/Elevator/MEP Service Cores + ATC Structural Core
  const bCore = []
  for (const cx of [-4.6, 4.6]) {
    addBox(bCore, 1.8, 6.2, 1.9, cx, 3.35, 0.0)
  }
  addCylinder(bCore, 0.75, 1.15, 10.6, 10, 14.6, 5.5, -2.2) // ATC inner core
  const coreMesh = finalizeMesh('Struct_Core', bCore, MAT.concreteSlab)
  if (coreMesh) structGroup.add(coreMesh)

  const colXs = [-10.4, -5.2, 0.0, 5.2, 10.4]

  // Level 0 (Ground Baggage Handling & Utility Plant Deck) -> Struct_Floor_0
  {
    const f0 = new THREE.Group()
    f0.name = 'Struct_Floor_0'
    const bSlab = []
    const bSteel = []
    addBox(bSlab, HALF_W * 2 - 0.15, 0.22, HALF_D * 2 - 0.15, 0, LEVEL_Y[0], 0)
    for (const cx of colXs) {
      for (const cz of [-3.6, 0.0, 3.6]) {
        if (Math.abs(cz) < 0.5 && (Math.abs(cx + 4.6) < 1.2 || Math.abs(cx - 4.6) < 1.2)) continue
        addWideFlange(bSteel, 0.32, 0.32, 0.05, 0.05, 2.5, cx, 1.5, cz)
      }
      addWideFlange(bSteel, 0.2, 0.3, 0.038, 0.042, 7.6, cx, 2.55, 0, Math.PI / 2, 0, 0)
    }
    for (const cz of [-3.6, 0.0, 3.6]) {
      addWideFlange(bSteel, 0.2, 0.3, 0.038, 0.042, 21.0, 0, 2.55, cz, 0, 0, Math.PI / 2)
    }
    const mS = finalizeMesh('Struct_Steel_F0', bSteel, MAT.structuralSteel)
    const mD = finalizeMesh('Struct_Slab_F0', bSlab, MAT.concreteSlab)
    if (mS) f0.add(mS)
    if (mD) f0.add(mD)
    structGroup.add(f0)
  }

  // Level 1 (Main Departures Concourse + Sculptural Branching Y-Tree Steel Mega-Columns) -> Struct_Floor_1
  {
    const f1 = new THREE.Group()
    f1.name = 'Struct_Floor_1'
    const bSlab = []
    const bSteel = []
    addBox(bSlab, HALF_W * 2 - 0.15, 0.22, HALF_D * 2 - 0.15, 0, LEVEL_Y[1], 0)

    for (const cx of colXs) {
      for (const cz of [-3.2, 3.2]) {
        addCylinder(bSteel, 0.2, 0.26, 2.75, 12, cx, LEVEL_Y[1] + 1.38, cz)
        const nodeY = LEVEL_Y[1] + 2.65
        for (const [dx, dz] of [
          [-1.5, -1.35],
          [1.5, -1.35],
          [-1.5, 1.35],
          [1.5, 1.35],
        ]) {
          const topZ = cz + dz
          addTube(bSteel, [cx, nodeY, cz], [cx + dx, gullWingY(topZ) - 0.52, topZ], 0.09, 8)
        }
      }
    }
    const mS = finalizeMesh('Struct_Steel_F1', bSteel, MAT.structuralSteel)
    const mD = finalizeMesh('Struct_Slab_F1', bSlab, MAT.concreteSlab)
    if (mS) f1.add(mS)
    if (mD) f1.add(mD)
    structGroup.add(f1)
  }

  // Level 2 (Airside Mezzanine Lounge & Gate Skybridges) -> Struct_Floor_2
  {
    const f2 = new THREE.Group()
    f2.name = 'Struct_Floor_2'
    const bSlab = []
    const bSteel = []
    addBox(bSlab, HALF_W * 2 - 0.6, 0.2, 4.4, 0, LEVEL_Y[2], -2.0)
    for (const bx of [-6.0, 0.0, 6.0]) {
      addBox(bSlab, 2.0, 0.18, 3.8, bx, LEVEL_Y[2], 2.0)
    }
    for (const cz of [-4.0, -1.8, 0.1]) {
      addWideFlange(bSteel, 0.18, 0.26, 0.034, 0.038, 22.0, 0, LEVEL_Y[2] - 0.2, cz, 0, 0, Math.PI / 2)
    }
    const mS = finalizeMesh('Struct_Steel_F2', bSteel, MAT.structuralSteel)
    const mD = finalizeMesh('Struct_Slab_F2', bSlab, MAT.concreteSlab)
    if (mS) f2.add(mS)
    if (mD) f2.add(mD)
    structGroup.add(f2)
  }

  // Long-Span Aerodynamic Gull-Wing Tubular Steel Space-Frame Trusses -> Struct_RoofSlab
  {
    const bTruss = []
    const trussXs = [-12.0, -9.0, -6.0, -3.0, 0.0, 3.0, 6.0, 9.0, 12.0]
    const zSteps = 12
    for (const tx of trussXs) {
      for (let i = 0; i < zSteps; i++) {
        const z0 = THREE.MathUtils.lerp(-6.2, 6.2, i / zSteps)
        const z1 = THREE.MathUtils.lerp(-6.2, 6.2, (i + 1) / zSteps)
        const top0 = gullWingY(z0)
        const top1 = gullWingY(z1)
        const bot0 = top0 - 0.58
        const bot1 = top1 - 0.58
        addTube(bTruss, [tx, top0, z0], [tx, top1, z1], 0.08, 8)
        addTube(bTruss, [tx, bot0, z0], [tx, bot1, z1], 0.072, 8)
        addTube(bTruss, [tx, top0, z0], [tx, bot1, z1], 0.042, 6)
        addTube(bTruss, [tx, bot0, z0], [tx, top0, z0], 0.038, 6)
      }
    }
    // Longitudinal space-frame purlin chords
    for (const pz of [-5.6, -3.4, -1.2, 1.2, 3.4, 5.6]) {
      const py = gullWingY(pz) - 0.48
      addTube(bTruss, [-12.2, py, pz], [12.2, py, pz], 0.06, 8)
    }
    const roofMesh = finalizeMesh('Struct_RoofSlab', bTruss, MAT.structuralSteel)
    if (roofMesh) structGroup.add(roofMesh)
  }
}
root.add(structGroup)

// ----------------------------------------------------------------------------
// 4. HVAC SYSTEM (Central Chillers, Terminal AHUs, Concourse Trunks & Giant Overhead Spiral Ducts)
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
  const py = LEVEL_Y[0] + 0.12

  // West Central AHU Plant Room
  for (const az of [-2.2, 1.6]) {
    addBox(bPlant, 3.0, 1.45, 1.8, -8.2, py + 0.72, az)
    for (let l = 0; l < 4; l++) {
      addBox(bFl, 0.06, 0.07, 1.45, -9.75, py + 0.3 + l * 0.26, az)
    }
    addFlangedDuct(bSup, bFl, [-6.7, py + 0.9, az], [-4.6, py + 0.9, az], 0.56, 0.42)
  }
  // East Centrifugal Chiller Plant Room
  for (const cz of [-2.2, -0.4]) {
    addCylinder(bRet, 0.32, 0.32, 2.6, 14, 7.6, py + 0.48, cz, 0, 0, Math.PI / 2)
    addCylinder(bSup, 0.28, 0.28, 2.6, 14, 7.6, py + 1.08, cz, 0, 0, Math.PI / 2)
    addBox(bFl, 0.6, 1.3, 0.44, 9.0, py + 0.68, cz)
  }
  // Twin High-Volume Supply & Return Shafts inside Cores
  for (const sx of [-4.6, 4.6]) {
    addBox(bSup, 0.6, 6.7, 0.48, sx - 0.36, 3.9, -0.45)
    addBox(bRet, 0.54, 6.7, 0.42, sx + 0.36, 3.9, -0.45)
    for (const fy of [2.1, 4.6, 6.8]) {
      addBox(bFl, 0.7, 0.07, 0.58, sx - 0.36, fy, -0.45)
      addBox(bFl, 0.64, 0.07, 0.52, sx + 0.36, fy, -0.45)
    }
  }
  ;[
    finalizeMesh('HVAC_PlantEquip', bPlant, MAT.hvacPlant),
    finalizeMesh('HVAC_SupplyShaft', bSup, MAT.hvacSupply),
    finalizeMesh('HVAC_ReturnShaft', bRet, MAT.hvacReturn),
    finalizeMesh('HVAC_MainFlanges', bFl, MAT.hvacFlange),
  ].forEach((m) => m && plantGrp.add(m))
  hvacGroup.add(plantGrp)

  // Floor 0 & Floor 1 Rectangular SMACNA Flanged Ductwork
  for (const [idx, ductY] of [
    [0, LEVEL_Y[1] - 0.5],
    [1, LEVEL_Y[2] - 0.52],
  ]) {
    const fg = new THREE.Group()
    fg.name = `HVAC_Floor_${idx}`
    const fSup = []
    const fRet = []
    const fFl = []
    addFlangedDuct(fSup, fFl, [-10.4, ductY, -2.2], [10.4, ductY, -2.2], 0.48, 0.26)
    addFlangedDuct(fSup, fFl, [-10.4, ductY, 2.0], [10.4, ductY, 2.0], 0.44, 0.24)
    addFlangedDuct(fSup, fFl, [-4.6, ductY, -2.2], [-4.6, ductY, 2.0], 0.42, 0.24)
    addFlangedDuct(fSup, fFl, [4.6, ductY, -2.2], [4.6, ductY, 2.0], 0.42, 0.24)
    addFlangedDuct(fRet, fFl, [-9.6, ductY, -1.1], [9.6, ductY, -1.1], 0.36, 0.2)
    for (const bx of [-9.0, -5.4, -1.8, 1.8, 5.4, 9.0]) {
      addTube(fSup, [bx, ductY, -2.2], [bx, ductY, -3.8], 0.1, 8)
      addBox(fFl, 0.4, 0.055, 0.4, bx, ductY - 0.15, -3.8)
    }
    ;[
      finalizeMesh(`HVAC_Sup_F${idx}`, fSup, MAT.hvacSupply),
      finalizeMesh(`HVAC_Ret_F${idx}`, fRet, MAT.hvacReturn),
      finalizeMesh(`HVAC_Fl_F${idx}`, fFl, MAT.hvacFlange),
    ].forEach((m) => m && fg.add(m))
    hvacGroup.add(fg)
  }

  // Iconic High-Bay Airport Roof Spiral Round Trunk Ducts + Jet-Nozzle Diffusers -> HVAC_Floor_2
  {
    const fg = new THREE.Group()
    fg.name = 'HVAC_Floor_2'
    const fSup = []
    const fRet = []
    const fFl = []
    for (const dz of [-2.4, 2.4]) {
      const dy = gullWingY(dz) - 0.92
      addTube(fSup, [-10.8, dy, dz], [10.8, dy, dz], 0.29, 14)
      for (let x = -10.2; x <= 10.3; x += 2.04) {
        addCylinder(fFl, 0.33, 0.33, 0.05, 14, x, dy, dz, 0, 0, Math.PI / 2)
        addCylinder(fFl, 0.1, 0.14, 0.24, 10, x, dy - 0.26, dz, dz > 0 ? -0.42 : 0.42, 0, 0)
      }
    }
    const ry = gullWingY(0) - 0.94
    addTube(fRet, [-10.4, ry, 0], [10.4, ry, 0], 0.22, 12)
    addTube(fSup, [-4.6, ry - 0.18, -2.4], [-4.6, ry - 0.18, 2.4], 0.22, 10)
    addTube(fSup, [4.6, ry - 0.18, -2.4], [4.6, ry - 0.18, 2.4], 0.22, 10)
    ;[
      finalizeMesh('HVAC_Sup_F2', fSup, MAT.hvacSupply),
      finalizeMesh('HVAC_Ret_F2', fRet, MAT.hvacReturn),
      finalizeMesh('HVAC_Fl_F2', fFl, MAT.hvacFlange),
    ].forEach((m) => m && fg.add(m))
    hvacGroup.add(fg)
  }
}
root.add(hvacGroup)

// ----------------------------------------------------------------------------
// 5. ELECTRICAL SYSTEM (Substation Switchgear, Busways, Full-Span Ladder Trays & Lighting)
// ----------------------------------------------------------------------------
const elecGroup = new THREE.Group()
elecGroup.name = 'Electrical_System'
{
  const mainGrp = new THREE.Group()
  mainGrp.name = 'Elec_Main'
  const bCab = []
  const bTray = []
  const bCable = []
  const gy = LEVEL_Y[0] + 0.12

  for (let i = 0; i < 6; i++) {
    addBox(bCab, 0.62, 1.6, 0.7, 4.4 + i * 0.68, gy + 0.8, 2.4)
    addBox(bCable, 0.46, 0.06, 0.04, 4.4 + i * 0.68, gy + 1.38, 2.78)
  }
  for (const bx of [-3.85, 3.85]) {
    addBox(bTray, 0.24, 6.4, 0.28, bx, 3.7, 0.45)
    addBox(bCable, 0.08, 6.4, 0.18, bx + 0.14, 3.7, 0.45)
  }
  ;[
    finalizeMesh('Elec_Switchgear', bCab, MAT.elecCabinet),
    finalizeMesh('Elec_Busway', bTray, MAT.elecTray),
    finalizeMesh('Elec_BusCore', bCable, MAT.elecCable),
  ].forEach((m) => m && mainGrp.add(m))
  elecGroup.add(mainGrp)

  const trayConfigs = [
    { idx: 0, y: LEVEL_Y[1] - 0.78, zs: [-3.1, 2.9] },
    { idx: 1, y: LEVEL_Y[2] - 0.8, zs: [-3.1, 0.8] },
    { idx: 2, y: gullWingY(1.3) - 1.18, zs: [-1.3, 1.3] },
  ]
  for (const cfg of trayConfigs) {
    const fg = new THREE.Group()
    fg.name = `Elec_Floor_${cfg.idx}`
    const fTray = []
    const fCable = []
    const fLight = []
    for (const tz of cfg.zs) {
      addLadderTray(fTray, fCable, [-10.8, cfg.y, tz], [10.8, cfg.y, tz], 0.36)
      for (const lx of [-8.0, -2.7, 2.7, 8.0]) {
        addBox(fTray, 3.8, 0.05, 0.1, lx, cfg.y - 0.22, tz)
        addBox(fLight, 3.7, 0.038, 0.07, lx, cfg.y - 0.25, tz)
      }
    }
    addLadderTray(fTray, fCable, [-3.85, cfg.y, cfg.zs[0]], [-3.85, cfg.y, cfg.zs[1]], 0.3)
    addLadderTray(fTray, fCable, [3.85, cfg.y, cfg.zs[0]], [3.85, cfg.y, cfg.zs[1]], 0.3)
    ;[
      finalizeMesh(`Elec_Tray_F${cfg.idx}`, fTray, MAT.elecTray),
      finalizeMesh(`Elec_Cable_F${cfg.idx}`, fCable, MAT.elecCable),
      finalizeMesh(`Elec_Light_F${cfg.idx}`, fLight, MAT.elecLight),
    ].forEach((m) => m && fg.add(m))
    elecGroup.add(fg)
  }
}
root.add(elecGroup)

// ----------------------------------------------------------------------------
// 6. PLUMBING SYSTEM (Booster Pumps, Cold/Hot Loops & Siphonic Roof Rainwater Drainage)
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
  const gy = LEVEL_Y[0] + 0.12

  for (let p = 0; p < 3; p++) {
    addCylinder(bCold, 0.15, 0.15, 0.62, 10, -2.5 + p * 0.44, gy + 0.38, 2.4)
    addTube(bCold, [-2.5 + p * 0.44, gy + 0.7, 2.4], [-2.5 + p * 0.44, gy + 0.92, 1.95], 0.05, 8)
  }
  addTube(bCold, [-2.7, gy + 0.92, 1.95], [0.5, gy + 0.92, 1.95], 0.075, 10)
  addCylinder(bHot, 0.32, 0.32, 1.25, 12, -0.5, gy + 0.66, 2.4)

  // Siphonic Roof Rainwater Collectors along Gull-Wing Eaves + Vertical Downspouts
  for (const ez of [-4.6, 4.6]) {
    const ey = gullWingY(ez) - 0.34
    addTube(bDrain, [-11.2, ey, ez], [11.2, ey, ez], 0.085, 10)
    for (const dx of [-10.4, 0.0, 10.4]) {
      addTube(bDrain, [dx, ey, ez], [dx, gy + 0.25, ez], 0.075, 10)
    }
  }
  for (const rx of [-5.25, 5.25]) {
    addTube(bCold, [rx, gy + 0.92, -0.3], [rx, LEVEL_Y[2] + 0.2, -0.3], 0.072, 10)
    addTube(bHot, [rx + 0.22, gy + 0.92, -0.3], [rx + 0.22, LEVEL_Y[2] + 0.2, -0.3], 0.062, 10)
    addTube(bDrain, [rx - 0.25, gy + 0.2, -0.3], [rx - 0.25, LEVEL_Y[2] + 0.45, -0.3], 0.095, 10)
  }
  ;[
    finalizeMesh('Plumb_ColdRiser', bCold, MAT.plumbCold),
    finalizeMesh('Plumb_HotRiser', bHot, MAT.plumbHot),
    finalizeMesh('Plumb_DrainStack', bDrain, MAT.plumbDrain),
    finalizeMesh('Plumb_Valves', bBrass, MAT.brassValve),
  ].forEach((m) => m && plantGrp.add(m))
  plumbGroup.add(plantGrp)

  for (const [idx, py, dy] of [
    [0, LEVEL_Y[1] - 0.94, LEVEL_Y[0] + 0.4],
    [1, LEVEL_Y[2] - 0.94, LEVEL_Y[1] + 0.34],
  ]) {
    const fg = new THREE.Group()
    fg.name = `Plumb_Floor_${idx}`
    const fC = []
    const fH = []
    const fD = []
    const fB = []
    addTube(fC, [-10.2, py, -0.8], [10.2, py, -0.8], 0.058, 8)
    addTube(fH, [-10.2, py + 0.12, -1.05], [10.2, py + 0.12, -1.05], 0.05, 8)
    addValve(fC, fB, -6.2, py, -0.8, 0.062)
    addValve(fC, fB, 6.2, py, -0.8, 0.062)
    addValve(fH, fB, -6.2, py + 0.12, -1.05, 0.056)
    addTube(fD, [-10.2, dy + 0.2, -3.0], [-5.5, dy + 0.05, -0.3], 0.075, 8)
    addTube(fD, [10.2, dy + 0.2, -3.0], [5.0, dy + 0.05, -0.3], 0.075, 8)
    ;[
      finalizeMesh(`Plumb_Cold_F${idx}`, fC, MAT.plumbCold),
      finalizeMesh(`Plumb_Hot_F${idx}`, fH, MAT.plumbHot),
      finalizeMesh(`Plumb_Drain_F${idx}`, fD, MAT.plumbDrain),
      finalizeMesh(`Plumb_Valves_F${idx}`, fB, MAT.brassValve),
    ].forEach((m) => m && fg.add(m))
    plumbGroup.add(fg)
  }
}
root.add(plumbGroup)

// ----------------------------------------------------------------------------
// 7. FIRE PROTECTION SYSTEM (Fire Pump Header, Wet Risers, High-Bay & Concourse Sprinkler Grids)
// ----------------------------------------------------------------------------
const fireGroup = new THREE.Group()
fireGroup.name = 'Fire_System'
{
  const mainGrp = new THREE.Group()
  mainGrp.name = 'Fire_Main'
  const bFire = []
  const bBrass = []
  const gy = LEVEL_Y[0] + 0.12

  addCylinder(bFire, 0.24, 0.24, 1.0, 12, -7.0, gy + 0.42, 2.8, 0, 0, Math.PI / 2)
  addCylinder(bFire, 0.15, 0.15, 0.82, 10, -7.0, gy + 0.42, 3.45, 0, 0, Math.PI / 2)
  addTube(bFire, [-7.0, gy + 0.9, 2.8], [-4.1, gy + 0.9, 0.8], 0.08, 10)
  addValve(bFire, bBrass, -5.5, gy + 0.9, 1.8, 0.08)

  for (const fx of [-4.1, 4.1]) {
    addTube(bFire, [fx, gy + 0.9, 0.8], [fx, gullWingY(0.8) - 0.72, 0.8], 0.08, 12)
  }
  ;[
    finalizeMesh('Fire_MainRiser', bFire, MAT.firePipe),
    finalizeMesh('Fire_MainValves', bBrass, MAT.brassValve),
  ].forEach((m) => m && mainGrp.add(m))
  fireGroup.add(mainGrp)

  const sprLevels = [
    { idx: 0, y: LEVEL_Y[1] - 0.64, zs: [-3.4, -1.4, 1.4, 3.4], curved: false },
    { idx: 1, y: LEVEL_Y[2] - 0.66, zs: [-3.4, -1.4, 0.2], curved: false },
    { idx: 2, y: 0, zs: [-3.8, -1.8, 0.0, 1.8, 3.8], curved: true },
  ]
  for (const lv of sprLevels) {
    const fg = new THREE.Group()
    fg.name = `Fire_Floor_${lv.idx}`
    const fPipe = []
    const fBrass = []
    for (const bz of lv.zs) {
      const y = lv.curved ? gullWingY(bz) - 0.74 : lv.y
      addTube(fPipe, [-11.0, y, bz], [11.0, y, bz], 0.04, 8)
      for (let hx = -10.2; hx <= 10.3; hx += 2.55) {
        addTube(fPipe, [hx, y, bz], [hx, y - 0.15, bz], 0.015, 6)
        addSprinklerHead(fBrass, hx, y - 0.17, bz)
      }
    }
    for (const cx of [-7.5, 0.0, 7.5]) {
      for (let i = 0; i < lv.zs.length - 1; i++) {
        const z0 = lv.zs[i]
        const z1 = lv.zs[i + 1]
        const y0 = lv.curved ? gullWingY(z0) - 0.74 : lv.y
        const y1 = lv.curved ? gullWingY(z1) - 0.74 : lv.y
        addTube(fPipe, [cx, y0, z0], [cx, y1, z1], 0.05, 8)
      }
    }
    addValve(fPipe, fBrass, -4.1, lv.curved ? gullWingY(0.8) - 0.74 : lv.y, 0.8, 0.062)
    ;[
      finalizeMesh(`Fire_Pipes_F${lv.idx}`, fPipe, MAT.firePipe),
      finalizeMesh(`Fire_Heads_F${lv.idx}`, fBrass, MAT.brassValve),
    ].forEach((m) => m && fg.add(m))
    fireGroup.add(fg)
  }
}
root.add(fireGroup)

// ============================================================================
// EXPORT OPTIMIZED BINARY .GLB
// ============================================================================
const exporter = new GLTFExporter()
const outPath = path.resolve('public/models/airport-terminal-bim.glb')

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
