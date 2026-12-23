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
// HYPERSCALE GOOGLE DATA CENTER CAMPUS — ENGINEERING DIMENSIONS (meters)
// - Main White-Space Data Hall: X: -10.5..5.5 (16m wide) x Z: -4.5..5.5 (10m deep), Roof Y = 7.4m
// - Raised Access Floor Deck: Y = 1.15m (0.85m pressurized underfloor cold plenum)
// - 6 High-Density Server Rack Rows x 10 Cabinets (60 42U Racks) with Hot-Aisle Containment
// - Exterior Cooling Tower & Chiller Plant Yard (North -Z: Z = -9.6..-5.4) — 6 Cooling Towers + 4 Chillers
// - Exterior Tier-IV Electrical & Standby Generator Yard (East +X: X = 6.8..12.6) — 4 Generators + 2 MV Transformers
// - Glazed NOC / Operations Lobby on South-West corner (+Z/-X) with subtle 4-color architectural accent bar
// - Signature Google Color-Coded Pipe Bridge Gallery (Blue Cold, Red/Orange Return, Green Process, Yellow Busways)
// ============================================================================
const HALL_X0 = -10.5
const HALL_X1 = 5.5
const HALL_CX = (HALL_X0 + HALL_X1) / 2 // -2.5
const HALL_W = HALL_X1 - HALL_X0 // 16.0
const HALL_Z0 = -4.5
const HALL_Z1 = 5.5
const HALL_CZ = (HALL_Z0 + HALL_Z1) / 2 // 0.5
const HALL_D = HALL_Z1 - HALL_Z0 // 10.0
const BASE_Y = 0.3
const RAISED_Y = 1.15
const ROOF_Y = 7.4

function norm(geom) {
  let g = geom.index ? geom.toNonIndexed() : geom.clone()
  if (!g.attributes.normal) g.computeVertexNormals()
  for (const k of Object.keys(g.attributes)) {
    if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
  }
  return g
}

function addBox(b, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d)
  if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)))
  g.translate(x, y, z)
  b.push(norm(g))
}

function addCyl(b, rt, rb, len, segs, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.CylinderGeometry(rt, rb, len, segs)
  if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)))
  g.translate(x, y, z)
  b.push(norm(g))
}

function addTube(b, p1, p2, r, segs = 10) {
  const v1 = new THREE.Vector3(...p1)
  const v2 = new THREE.Vector3(...p2)
  const dir = new THREE.Vector3().subVectors(v2, v1)
  const len = dir.length()
  if (len < 0.005) return
  const g = new THREE.CylinderGeometry(r, r, len, segs)
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
  const mid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5)
  g.applyMatrix4(new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1)))
  b.push(norm(g))
}

function addWideFlange(b, fw, depth, wt, ft, len, x, y, z, rx = 0, ry = 0, rz = 0) {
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
  const g = new THREE.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false, steps: 1 })
  g.translate(0, 0, -len / 2)
  g.rotateX(Math.PI / 2)
  if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)))
  g.translate(x, y, z)
  b.push(norm(g))
}

function addLadderTray(railB, cableB, p1, p2, w = 0.36) {
  const v1 = new THREE.Vector3(...p1)
  const v2 = new THREE.Vector3(...p2)
  const dir = new THREE.Vector3().subVectors(v2, v1)
  const len = dir.length()
  if (len < 0.1) return
  const mid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5)
  const alongX = Math.abs(dir.x) >= Math.abs(dir.z)
  const hw = w / 2
  if (alongX) {
    addBox(railB, len, 0.065, 0.02, mid.x, mid.y, mid.z - hw)
    addBox(railB, len, 0.065, 0.02, mid.x, mid.y, mid.z + hw)
    const rungs = Math.max(2, Math.floor(len / 0.48))
    for (let i = 0; i <= rungs; i++) {
      addBox(railB, 0.024, 0.016, w, THREE.MathUtils.lerp(v1.x, v2.x, i / rungs), mid.y - 0.024, mid.z)
    }
    for (const off of [-0.08, 0, 0.08]) {
      addTube(cableB, [v1.x, mid.y + 0.01, mid.z + off], [v2.x, mid.y + 0.01, mid.z + off], 0.022, 6)
    }
  } else {
    addBox(railB, 0.02, 0.065, len, mid.x - hw, mid.y, mid.z)
    addBox(railB, 0.02, 0.065, len, mid.x + hw, mid.y, mid.z)
    const rungs = Math.max(2, Math.floor(len / 0.48))
    for (let i = 0; i <= rungs; i++) {
      addBox(railB, w, 0.016, 0.024, mid.x, mid.y - 0.024, THREE.MathUtils.lerp(v1.z, v2.z, i / rungs))
    }
    for (const off of [-0.08, 0, 0.08]) {
      addTube(cableB, [mid.x + off, mid.y + 0.01, v1.z], [mid.x + off, mid.y + 0.01, v2.z], 0.022, 6)
    }
  }
}

function addValve(bodyB, wheelB, x, y, z, r = 0.08) {
  addCyl(bodyB, r * 1.4, r * 1.4, 0.05, 10, x, y, z, 0, 0, Math.PI / 2)
  addCyl(bodyB, r * 0.5, r * 0.5, 0.16, 8, x, y + 0.09, z)
  const t = new THREE.TorusGeometry(r * 1.15, 0.016, 6, 12)
  t.rotateX(Math.PI / 2)
  t.translate(x, y + 0.17, z)
  wheelB.push(norm(t))
}

function finalize(name, bucket, mat) {
  if (!bucket.length) return null
  const m = mergeGeometries(bucket, false)
  if (!m) return null
  const idx = mergeVertices(m, 1e-4)
  idx.computeBoundingSphere()
  const mesh = new THREE.Mesh(idx, mat)
  mesh.name = name
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

// ============================================================================
// REALISTIC HYPERSCALE DATA CENTER MATERIALS (Iconic Google Color-Coded MEP!)
// ============================================================================
const MAT = {
  campusPad: new THREE.MeshStandardMaterial({ color: 0x1c2330, roughness: 0.88, metalness: 0.08 }),
  yardFence: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.72 }),
  claddingWhite: new THREE.MeshStandardMaterial({
    color: 0xd9e2ee,
    roughness: 0.34,
    metalness: 0.48,
    transparent: true,
    opacity: 0.94,
  }),
  claddingCharcoal: new THREE.MeshStandardMaterial({
    color: 0x2a3547,
    roughness: 0.38,
    metalness: 0.76,
    transparent: true,
    opacity: 0.95,
  }),
  glassNOC: new THREE.MeshPhysicalMaterial({
    color: 0x2b5a84,
    emissive: 0x0b223b,
    emissiveIntensity: 0.45,
    roughness: 0.09,
    metalness: 0.28,
    transparent: true,
    opacity: 0.5,
    ior: 1.5,
  }),
  // Google 4-color architectural identity accents
  gBlue: new THREE.MeshStandardMaterial({ color: 0x4285f4, emissive: 0x1d4ed8, emissiveIntensity: 0.9, roughness: 0.28 }),
  gRed: new THREE.MeshStandardMaterial({ color: 0xea4335, emissive: 0xb91c1c, emissiveIntensity: 0.9, roughness: 0.28 }),
  gYellow: new THREE.MeshStandardMaterial({ color: 0xfbbc05, emissive: 0xb45309, emissiveIntensity: 0.9, roughness: 0.28 }),
  gGreen: new THREE.MeshStandardMaterial({ color: 0x34a853, emissive: 0x15803d, emissiveIntensity: 0.9, roughness: 0.28 }),

  structuralSteel: new THREE.MeshStandardMaterial({ color: 0x8298b3, roughness: 0.32, metalness: 0.86 }),
  concreteSlab: new THREE.MeshStandardMaterial({
    color: 0x3c4a60,
    roughness: 0.8,
    metalness: 0.14,
    transparent: true,
    opacity: 0.94,
  }),
  raisedFloorTile: new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.6,
    metalness: 0.28,
    transparent: true,
    opacity: 0.88,
  }),
  serverRackBody: new THREE.MeshStandardMaterial({
    color: 0x141b26,
    roughness: 0.35,
    metalness: 0.72,
  }),
  serverLED: new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x00e5ff,
    emissiveIntensity: 1.45,
    roughness: 0.2,
  }),
  hotAisleGlass: new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.26,
  }),

  // MEP Systems (Authentic Google Data Center Color Coding!)
  hvacSupply: new THREE.MeshStandardMaterial({
    color: 0x00d4ff,
    emissive: 0x034559,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.84,
  }),
  hvacPlant: new THREE.MeshStandardMaterial({
    color: 0x566c84,
    roughness: 0.35,
    metalness: 0.74,
  }),
  hvacFlange: new THREE.MeshStandardMaterial({ color: 0xbce8f7, roughness: 0.24, metalness: 0.92 }),
  elecTray: new THREE.MeshStandardMaterial({
    color: 0xd99b26,
    emissive: 0x4a2f04,
    emissiveIntensity: 0.4,
    roughness: 0.28,
    metalness: 0.88,
  }),
  elecBusway: new THREE.MeshStandardMaterial({
    color: 0xfbbc05,
    emissive: 0x995804,
    emissiveIntensity: 0.72,
    roughness: 0.28,
    metalness: 0.65,
  }),
  elecGenBody: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.75 }),
  plumbColdBlue: new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x1e40af,
    emissiveIntensity: 0.55,
    roughness: 0.22,
    metalness: 0.55,
    transparent: true,
    opacity: 0.92,
  }),
  plumbReturnRed: new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0x9a3412,
    emissiveIntensity: 0.55,
    roughness: 0.24,
    metalness: 0.5,
    transparent: true,
    opacity: 0.92,
  }),
  plumbProcessGreen: new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x166534,
    emissiveIntensity: 0.52,
    roughness: 0.26,
    metalness: 0.48,
    transparent: true,
    opacity: 0.92,
  }),
  brassValve: new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.24, metalness: 0.92 }),
  firePipe: new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.66,
  }),
}

const root = new THREE.Group()
root.name = 'STRATUM_Google_DataCenter_BIM'

// ----------------------------------------------------------------------------
// 1. CAMPUS CONCRETE PAD & SECURITY PERIMETER CURB
// ----------------------------------------------------------------------------
const plinth = new THREE.Group()
plinth.name = 'SitePlinth'
{
  const bPad = []
  const bFence = []
  addBox(bPad, 27.5, 0.26, 20.5, 1.0, 0.13, -1.6)
  // Raised concrete utility yard curbs (Cooling Yard North + Electrical Yard East)
  addBox(bPad, 16.5, 0.18, 4.8, HALL_CX, 0.34, -7.8)
  addBox(bPad, 6.2, 0.18, 10.6, 9.6, 0.34, 0.5)
  // Perimeter security bollards along front approach (+Z)
  for (let x = -11.5; x <= 13.5; x += 2.5) {
    addCyl(bFence, 0.08, 0.09, 0.85, 8, x, 0.68, 7.6)
  }
  plinth.add(finalize('DC_CampusPad', bPad, MAT.campusPad), finalize('DC_Bollards', bFence, MAT.yardFence))
}
root.add(plinth)

// ----------------------------------------------------------------------------
// 2. EXTERIOR FACADE: HYPERSCALE DATA HALL ENVELOPE, NOC LOBBY & 4-COLOR GOOGLE BAR
// ----------------------------------------------------------------------------
const facade = new THREE.Group()
facade.name = 'ExteriorFacade'
{
  const bWhite = []
  const bChar = []
  const bGlass = []
  const bGB = []
  const bGR = []
  const bGY = []
  const bGG = []

  const hWall = ROOF_Y - BASE_Y
  const midY = BASE_Y + hWall / 2

  // Main Insulated Architectural Metal Panels encircling Data Hall
  addBox(bWhite, HALL_W, hWall, 0.16, HALL_CX, midY, HALL_Z1)
  addBox(bWhite, HALL_W, hWall, 0.16, HALL_CX, midY, HALL_Z0)
  addBox(bWhite, 0.16, hWall, HALL_D, HALL_X1, midY, HALL_CZ)
  addBox(bWhite, 0.16, hWall, HALL_D, HALL_X0, midY, HALL_CZ)

  // Architectural Rib Pilasters & Acoustic Roof Parapet Band
  for (let x = HALL_X0; x <= HALL_X1 + 0.05; x += 2.0) {
    addBox(bChar, 0.14, hWall + 0.45, 0.24, x, midY + 0.2, HALL_Z1 + 0.04)
    addBox(bChar, 0.14, hWall + 0.45, 0.24, x, midY + 0.2, HALL_Z0 - 0.04)
  }
  // Roof Insulated Deck & Acoustic Parapet Coping
  addBox(bWhite, HALL_W + 0.35, 0.22, HALL_D + 0.35, HALL_CX, ROOF_Y + 0.12, HALL_CZ)
  addBox(bChar, HALL_W + 0.45, 0.55, 0.22, HALL_CX, ROOF_Y + 0.45, HALL_Z1 + 0.08)
  addBox(bChar, HALL_W + 0.45, 0.55, 0.22, HALL_CX, ROOF_Y + 0.45, HALL_Z0 - 0.08)
  addBox(bChar, 0.22, 0.55, HALL_D + 0.45, HALL_X1 + 0.08, ROOF_Y + 0.45, HALL_CZ)
  addBox(bChar, 0.22, 0.55, HALL_D + 0.45, HALL_X0 - 0.08, ROOF_Y + 0.45, HALL_CZ)

  // Glazed Network Operations Center (NOC) & Security Entrance Pavilion (South-West +Z)
  addBox(bGlass, 6.2, 4.2, 2.4, -7.2, BASE_Y + 2.1, HALL_Z1 + 1.2)
  addBox(bChar, 6.5, 0.32, 2.7, -7.2, BASE_Y + 4.35, HALL_Z1 + 1.3)
  for (const mx of [-10.2, -8.7, -7.2, -5.7, -4.2]) {
    addBox(bChar, 0.09, 4.2, 0.14, mx, BASE_Y + 2.1, HALL_Z1 + 2.4)
  }

  // Signature Architectural 4-Color Google Infrastructure Bar along NOC Canopy & Data Hall Fascia!
  addBox(bGB, 1.45, 0.16, 0.1, -9.4, BASE_Y + 4.36, HALL_Z1 + 2.66)
  addBox(bGR, 1.45, 0.16, 0.1, -7.92, BASE_Y + 4.36, HALL_Z1 + 2.66)
  addBox(bGY, 1.45, 0.16, 0.1, -6.44, BASE_Y + 4.36, HALL_Z1 + 2.66)
  addBox(bGG, 1.45, 0.16, 0.1, -4.96, BASE_Y + 4.36, HALL_Z1 + 2.66)

  addBox(bGB, 3.6, 0.18, 0.12, -8.2, ROOF_Y + 0.45, HALL_Z1 + 0.22)
  addBox(bGR, 3.6, 0.18, 0.12, -4.4, ROOF_Y + 0.45, HALL_Z1 + 0.22)
  addBox(bGY, 3.6, 0.18, 0.12, -0.6, ROOF_Y + 0.45, HALL_Z1 + 0.22)
  addBox(bGG, 3.6, 0.18, 0.12, 3.2, ROOF_Y + 0.45, HALL_Z1 + 0.22)

  // Exterior Electrical & Cooling Yard Louvered Acoustic Screens
  for (let s = 0; s < 4; s++) {
    addBox(bChar, 6.2, 0.12, 0.12, 9.6, 1.0 + s * 0.72, 5.75, 0.3, 0, 0)
  }

  ;[
    finalize('DC_WallCladding', bWhite, MAT.claddingWhite),
    finalize('DC_MullionsParapet', bChar, MAT.claddingCharcoal),
    finalize('Facade_Glass', bGlass, MAT.glassNOC),
    finalize('DC_AccentBlue', bGB, MAT.gBlue),
    finalize('DC_AccentRed', bGR, MAT.gRed),
    finalize('DC_AccentYellow', bGY, MAT.gYellow),
    finalize('DC_AccentGreen', bGG, MAT.gGreen),
  ].forEach((m) => m && facade.add(m))
}
root.add(facade)

// ----------------------------------------------------------------------------
// 3. STRUCTURAL BIM + 60 HIGH-DENSITY SERVER RACKS IN HOT-AISLE CONTAINMENT!
// ----------------------------------------------------------------------------
const struct = new THREE.Group()
struct.name = 'StructuralFrame'
{
  // Floor 0: Foundation Concrete Slab + Raised Access Floor Pedestal Grid + 60 Server Racks!
  const f0 = new THREE.Group()
  f0.name = 'Struct_Floor_0'
  const bSlab = []
  const bRaised = []
  const bSteel = []
  const bRacks = []
  const bLEDs = []
  const bAisleGlass = []

  // Structural base slab + pressurized raised floor deck (0.85m cold-air plenum below!)
  addBox(bSlab, HALL_W - 0.1, 0.24, HALL_D - 0.1, HALL_CX, BASE_Y, HALL_CZ)
  addBox(bRaised, HALL_W - 0.4, 0.1, HALL_D - 0.4, HALL_CX, RAISED_Y, HALL_CZ)
  // Raised floor pedestal stanchions
  for (let x = HALL_X0 + 1.0; x <= HALL_X1 - 1.0; x += 2.8) {
    for (let z = HALL_Z0 + 1.0; z <= HALL_Z1 - 1.0; z += 2.5) {
      addCyl(bSteel, 0.045, 0.055, RAISED_Y - BASE_Y, 6, x, (RAISED_Y + BASE_Y) / 2, z)
    }
  }

  // Wide-Flange Perimeter & Utility Gallery Steel H-Columns (Column-free main server bay!)
  const colXs = [HALL_X0 + 0.35, -6.5, -2.5, 1.5, HALL_X1 - 0.35]
  for (const cx of colXs) {
    addWideFlange(bSteel, 0.34, 0.34, 0.055, 0.055, ROOF_Y - BASE_Y, cx, BASE_Y + (ROOF_Y - BASE_Y) / 2, HALL_Z0 + 0.35)
    addWideFlange(bSteel, 0.34, 0.34, 0.055, 0.055, ROOF_Y - BASE_Y, cx, BASE_Y + (ROOF_Y - BASE_Y) / 2, HALL_Z1 - 0.35)
  }

  // 6 HIGH-DENSITY SERVER RACK ROWS x 10 42U CABINETS (60 Server Racks inside the White Space!)
  const rowZs = [-2.8, -1.5, 0.0, 1.3, 2.8, 4.1]
  for (let r = 0; r < rowZs.length; r++) {
    const rz = rowZs[r]
    for (let c = 0; c < 10; c++) {
      const rx = -8.6 + c * 1.15
      addBox(bRacks, 0.96, 2.25, 0.85, rx, RAISED_Y + 1.18, rz)
      // Glowing telemetry blade status light strip on cold-aisle rack face
      const faceOff = r % 2 === 0 ? -0.44 : 0.44
      addBox(bLEDs, 0.08, 1.85, 0.03, rx + 0.32, RAISED_Y + 1.2, rz + faceOff)
      addBox(bLEDs, 0.56, 0.06, 0.03, rx - 0.06, RAISED_Y + 2.02, rz + faceOff)
    }
  }
  // Translucent Hot-Aisle Containment Pods capping pairs of server rows (3 hot-aisle pods!)
  for (const hz of [-2.15, 0.65, 3.45]) {
    addBox(bAisleGlass, 11.4, 0.08, 0.72, -3.42, RAISED_Y + 2.34, hz)
    addBox(bAisleGlass, 0.06, 2.25, 0.72, -9.12, RAISED_Y + 1.2, hz)
    addBox(bAisleGlass, 0.06, 2.25, 0.72, 2.28, RAISED_Y + 1.2, hz)
  }

  ;[
    finalize('DC_BaseSlab', bSlab, MAT.concreteSlab),
    finalize('DC_RaisedFloor', bRaised, MAT.raisedFloorTile),
    finalize('DC_SteelColumns', bSteel, MAT.structuralSteel),
    finalize('DC_ServerRacks', bRacks, MAT.serverRackBody),
    finalize('DC_ServerLEDs', bLEDs, MAT.serverLED),
    finalize('DC_HotAislePods', bAisleGlass, MAT.hotAisleGlass),
  ].forEach((m) => m && f0.add(m))
  struct.add(f0)

  // Long-Span Open-Web Steel Roof Trusses spanning the entire column-free Data Hall! -> Struct_RoofSlab
  const bTruss = []
  for (const tx of colXs) {
    addWideFlange(bTruss, 0.2, 0.28, 0.035, 0.04, HALL_D - 0.6, tx, ROOF_Y - 0.25, HALL_CZ, Math.PI / 2, 0, 0)
    addWideFlange(bTruss, 0.18, 0.24, 0.03, 0.035, HALL_D - 0.6, tx, ROOF_Y - 0.95, HALL_CZ, Math.PI / 2, 0, 0)
    for (let z = HALL_Z0 + 0.6; z < HALL_Z1 - 1.2; z += 1.45) {
      addTube(bTruss, [tx, ROOF_Y - 0.25, z], [tx, ROOF_Y - 0.95, z + 1.45], 0.045, 6)
      addTube(bTruss, [tx, ROOF_Y - 0.95, z], [tx, ROOF_Y - 0.25, z], 0.04, 6)
    }
  }
  for (const pz of [-3.6, -1.2, 1.2, 3.6]) {
    addTube(bTruss, [HALL_X0 + 0.35, ROOF_Y - 0.6, pz], [HALL_X1 - 0.35, ROOF_Y - 0.6, pz], 0.065, 8)
  }
  struct.add(finalize('Struct_RoofSlab', bTruss, MAT.structuralSteel))
}
root.add(struct)

// ----------------------------------------------------------------------------
// 4. HVAC & EVAPORATIVE COOLING PLANT YARD (6 Cooling Towers, 4 Chillers, CRAH Gallery, Plenums)
// ----------------------------------------------------------------------------
const hvac = new THREE.Group()
hvac.name = 'HVAC_System'
{
  const plantGrp = new THREE.Group()
  plantGrp.name = 'HVAC_Penthouse'
  const bPlant = []
  const bSup = []
  const bFl = []

  // 6 Massive Evaporative Cooling Towers lined symmetrically along North Cooling Yard (-Z)!
  for (let i = 0; i < 6; i++) {
    const cx = -9.2 + i * 2.7
    const cz = -8.4
    addBox(bPlant, 2.25, 2.35, 2.25, cx, 0.45 + 1.18, cz)
    addCyl(bPlant, 0.88, 1.02, 0.85, 16, cx, 0.45 + 2.75, cz) // fan shroud
    addCyl(bFl, 0.72, 0.72, 0.08, 12, cx, 0.45 + 2.85, cz) // fan rotor hub
    // Intake louver slats
    for (let l = 0; l < 4; l++) {
      addBox(bFl, 1.9, 0.07, 0.06, cx, 0.75 + l * 0.38, cz - 1.15)
    }
  }

  // 4 Centrifugal Chiller Barrels between Cooling Towers & Data Hall
  for (let i = 0; i < 4; i++) {
    const cx = -7.6 + i * 3.4
    const cz = -5.75
    addCyl(bPlant, 0.36, 0.36, 2.4, 14, cx, 1.05, cz, 0, 0, Math.PI / 2)
    addCyl(bSup, 0.32, 0.32, 2.4, 14, cx, 1.78, cz, 0, 0, Math.PI / 2)
    addBox(bFl, 0.6, 1.45, 0.5, cx + 1.35, 1.22, cz)
  }

  // 6 CRAH (Computer Room Air Handler) Units along East/West Gallery feeding Underfloor Cold Plenum
  for (let i = 0; i < 5; i++) {
    const cz = -3.0 + i * 1.85
    addBox(bPlant, 1.35, 2.6, 1.45, 4.35, RAISED_Y + 1.3, cz)
    addBox(bSup, 0.9, 0.65, 1.1, 4.35, RAISED_Y - 0.35, cz) // cold air supply discharge under floor
  }

  ;[
    finalize('DC_CoolingTowersAndCRAHs', bPlant, MAT.hvacPlant),
    finalize('DC_ChillersAndSupply', bSup, MAT.hvacSupply),
    finalize('DC_HVACFlanges', bFl, MAT.hvacFlange),
  ].forEach((m) => m && plantGrp.add(m))
  hvac.add(plantGrp)

  // Overhead Hot-Aisle Extraction Plenums & Return Air Trunks -> HVAC_Floor_1
  const hf = new THREE.Group()
  hf.name = 'HVAC_Floor_1'
  const bDuct = []
  const bFl2 = []
  for (const hz of [-2.15, 0.65, 3.45]) {
    addBox(bDuct, 12.6, 0.46, 0.72, -2.8, 5.45, hz)
    // Vertical hot-aisle extraction chimneys rising from containment pods into overhead trunk!
    for (const dx of [-7.5, -3.5, 0.5]) {
      addBox(bDuct, 0.55, 1.95, 0.55, dx, 4.45, hz)
      addBox(bFl2, 0.66, 0.06, 0.66, dx, 4.45, hz)
    }
    for (let x = -8.6; x <= 3.2; x += 1.95) {
      addBox(bFl2, 0.06, 0.54, 0.8, x, 5.45, hz)
    }
  }
  // Main East Return Header connecting all 3 hot-aisle trunks into CRAH gallery
  addBox(bDuct, 0.78, 0.54, 8.2, 3.85, 5.45, 0.65)
  hf.add(finalize('DC_HotAisleDucts', bDuct, MAT.hvacSupply), finalize('DC_DuctFlanges', bFl2, MAT.hvacFlange))
  hvac.add(hf)
}
root.add(hvac)

// ----------------------------------------------------------------------------
// 5. TIER-IV N+2 ELECTRICAL YARD (4 Diesel Generators, 2 MV Transformers, UPS & Dual A+B Busways)
// ----------------------------------------------------------------------------
const elec = new THREE.Group()
elec.name = 'Electrical_System'
{
  const mainGrp = new THREE.Group()
  mainGrp.name = 'Elec_Main'
  const bGen = []
  const bTray = []
  const bBus = []

  // 4 Heavy Standby Diesel Generator Acoustic Enclosures + Vertical Exhaust Stacks (East Electrical Yard!)
  for (let i = 0; i < 4; i++) {
    const gz = -3.4 + i * 2.55
    addBox(bGen, 3.6, 2.05, 1.75, 10.2, 0.45 + 1.02, gz)
    addCyl(bGen, 0.16, 0.2, 2.8, 10, 11.4, 0.45 + 3.1, gz) // exhaust stack
    addBox(bBus, 2.4, 0.18, 0.24, 7.6, 2.8, gz) // feeder busduct entering Data Hall
  }
  // 2 High-Voltage MV Step-Down Substation Transformers with Cooling Radiators
  for (const tz of [-2.0, 2.4]) {
    addBox(bGen, 1.55, 1.85, 1.65, 7.2, 0.45 + 0.92, tz)
    for (let fin = -0.6; fin <= 0.65; fin += 0.25) {
      addBox(bTray, 0.05, 1.45, 1.85, 7.2 + fin, 0.45 + 0.92, tz)
    }
  }
  ;[
    finalize('DC_GeneratorsAndTransformers', bGen, MAT.elecGenBody),
    finalize('DC_TransformerFins', bTray, MAT.elecTray),
    finalize('DC_FeederBusducts', bBus, MAT.elecBusway),
  ].forEach((m) => m && mainGrp.add(m))
  elec.add(mainGrp)

  // Overhead Dual Redundant A+B 415V Power Busways & Fiber Ladder Cable Trays above ALL 6 Server Rows! -> Elec_Floor_1
  const ef = new THREE.Group()
  ef.name = 'Elec_Floor_1'
  const bT = []
  const bC = []
  const bB = []

  // Main East Power Distribution Bus Spine
  addBox(bB, 0.34, 0.22, 8.6, 3.15, 4.35, 0.65)
  const rowZs = [-2.8, -1.5, 0.0, 1.3, 2.8, 4.1]
  for (const rz of rowZs) {
    // Yellow A+B Overhead Busway Track directly above server row
    addBox(bB, 12.2, 0.14, 0.18, -3.1, 4.35, rz)
    // Parallel Perforated Fiber/Power Ladder Cable Tray
    addLadderTray(bT, bC, [-9.2, 4.72, rz], [3.15, 4.72, rz], 0.36)
  }
  ef.add(
    finalize('DC_LadderTrays', bT, MAT.elecTray),
    finalize('DC_FiberCables', bC, MAT.elecBusway),
    finalize('DC_OverheadBusways', bB, MAT.elecBusway)
  )
  elec.add(ef)
}
root.add(elec)

// ----------------------------------------------------------------------------
// 6. SIGNATURE GOOGLE COLOR-CODED CHILLED & PROCESS WATER PIPE GALLERY (Blue / Red-Orange / Green)
// ----------------------------------------------------------------------------
const plumb = new THREE.Group()
plumb.name = 'Plumbing_System'
{
  const plantGrp = new THREE.Group()
  plantGrp.name = 'Plumb_Plant'
  const bBlue = []
  const bRed = []
  const bGreen = []
  const bBrass = []

  // Exterior Chilled-Water Circulation Pump Skid + Header Bridge connecting all 6 Cooling Towers & 4 Chillers!
  addTube(bBlue, [-9.6, 3.6, -6.9], [4.6, 3.6, -6.9], 0.16, 12) // Main Blue Cold Supply Header
  addTube(bRed, [-9.6, 4.15, -6.9], [4.6, 4.15, -6.9], 0.16, 12) // Main Warm Return Header
  addTube(bGreen, [-9.6, 3.05, -6.9], [4.6, 3.05, -6.9], 0.13, 12) // Main Green Process Makeup Water Header

  // Drop risers into all 6 Cooling Towers
  for (let i = 0; i < 6; i++) {
    const cx = -9.2 + i * 2.7
    addTube(bBlue, [cx - 0.25, 3.6, -6.9], [cx - 0.25, 2.2, -7.3], 0.1, 8)
    addTube(bRed, [cx + 0.25, 4.15, -6.9], [cx + 0.25, 2.6, -7.3], 0.1, 8)
    addTube(bGreen, [cx, 3.05, -6.9], [cx, 1.4, -7.3], 0.08, 8)
    addValve(bBlue, bBrass, cx - 0.25, 3.6, -6.9, 0.11)
  }

  // Dramatic Elevated Overhead Pipe Bridge entering Data Hall from Cooling Yard!
  for (const bx of [-7.8, -2.5, 3.2]) {
    addTube(bBlue, [bx - 0.28, 3.6, -6.9], [bx - 0.28, 3.6, -4.3], 0.14, 10)
    addTube(bRed, [bx + 0.28, 4.15, -6.9], [bx + 0.28, 4.15, -4.3], 0.14, 10)
    addTube(bGreen, [bx, 3.05, -6.9], [bx, 3.05, -4.3], 0.11, 10)
  }
  ;[
    finalize('DC_PipeBridgeBlue', bBlue, MAT.plumbColdBlue),
    finalize('DC_PipeBridgeRed', bRed, MAT.plumbReturnRed),
    finalize('DC_PipeBridgeGreen', bGreen, MAT.plumbProcessGreen),
    finalize('DC_PipeValves', bBrass, MAT.brassValve),
  ].forEach((m) => m && plantGrp.add(m))
  plumb.add(plantGrp)

  // Internal Data Hall Color-Coded Cooling & Liquid-Cooling Distribution Loops -> Plumb_Floor_1
  const pf = new THREE.Group()
  pf.name = 'Plumb_Floor_1'
  const fB = []
  const fR = []
  const fG = []
  const fV = []

  // Main North & East Interior Pipe Galleries feeding CRAHs & Liquid-Cooling Manifolds
  addTube(fB, [-9.2, 3.6, -4.0], [4.2, 3.6, -4.0], 0.13, 10)
  addTube(fR, [-9.2, 4.05, -4.0], [4.2, 4.05, -4.0], 0.13, 10)
  addTube(fG, [-9.2, 3.18, -4.0], [4.2, 3.18, -4.0], 0.1, 10)

  addTube(fB, [4.2, 3.6, -4.0], [4.2, 3.6, 4.8], 0.12, 10)
  addTube(fR, [4.2, 4.05, -4.0], [4.2, 4.05, 4.8], 0.12, 10)
  addTube(fG, [4.2, 3.18, -4.0], [4.2, 3.18, 4.8], 0.095, 10)

  // Direct-to-Chip Liquid Cooling Underfloor Loops beneath all 3 Server Row Pairs
  for (const rz of [-2.15, 0.65, 3.45]) {
    addTube(fB, [-9.0, 0.72, rz - 0.18], [4.2, 0.72, rz - 0.18], 0.075, 8)
    addTube(fR, [-9.0, 0.72, rz + 0.18], [4.2, 0.72, rz + 0.18], 0.075, 8)
    addValve(fB, fV, 3.2, 0.72, rz - 0.18, 0.08)
  }
  pf.add(
    finalize('DC_IntColdBlue', fB, MAT.plumbColdBlue),
    finalize('DC_IntReturnRed', fR, MAT.plumbReturnRed),
    finalize('DC_IntProcessGreen', fG, MAT.plumbProcessGreen),
    finalize('DC_IntValves', fV, MAT.brassValve)
  )
  plumb.add(pf)
}
root.add(plumb)

// ----------------------------------------------------------------------------
// 7. FIRE SUPPRESSION (Clean-Agent FM-200 Cylinder Bank + Double-Interlock Pre-Action Sprinkler Grid)
// ----------------------------------------------------------------------------
const fire = new THREE.Group()
fire.name = 'Fire_System'
{
  const mainGrp = new THREE.Group()
  mainGrp.name = 'Fire_Main'
  const bFire = []
  const bBrass = []

  // Bank of 8 High-Pressure Red Clean-Agent FM-200 / Novec 1230 Gas Cylinders on West Utility Wall!
  for (let i = 0; i < 8; i++) {
    const fz = -3.4 + i * 0.65
    addCyl(bFire, 0.2, 0.2, 1.75, 12, -9.85, RAISED_Y + 0.9, fz)
    addTube(bBrass, [-9.85, RAISED_Y + 1.8, fz], [-9.85, RAISED_Y + 2.25, fz], 0.035, 6)
  }
  addTube(bFire, [-9.85, RAISED_Y + 2.25, -3.5], [-9.85, RAISED_Y + 2.25, 1.4], 0.085, 10)
  addTube(bFire, [-9.85, RAISED_Y + 2.25, -1.0], [-9.85, 6.05, -1.0], 0.09, 10)
  addValve(bFire, bBrass, -9.85, 4.2, -1.0, 0.085)

  mainGrp.add(finalize('DC_CleanAgentCylinders', bFire, MAT.firePipe), finalize('DC_FireValves', bBrass, MAT.brassValve))
  fire.add(mainGrp)

  // Overhead Pre-Action Sprinkler & Clean-Agent Nozzle Grid spanning all 6 Server Aisles -> Fire_Floor_1
  const ff = new THREE.Group()
  ff.name = 'Fire_Floor_1'
  const bP = []
  const bH = []
  addTube(bP, [-9.85, 6.05, -3.8], [-9.85, 6.05, 4.8], 0.075, 10)
  addTube(bP, [4.6, 6.05, -3.8], [4.6, 6.05, 4.8], 0.075, 10)
  for (const fz of [-3.4, -1.6, 0.2, 2.0, 3.8]) {
    addTube(bP, [-9.85, 6.05, fz], [4.6, 6.05, fz], 0.045, 8)
    for (let x = -8.6; x <= 3.6; x += 2.44) {
      addTube(bP, [x, 6.05, fz], [x, 5.82, fz], 0.018, 6)
      addCyl(bH, 0.045, 0.045, 0.04, 8, x, 5.8, fz)
    }
  }
  ff.add(finalize('DC_FireSprinklerGrid', bP, MAT.firePipe), finalize('DC_FireNozzles', bH, MAT.brassValve))
  fire.add(ff)
}
root.add(fire)

// ============================================================================
// EXPORT OPTIMIZED BINARY .GLB
// ============================================================================
const exporter = new GLTFExporter()
const outPath = path.resolve('public/models/google-datacenter-bim.glb')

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
