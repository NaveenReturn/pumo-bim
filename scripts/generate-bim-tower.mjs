import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Lightweight FileReader polyfill for Node.js so GLTFExporter binary:true works seamlessly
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
// BUILDING ARCHITECTURAL CONSTANTS (meters, centered at X=0, Z=0, base Y=0)
// ============================================================================
const FLOOR_ELEVATIONS = [0.45, 3.25, 5.6, 7.95, 10.3] // 5 floor slab top elevations
const FLOOR_HEIGHTS = [2.8, 2.35, 2.35, 2.35, 2.35]
const ROOF_Y = 12.65
const HALF_W = 5.4 // Total width 10.8m
const HALF_D = 4.2 // Total depth 8.4m
const COL_X = [-4.8, -1.6, 1.6, 4.8]
const COL_Z = [-3.6, 0.0, 3.6]

// ============================================================================
// GEOMETRY BUILDER UTILITIES (authentic engineered profiles, zero lazy cubes)
// ============================================================================
function normalizeForMerge(geom) {
  let g = geom.index ? geom.toNonIndexed() : geom.clone()
  if (!g.attributes.normal) g.computeVertexNormals()
  // Remove unused UV attribute to reduce GLB binary footprint by ~25%
  for (const key of Object.keys(g.attributes)) {
    if (key !== 'position' && key !== 'normal') {
      g.deleteAttribute(key)
    }
  }
  return g
}

function addBox(bucket, w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d)
  if (rx || ry || rz) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))
    g.applyMatrix4(m)
  }
  g.translate(x, y, z)
  bucket.push(normalizeForMerge(g))
}

function addCylinder(bucket, rTop, rBot, len, segs, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.CylinderGeometry(rTop, rBot, len, segs)
  if (rx || ry || rz) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))
    g.applyMatrix4(m)
  }
  g.translate(x, y, z)
  bucket.push(normalizeForMerge(g))
}

function addTubeSegment(bucket, p1, p2, radius, segs = 10) {
  const v1 = new THREE.Vector3(...p1)
  const v2 = new THREE.Vector3(...p2)
  const dir = new THREE.Vector3().subVectors(v2, v1)
  const len = dir.length()
  if (len < 0.001) return
  const g = new THREE.CylinderGeometry(radius, radius, len, segs)
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
  const mid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5)
  const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1))
  g.applyMatrix4(mat)
  bucket.push(normalizeForMerge(g))
}

function addElbowSphere(bucket, p, radius) {
  const g = new THREE.SphereGeometry(radius * 1.06, 8, 8)
  g.translate(p[0], p[1], p[2])
  bucket.push(normalizeForMerge(g))
}

/**
 * Creates a true wide-flange I-beam / H-column geometry along the Y axis
 */
function addWideFlangeMember(bucket, flangeW, depth, webT, flangeT, length, x, y, z, rx = 0, ry = 0, rz = 0) {
  const hw = flangeW / 2
  const hd = depth / 2
  const wt = webT / 2
  const shape = new THREE.Shape()
  shape.moveTo(-hw, -hd)
  shape.lineTo(hw, -hd)
  shape.lineTo(hw, -hd + flangeT)
  shape.lineTo(wt, -hd + flangeT)
  shape.lineTo(wt, hd - flangeT)
  shape.lineTo(hw, hd - flangeT)
  shape.lineTo(hw, hd)
  shape.lineTo(-hw, hd)
  shape.lineTo(-hw, hd - flangeT)
  shape.lineTo(-wt, hd - flangeT)
  shape.lineTo(-wt, -hd + flangeT)
  shape.lineTo(-hw, -hd + flangeT)
  shape.closePath()

  const g = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false, steps: 1 })
  // Center extrusion along Z, then rotate so length runs along Y by default
  g.translate(0, 0, -length / 2)
  g.rotateX(Math.PI / 2)
  if (rx || ry || rz) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))
    g.applyMatrix4(m)
  }
  g.translate(x, y, z)
  bucket.push(normalizeForMerge(g))
}

/**
 * Creates a flanged rectangular HVAC duct segment along X or Z with realistic SMACNA flange collars
 */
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
    const steps = Math.max(2, Math.floor(len / 1.15))
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const fx = THREE.MathUtils.lerp(v1.x, v2.x, t)
      addBox(flangeBucket, 0.045, height + 0.055, width + 0.055, fx, mid.y, mid.z)
    }
  } else {
    addBox(bucket, width, height, len, mid.x, mid.y, mid.z)
    const steps = Math.max(2, Math.floor(len / 1.15))
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const fz = THREE.MathUtils.lerp(v1.z, v2.z, t)
      addBox(flangeBucket, width + 0.055, height + 0.055, 0.045, mid.x, mid.y, fz)
    }
  }
}

/**
 * Creates a realistic perforated ladder cable tray (twin side rails + rungs + cable bundle)
 */
function addLadderTray(railBucket, cableBucket, p1, p2, trayWidth = 0.34) {
  const v1 = new THREE.Vector3(...p1)
  const v2 = new THREE.Vector3(...p2)
  const dir = new THREE.Vector3().subVectors(v2, v1)
  const len = dir.length()
  if (len < 0.1) return
  const mid = new THREE.Vector3().addVectors(v1, v2).multiplyScalar(0.5)
  const alongX = Math.abs(dir.x) >= Math.abs(dir.z)
  const railH = 0.065
  const railT = 0.018
  const hw = trayWidth / 2

  if (alongX) {
    addBox(railBucket, len, railH, railT, mid.x, mid.y, mid.z - hw)
    addBox(railBucket, len, railH, railT, mid.x, mid.y, mid.z + hw)
    const rungCount = Math.max(2, Math.floor(len / 0.36))
    for (let i = 0; i <= rungCount; i++) {
      const rx = THREE.MathUtils.lerp(v1.x, v2.x, i / rungCount)
      addBox(railBucket, 0.022, 0.016, trayWidth, rx, mid.y - railH * 0.35, mid.z)
    }
    // 3 power cable runs resting cleanly inside the ladder tray
    for (const offset of [-0.08, 0, 0.08]) {
      addTubeSegment(cableBucket, [v1.x, mid.y + 0.01, mid.z + offset], [v2.x, mid.y + 0.01, mid.z + offset], 0.022, 6)
    }
  } else {
    addBox(railBucket, railT, railH, len, mid.x - hw, mid.y, mid.z)
    addBox(railBucket, railT, railH, len, mid.x + hw, mid.y, mid.z)
    const rungCount = Math.max(2, Math.floor(len / 0.36))
    for (let i = 0; i <= rungCount; i++) {
      const rz = THREE.MathUtils.lerp(v1.z, v2.z, i / rungCount)
      addBox(railBucket, trayWidth, 0.016, 0.022, mid.x, mid.y - railH * 0.35, rz)
    }
    for (const offset of [-0.08, 0, 0.08]) {
      addTubeSegment(cableBucket, [mid.x + offset, mid.y + 0.01, v1.z], [mid.x + offset, mid.y + 0.01, v2.z], 0.022, 6)
    }
  }
}

/**
 * Adds a gate valve assembly (flanges + body + stem + handwheel)
 */
function addValve(bodyBucket, wheelBucket, x, y, z, radius = 0.075) {
  addCylinder(bodyBucket, radius * 1.45, radius * 1.45, 0.04, 10, x, y, z, 0, 0, Math.PI / 2)
  addCylinder(bodyBucket, radius * 0.55, radius * 0.55, 0.16, 8, x, y + 0.09, z)
  const torus = new THREE.TorusGeometry(radius * 1.15, 0.014, 6, 12)
  torus.rotateX(Math.PI / 2)
  torus.translate(x, y + 0.17, z)
  wheelBucket.push(normalizeForMerge(torus))
}

/**
 * Adds a brass pendant sprinkler head at (x, y, z)
 */
function addSprinklerHead(brassBucket, x, y, z) {
  addCylinder(brassBucket, 0.038, 0.032, 0.02, 8, x, y, z) // escutcheon collar
  addCylinder(brassBucket, 0.014, 0.018, 0.055, 6, x, y - 0.035, z) // frame body
  addCylinder(brassBucket, 0.034, 0.034, 0.008, 8, x, y - 0.068, z) // deflector disc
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
// MATERIALS (Realistic PBR metallic/architectural/engineering finishes)
// ============================================================================
const MAT = {
  plinthConcrete: new THREE.MeshStandardMaterial({
    name: 'Mat_PlinthConcrete',
    color: 0x222a38,
    roughness: 0.78,
    metalness: 0.14,
  }),
  plinthAccent: new THREE.MeshStandardMaterial({
    name: 'Mat_PlinthAccent',
    color: 0x00e5ff,
    emissive: 0x00c8ff,
    emissiveIntensity: 1.4,
    roughness: 0.25,
    metalness: 0.2,
  }),
  curtainGlass: new THREE.MeshPhysicalMaterial({
    name: 'Mat_CurtainGlass',
    color: 0x2a4e73,
    emissive: 0x0b1f36,
    emissiveIntensity: 0.55,
    roughness: 0.12,
    metalness: 0.35,
    transparent: true,
    opacity: 0.56,
    ior: 1.5,
  }),
  interiorGlow: new THREE.MeshStandardMaterial({
    name: 'Mat_InteriorGlow',
    color: 0xbfeaff,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.95,
    roughness: 0.3,
    metalness: 0.1,
    transparent: true,
    opacity: 0.55,
  }),
  spandrelGlass: new THREE.MeshStandardMaterial({
    name: 'Mat_SpandrelGlass',
    color: 0x1a2c42,
    emissive: 0x081626,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.78,
    transparent: true,
    opacity: 0.92,
  }),
  mullionAlum: new THREE.MeshStandardMaterial({
    name: 'Mat_MullionAlum',
    color: 0x5c728c,
    roughness: 0.28,
    metalness: 0.88,
    transparent: true,
    opacity: 1.0,
  }),
  structuralSteel: new THREE.MeshStandardMaterial({
    name: 'Mat_StructuralSteel',
    color: 0x768ca6,
    roughness: 0.34,
    metalness: 0.85,
  }),
  concreteSlab: new THREE.MeshStandardMaterial({
    name: 'Mat_ConcreteSlab',
    color: 0x3b485c,
    roughness: 0.78,
    metalness: 0.14,
    transparent: true,
    opacity: 0.94,
  }),
  concreteCore: new THREE.MeshStandardMaterial({
    name: 'Mat_ConcreteCore',
    color: 0x323e50,
    roughness: 0.75,
    metalness: 0.16,
    transparent: true,
    opacity: 0.94,
  }),
  hvacSupplyDuct: new THREE.MeshStandardMaterial({
    name: 'Mat_HVAC_Supply',
    color: 0x18c4e8,
    emissive: 0x043b4d,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.82,
  }),
  hvacReturnDuct: new THREE.MeshStandardMaterial({
    name: 'Mat_HVAC_Return',
    color: 0x2d74c4,
    emissive: 0x07234a,
    emissiveIntensity: 0.25,
    roughness: 0.34,
    metalness: 0.78,
  }),
  hvacFlange: new THREE.MeshStandardMaterial({
    name: 'Mat_HVAC_Flange',
    color: 0x9bd7e8,
    roughness: 0.25,
    metalness: 0.92,
  }),
  hvacPlantBody: new THREE.MeshStandardMaterial({
    name: 'Mat_HVAC_Plant',
    color: 0x475c70,
    roughness: 0.36,
    metalness: 0.75,
  }),
  elecTray: new THREE.MeshStandardMaterial({
    name: 'Mat_Elec_Tray',
    color: 0xb88628,
    emissive: 0x382404,
    emissiveIntensity: 0.3,
    roughness: 0.3,
    metalness: 0.88,
  }),
  elecCable: new THREE.MeshStandardMaterial({
    name: 'Mat_Elec_Cable',
    color: 0xfbbf24,
    emissive: 0x925404,
    emissiveIntensity: 0.55,
    roughness: 0.35,
    metalness: 0.5,
  }),
  elecLight: new THREE.MeshStandardMaterial({
    name: 'Mat_Elec_Light',
    color: 0xe0f7ff,
    emissive: 0x67e8f9,
    emissiveIntensity: 0.95,
    roughness: 0.2,
    metalness: 0.2,
  }),
  elecCabinet: new THREE.MeshStandardMaterial({
    name: 'Mat_Elec_Cabinet',
    color: 0x334155,
    roughness: 0.42,
    metalness: 0.78,
  }),
  plumbCold: new THREE.MeshStandardMaterial({
    name: 'Mat_Plumb_Cold',
    color: 0x2563eb,
    emissive: 0x0a2566,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.55,
    transparent: true,
    opacity: 0.86,
  }),
  plumbHot: new THREE.MeshStandardMaterial({
    name: 'Mat_Plumb_Hot',
    color: 0xf97316,
    emissive: 0x5c2105,
    emissiveIntensity: 0.35,
    roughness: 0.28,
    metalness: 0.5,
    transparent: true,
    opacity: 0.88,
  }),
  plumbDrain: new THREE.MeshStandardMaterial({
    name: 'Mat_Plumb_Drain',
    color: 0x10b981,
    emissive: 0x043d2a,
    emissiveIntensity: 0.3,
    roughness: 0.34,
    metalness: 0.45,
    transparent: true,
    opacity: 0.88,
  }),
  brassValve: new THREE.MeshStandardMaterial({
    name: 'Mat_Brass_Valve',
    color: 0xd9a441,
    roughness: 0.25,
    metalness: 0.92,
  }),
  firePipe: new THREE.MeshStandardMaterial({
    name: 'Mat_Fire_Pipe',
    color: 0xdc2626,
    emissive: 0x540a0a,
    emissiveIntensity: 0.4,
    roughness: 0.28,
    metalness: 0.65,
  }),
}

// ============================================================================
// BUILD SCENE GRAPH
// ============================================================================
const root = new THREE.Group()
root.name = 'STRATUM_BIM_Tower'

// ----------------------------------------------------------------------------
// 1. SITE PLINTH
// ----------------------------------------------------------------------------
const plinthGroup = new THREE.Group()
plinthGroup.name = 'SitePlinth'
{
  const bConcrete = []
  const bAccent = []
  // Stepped architectural podium
  addBox(bConcrete, 14.8, 0.24, 12.2, 0, 0.12, 0)
  addBox(bConcrete, 12.8, 0.22, 10.2, 0, 0.34, 0)
  // South entrance architectural steps
  for (let s = 0; s < 3; s++) {
    addBox(bConcrete, 4.4, 0.12, 0.38, 0, 0.08 + s * 0.12, 5.2 + (2 - s) * 0.36)
  }
  // Subtle illuminated perimeter architectural strip
  addBox(bAccent, 12.86, 0.03, 0.04, 0, 0.44, 5.11)
  addBox(bAccent, 12.86, 0.03, 0.04, 0, 0.44, -5.11)
  addBox(bAccent, 0.04, 0.03, 10.26, 6.41, 0.44, 0)
  addBox(bAccent, 0.04, 0.03, 10.26, -6.41, 0.44, 0)

  const m1 = finalizeMesh('Plinth_Base', bConcrete, MAT.plinthConcrete)
  const m2 = finalizeMesh('Plinth_LightStrip', bAccent, MAT.plinthAccent)
  if (m1) plinthGroup.add(m1)
  if (m2) plinthGroup.add(m2)
}
root.add(plinthGroup)

// ----------------------------------------------------------------------------
// 2. EXTERIOR FACADE (Unitized curtain wall, mullions, fins, canopy, parapet)
// ----------------------------------------------------------------------------
const facadeGroup = new THREE.Group()
facadeGroup.name = 'ExteriorFacade'
{
  const bGlass = []
  const bSpandrel = []
  const bMullions = []
  const bInteriorGlow = []

  const wallBot = FLOOR_ELEVATIONS[0]
  const wallTop = ROOF_Y
  const totalH = wallTop - wallBot
  const midY = (wallBot + wallTop) / 2

  // Subtle illuminated architectural office ceiling bands visible through curtain glass
  for (let f = 0; f < FLOOR_ELEVATIONS.length; f++) {
    const glowY = FLOOR_ELEVATIONS[f] + FLOOR_HEIGHTS[f] - 0.35
    addBox(bInteriorGlow, HALF_W * 2 - 0.55, 0.14, 0.14, 0, glowY, HALF_D - 0.25)
    addBox(bInteriorGlow, HALF_W * 2 - 0.55, 0.14, 0.14, 0, glowY, -(HALF_D - 0.25))
    addBox(bInteriorGlow, 0.14, 0.14, HALF_D * 2 - 0.55, HALF_W - 0.25, glowY, 0)
    addBox(bInteriorGlow, 0.14, 0.14, HALF_D * 2 - 0.55, -(HALF_W - 0.25), glowY, 0)
  }
  // Glowing crown accent around top parapet
  addBox(bInteriorGlow, HALF_W * 2 + 0.26, 0.06, 0.06, 0, ROOF_Y + 0.68, HALF_D + 0.1)
  addBox(bInteriorGlow, HALF_W * 2 + 0.26, 0.06, 0.06, 0, ROOF_Y + 0.68, -(HALF_D + 0.1))
  addBox(bInteriorGlow, 0.06, 0.06, HALF_D * 2 + 0.26, HALF_W + 0.1, ROOF_Y + 0.68, 0)
  addBox(bInteriorGlow, 0.06, 0.06, HALF_D * 2 + 0.26, -(HALF_W + 0.1), ROOF_Y + 0.68, 0)

  // Curtain wall glazed planes (slightly recessed behind mullions)
  const inset = 0.04
  // North & South facades
  addBox(bGlass, HALF_W * 2 - 0.12, totalH, 0.06, 0, midY, HALF_D - inset)
  addBox(bGlass, HALF_W * 2 - 0.12, totalH, 0.06, 0, midY, -(HALF_D - inset))
  // East & West facades
  addBox(bGlass, 0.06, totalH, HALF_D * 2 - 0.12, HALF_W - inset, midY, 0)
  addBox(bGlass, 0.06, totalH, HALF_D * 2 - 0.12, -(HALF_W - inset), midY, 0)

  // Spandrel bands & horizontal transoms at every floor slab
  for (let f = 0; f < FLOOR_ELEVATIONS.length; f++) {
    const sy = FLOOR_ELEVATIONS[f]
    const spandrelH = f === 0 ? 0.18 : 0.42
    // Spandrel glass bands
    addBox(bSpandrel, HALF_W * 2 + 0.02, spandrelH, 0.09, 0, sy, HALF_D)
    addBox(bSpandrel, HALF_W * 2 + 0.02, spandrelH, 0.09, 0, sy, -HALF_D)
    addBox(bSpandrel, 0.09, spandrelH, HALF_D * 2 + 0.02, HALF_W, sy, 0)
    addBox(bSpandrel, 0.09, spandrelH, HALF_D * 2 + 0.02, -HALF_W, sy, 0)

    // Mid-height architectural transom rails
    const midFloorY = sy + FLOOR_HEIGHTS[f] * 0.52
    addBox(bMullions, HALF_W * 2 + 0.08, 0.055, 0.08, 0, midFloorY, HALF_D + 0.02)
    addBox(bMullions, HALF_W * 2 + 0.08, 0.055, 0.08, 0, midFloorY, -(HALF_D + 0.02))
    addBox(bMullions, 0.08, 0.055, HALF_D * 2 + 0.08, HALF_W + 0.02, midFloorY, 0)
    addBox(bMullions, 0.08, 0.055, HALF_D * 2 + 0.08, -(HALF_W + 0.02), midFloorY, 0)
  }

  // Rhythmic vertical mullions + deep architectural brise-soleil fins
  const xStep = 1.2
  for (let x = -HALF_W; x <= HALF_W + 0.01; x += xStep) {
    const isMajor = Math.abs((x + HALF_W) % 2.4) < 0.1
    const finDepth = isMajor ? 0.28 : 0.13
    const finW = isMajor ? 0.09 : 0.055
    addBox(bMullions, finW, totalH + 0.65, finDepth, x, midY + 0.3, HALF_D + finDepth * 0.32)
    addBox(bMullions, finW, totalH + 0.65, finDepth, x, midY + 0.3, -(HALF_D + finDepth * 0.32))
  }
  const zStep = 1.2
  for (let z = -HALF_D; z <= HALF_D + 0.01; z += zStep) {
    const isMajor = Math.abs((z + HALF_D) % 2.4) < 0.1
    const finDepth = isMajor ? 0.3 : 0.14
    const finW = isMajor ? 0.09 : 0.055
    addBox(bMullions, finDepth, totalH + 0.65, finW, HALF_W + finDepth * 0.32, midY + 0.3, z)
    addBox(bMullions, finDepth, totalH + 0.65, finW, -(HALF_W + finDepth * 0.32), midY + 0.3, z)
  }

  // Roof parapet fascia & coping
  const paraY = ROOF_Y + 0.36
  addBox(bMullions, HALF_W * 2 + 0.24, 0.62, 0.22, 0, paraY, HALF_D + 0.02)
  addBox(bMullions, HALF_W * 2 + 0.24, 0.62, 0.22, 0, paraY, -(HALF_D + 0.02))
  addBox(bMullions, 0.22, 0.62, HALF_D * 2 + 0.24, HALF_W + 0.02, paraY, 0)
  addBox(bMullions, 0.22, 0.62, HALF_D * 2 + 0.24, -(HALF_W + 0.02), paraY, 0)

  // Architectural louvered screen wall on roof encircling penthouse
  const scrY = ROOF_Y + 1.05
  for (let s = 0; s < 5; s++) {
    const ly = scrY - 0.35 + s * 0.18
    addBox(bMullions, 7.6, 0.05, 0.12, -0.4, ly, 2.75, 0.35, 0, 0)
    addBox(bMullions, 7.6, 0.05, 0.12, -0.4, ly, -2.75, -0.35, 0, 0)
    addBox(bMullions, 0.12, 0.05, 5.5, -4.2, ly, 0, 0, 0, 0.35)
    addBox(bMullions, 0.12, 0.05, 5.5, 3.4, ly, 0, 0, 0, -0.35)
  }
  // Louver screen corner posts
  for (const sx of [-4.2, 3.4]) {
    for (const sz of [-2.75, 2.75]) {
      addBox(bMullions, 0.12, 1.35, 0.12, sx, ROOF_Y + 0.9, sz)
    }
  }

  // Cantilevered South Entrance Glass Canopy with steel outriggers & tension rods
  const canY = 3.1
  addBox(bMullions, 4.6, 0.12, 1.85, 0, canY, HALF_D + 0.95)
  addBox(bGlass, 4.3, 0.05, 1.6, 0, canY + 0.05, HALF_D + 0.95)
  for (const rx of [-1.7, 1.7]) {
    addTubeSegment(bMullions, [rx, canY + 0.06, HALF_D + 1.75], [rx, canY + 1.15, HALF_D + 0.05], 0.025, 6)
  }

  const mGlass = finalizeMesh('Facade_Glass', bGlass, MAT.curtainGlass)
  const mSpandrel = finalizeMesh('Facade_Spandrel', bSpandrel, MAT.spandrelGlass)
  const mMullions = finalizeMesh('Facade_Mullions', bMullions, MAT.mullionAlum)
  const mGlow = finalizeMesh('Facade_InteriorGlow', bInteriorGlow, MAT.interiorGlow)
  if (mGlass) facadeGroup.add(mGlass)
  if (mSpandrel) facadeGroup.add(mSpandrel)
  if (mMullions) facadeGroup.add(mMullions)
  if (mGlow) facadeGroup.add(mGlow)
}
root.add(facadeGroup)

// ----------------------------------------------------------------------------
// 3. STRUCTURAL FRAMEWORK (Wide-flange I-beam columns/girders, slabs, core)
// ----------------------------------------------------------------------------
const structGroup = new THREE.Group()
structGroup.name = 'StructuralFrame'
{
  // Central reinforced concrete shear core (elevator + stair + wet/dry MEP shafts)
  const bCore = []
  const coreH = ROOF_Y - FLOOR_ELEVATIONS[0] + 1.25
  const coreMidY = FLOOR_ELEVATIONS[0] + coreH / 2
  // Hollow core built from 4 shear walls
  addBox(bCore, 2.2, coreH, 0.24, 0, coreMidY, -1.05) // North core wall
  addBox(bCore, 0.24, coreH, 2.1, -1.05, coreMidY, 0) // West core wall
  addBox(bCore, 0.24, coreH, 2.1, 1.05, coreMidY, 0) // East core wall
  // South wall with elevator lobby lintel openings on each floor
  for (let f = 0; f < FLOOR_ELEVATIONS.length; f++) {
    const fy = FLOOR_ELEVATIONS[f]
    const fh = FLOOR_HEIGHTS[f]
    addBox(bCore, 0.55, fh, 0.24, -0.82, fy + fh / 2, 1.05)
    addBox(bCore, 0.55, fh, 0.24, 0.82, fy + fh / 2, 1.05)
    addBox(bCore, 1.2, 0.55, 0.24, 0, fy + fh - 0.28, 1.05)
  }
  addBox(bCore, 2.34, 0.24, 2.34, 0, ROOF_Y + 1.25, 0) // Core roof cap
  const coreMesh = finalizeMesh('Struct_Core', bCore, MAT.concreteCore)
  if (coreMesh) structGroup.add(coreMesh)

  // Per-floor steel wide-flange columns, girders, secondary beams & composite slabs
  for (let f = 0; f < FLOOR_ELEVATIONS.length; f++) {
    const floorGroup = new THREE.Group()
    floorGroup.name = `Struct_Floor_${f}`
    const bSteel = []
    const bSlab = []

    const fy = FLOOR_ELEVATIONS[f]
    const fh = FLOOR_HEIGHTS[f]
    const beamY = fy + fh - 0.18

    // Floor slab with core opening (4 composite deck panels framing the core)
    const slabT = 0.18
    addBox(bSlab, HALF_W * 2 - 0.16, slabT, 3.05, 0, fy, 2.6) // South deck
    addBox(bSlab, HALF_W * 2 - 0.16, slabT, 3.05, 0, fy, -2.6) // North deck
    addBox(bSlab, 4.18, slabT, 2.15, -3.22, fy, 0) // West deck
    addBox(bSlab, 4.18, slabT, 2.15, 3.22, fy, 0) // East deck

    // Wide-flange steel H-columns on structural grid (skip interior inside core)
    for (const cx of COL_X) {
      for (const cz of COL_Z) {
        if (Math.abs(cx) < 1.2 && Math.abs(cz) < 1.2) continue
        addWideFlangeMember(bSteel, 0.28, 0.28, 0.045, 0.045, fh, cx, fy + fh / 2, cz)
        // Base/cap gusset plates
        addBox(bSteel, 0.36, 0.035, 0.36, cx, fy + 0.1, cz)
      }
    }

    // Primary X-direction wide-flange I-beam girders
    for (const cz of COL_Z) {
      for (let i = 0; i < COL_X.length - 1; i++) {
        const x1 = COL_X[i]
        const x2 = COL_X[i + 1]
        if (Math.abs(cz) < 0.5 && Math.abs((x1 + x2) / 2) < 0.5) continue
        const span = x2 - x1
        addWideFlangeMember(bSteel, 0.2, 0.28, 0.035, 0.038, span, (x1 + x2) / 2, beamY, cz, 0, 0, Math.PI / 2)
      }
    }

    // Primary Z-direction wide-flange I-beam girders
    for (const cx of COL_X) {
      for (let j = 0; j < COL_Z.length - 1; j++) {
        const z1 = COL_Z[j]
        const z2 = COL_Z[j + 1]
        const span = z2 - z1
        addWideFlangeMember(bSteel, 0.18, 0.26, 0.032, 0.036, span, cx, beamY, (z1 + z2) / 2, Math.PI / 2, 0, 0)
      }
    }

    // Perimeter spandrel steel edge beams
    addWideFlangeMember(bSteel, 0.16, 0.24, 0.028, 0.032, HALF_W * 2 - 0.4, 0, beamY, HALF_D - 0.18, 0, 0, Math.PI / 2)
    addWideFlangeMember(bSteel, 0.16, 0.24, 0.028, 0.032, HALF_W * 2 - 0.4, 0, beamY, -(HALF_D - 0.18), 0, 0, Math.PI / 2)

    // Lateral diagonal X-bracing on outer west/east end bays (alternating floors for authentic structure)
    if (f % 2 === 0) {
      for (const sideX of [-4.8, 4.8]) {
        addTubeSegment(bSteel, [sideX, fy + 0.15, -3.5], [sideX, fy + fh - 0.2, -0.1], 0.042, 6)
        addTubeSegment(bSteel, [sideX, fy + 0.15, -0.1], [sideX, fy + fh - 0.2, -3.5], 0.042, 6)
      }
    }

    const mSteel = finalizeMesh(`Struct_Steel_F${f}`, bSteel, MAT.structuralSteel)
    const mSlab = finalizeMesh(`Struct_Slab_F${f}`, bSlab, MAT.concreteSlab)
    if (mSteel) floorGroup.add(mSteel)
    if (mSlab) floorGroup.add(mSlab)
    structGroup.add(floorGroup)
  }

  // Roof structural composite slab
  const bRoofSlab = []
  addBox(bRoofSlab, HALF_W * 2 - 0.12, 0.22, HALF_D * 2 - 0.12, 0, ROOF_Y, 0)
  const roofMesh = finalizeMesh('Struct_RoofSlab', bRoofSlab, MAT.concreteSlab)
  if (roofMesh) structGroup.add(roofMesh)
}
root.add(structGroup)

// ----------------------------------------------------------------------------
// 4. HVAC SYSTEM (Rooftop AHUs, Chillers, Cooling Towers, Risers, Flanged Ducts)
// ----------------------------------------------------------------------------
const hvacGroup = new THREE.Group()
hvacGroup.name = 'HVAC_System'
{
  // Rooftop Mechanical Plant
  const plantGroup = new THREE.Group()
  plantGroup.name = 'HVAC_Penthouse'
  const bPlant = []
  const bSupply = []
  const bReturn = []
  const bFlange = []

  const ry = ROOF_Y + 0.12
  // Twin Air Handling Units (AHU-01, AHU-02) on vibration curbs
  for (const ax of [-2.6, -0.4]) {
    addBox(bPlant, 1.65, 0.14, 2.3, ax, ry + 0.07, -1.1) // inertia curb
    addBox(bPlant, 1.55, 1.05, 2.15, ax, ry + 0.66, -1.1) // AHU insulated casing
    // Intake louver slats & inspection handles
    for (let l = 0; l < 4; l++) {
      addBox(bFlange, 1.25, 0.05, 0.06, ax, ry + 0.35 + l * 0.18, -2.2)
    }
    // Plenum supply transition hood into vertical shaft
    addFlangedDuct(bSupply, bFlange, [ax, ry + 0.65, 0.0], [ax, ry + 0.65, 0.95], 0.52, 0.42)
  }

  // Twin Cylindrical Cooling Towers (East roof bay)
  for (const cz of [-1.2, 1.1]) {
    addBox(bPlant, 1.5, 0.95, 1.5, 2.05, ry + 0.48, cz)
    addCylinder(bPlant, 0.64, 0.72, 0.55, 16, 2.05, ry + 1.2, cz) // fan shroud
    addCylinder(bFlange, 0.54, 0.54, 0.06, 12, 2.05, ry + 1.25, cz) // fan hub
    // Chilled water condenser header
    addTubeSegment(bReturn, [2.05, ry + 0.38, cz], [0.95, ry + 0.38, cz], 0.09, 10)
  }

  // Twin Centrifugal Chiller Barrels (South-West roof bay)
  for (const cx of [-2.7, -1.1]) {
    addBox(bPlant, 1.1, 0.12, 1.9, cx, ry + 0.06, 1.45)
    addCylinder(bReturn, 0.24, 0.24, 1.75, 14, cx - 0.22, ry + 0.42, 1.45, Math.PI / 2, 0, 0)
    addCylinder(bSupply, 0.22, 0.22, 1.75, 14, cx + 0.24, ry + 0.42, 1.45, Math.PI / 2, 0, 0)
    addBox(bFlange, 0.48, 0.58, 0.32, cx, ry + 0.82, 1.25) // compressor/VFD cabinet
  }

  // Vertical Main Supply & Return Duct Shafts (running cleanly along West side of core)
  const shaftTop = ry + 0.65
  const shaftBot = FLOOR_ELEVATIONS[0] + 1.85
  const shaftH = shaftTop - shaftBot
  const shaftMidY = (shaftTop + shaftBot) / 2
  addBox(bSupply, 0.48, shaftH, 0.38, -1.42, shaftMidY, -0.45)
  addBox(bReturn, 0.44, shaftH, 0.34, -1.42, shaftMidY, 0.45)
  // Horizontal shaft joint flanges at every floor
  for (const fy of FLOOR_ELEVATIONS) {
    addBox(bFlange, 0.56, 0.05, 0.46, -1.42, fy + 1.1, -0.45)
    addBox(bFlange, 0.52, 0.05, 0.42, -1.42, fy + 1.1, 0.45)
  }

  const mPlant = finalizeMesh('HVAC_PlantEquip', bPlant, MAT.hvacPlantBody)
  const mSupMain = finalizeMesh('HVAC_SupplyRiser', bSupply, MAT.hvacSupplyDuct)
  const mRetMain = finalizeMesh('HVAC_ReturnRiser', bReturn, MAT.hvacReturnDuct)
  const mFlMain = finalizeMesh('HVAC_MainFlanges', bFlange, MAT.hvacFlange)
  if (mPlant) plantGroup.add(mPlant)
  if (mSupMain) plantGroup.add(mSupMain)
  if (mRetMain) plantGroup.add(mRetMain)
  if (mFlMain) plantGroup.add(mFlMain)
  hvacGroup.add(plantGroup)

  // Per-floor Ceiling Plenum HVAC Ductwork (Zone Y = ceiling - 0.44m, cleanly below beams!)
  for (let f = 0; f < FLOOR_ELEVATIONS.length; f++) {
    const fGroup = new THREE.Group()
    fGroup.name = `HVAC_Floor_${f}`
    const fSup = []
    const fRet = []
    const fFl = []

    const ductY = FLOOR_ELEVATIONS[f] + FLOOR_HEIGHTS[f] - 0.56

    // Main Supply Ring Trunk (North & South corridors + West/East distribution headers)
    addFlangedDuct(fSup, fFl, [-1.42, ductY, -0.45], [-1.42, ductY, -2.1], 0.4, 0.24)
    addFlangedDuct(fSup, fFl, [-4.15, ductY, -2.1], [4.15, ductY, -2.1], 0.36, 0.22)
    addFlangedDuct(fSup, fFl, [3.6, ductY, -2.1], [3.6, ductY, 2.1], 0.32, 0.2)
    addFlangedDuct(fSup, fFl, [-4.15, ductY, 2.1], [4.15, ductY, 2.1], 0.34, 0.22)
    addFlangedDuct(fSup, fFl, [-3.6, ductY, -2.1], [-3.6, ductY, 2.1], 0.3, 0.2)

    // Return Air Trunk (parallel inner corridor)
    addFlangedDuct(fRet, fFl, [-1.42, ductY, 0.45], [-1.42, ductY, 1.55], 0.34, 0.2)
    addFlangedDuct(fRet, fFl, [-3.1, ductY, 1.55], [3.1, ductY, 1.55], 0.28, 0.18)

    // Branch spiral ducts, VAV boxes, and square ceiling supply diffusers in every office bay
    const branchX = [-4.1, -2.2, 0.0, 2.2, 4.1]
    for (const bx of branchX) {
      // North perimeter branch + VAV + diffuser
      addTubeSegment(fSup, [bx, ductY, -2.1], [bx, ductY, -3.25], 0.085, 8)
      addBox(fFl, 0.24, 0.2, 0.28, bx, ductY, -2.65) // VAV control box
      addBox(fFl, 0.38, 0.05, 0.38, bx, ductY - 0.16, -3.25) // louvered ceiling diffuser
      addTubeSegment(fSup, [bx, ductY, -3.25], [bx, ductY - 0.15, -3.25], 0.075, 8)

      // South perimeter branch + VAV + diffuser
      addTubeSegment(fSup, [bx, ductY, 2.1], [bx, ductY, 3.25], 0.085, 8)
      addBox(fFl, 0.24, 0.2, 0.28, bx, ductY, 2.65)
      addBox(fFl, 0.38, 0.05, 0.38, bx, ductY - 0.16, 3.25)
      addTubeSegment(fSup, [bx, ductY, 3.25], [bx, ductY - 0.15, 3.25], 0.075, 8)
    }

    const mSup = finalizeMesh(`HVAC_Sup_F${f}`, fSup, MAT.hvacSupplyDuct)
    const mRet = finalizeMesh(`HVAC_Ret_F${f}`, fRet, MAT.hvacReturnDuct)
    const mFl = finalizeMesh(`HVAC_Fl_F${f}`, fFl, MAT.hvacFlange)
    if (mSup) fGroup.add(mSup)
    if (mRet) fGroup.add(mRet)
    if (mFl) fGroup.add(mFl)
    hvacGroup.add(fGroup)
  }
}
root.add(hvacGroup)

// ----------------------------------------------------------------------------
// 5. ELECTRICAL SYSTEM (LV Switchgear, Busways, Ladder Trays, Linear Lighting)
// ----------------------------------------------------------------------------
const elecGroup = new THREE.Group()
elecGroup.name = 'Electrical_System'
{
  const mainGroup = new THREE.Group()
  mainGroup.name = 'Elec_Main'
  const bCab = []
  const bTray = []
  const bCable = []

  // Ground-floor LV Switchgear Room (East side of core, Y = 0.55)
  const gy = FLOOR_ELEVATIONS[0] + 0.1
  for (let i = 0; i < 4; i++) {
    addBox(bCab, 0.52, 1.55, 0.62, 2.15 + i * 0.56, gy + 0.78, 0.65)
    addBox(bCable, 0.38, 0.05, 0.03, 2.15 + i * 0.56, gy + 1.32, 0.98) // live status bar
  }
  // Cast-resin dry transformer coils
  for (const tx of [2.4, 2.85, 3.3]) {
    addCylinder(bTray, 0.18, 0.18, 0.95, 12, tx, gy + 0.55, -0.55)
  }
  addBox(bCab, 1.4, 0.12, 0.8, 2.85, gy + 0.06, -0.55)

  // Vertical 3200A Copper Busduct Riser (East wall of core)
  const busBot = gy + 1.5
  const busTop = FLOOR_ELEVATIONS[FLOOR_ELEVATIONS.length - 1] + 1.9
  const busH = busTop - busBot
  addBox(bTray, 0.22, busH, 0.28, 1.34, busBot + busH / 2, 0.45)
  addBox(bCable, 0.06, busH, 0.18, 1.46, busBot + busH / 2, 0.45)

  const mCab = finalizeMesh('Elec_Switchgear', bCab, MAT.elecCabinet)
  const mBus = finalizeMesh('Elec_Busway', bTray, MAT.elecTray)
  const mBusCore = finalizeMesh('Elec_BusCore', bCable, MAT.elecCable)
  if (mCab) mainGroup.add(mCab)
  if (mBus) mainGroup.add(mBus)
  if (mBusCore) mainGroup.add(mBusCore)
  elecGroup.add(mainGroup)

  // Per-floor Ladder Cable Trays, Floor Distribution Boards & Linear LED Luminaires
  for (let f = 0; f < FLOOR_ELEVATIONS.length; f++) {
    const fGroup = new THREE.Group()
    fGroup.name = `Elec_Floor_${f}`
    const fTray = []
    const fCable = []
    const fLight = []
    const fCab = []

    const fy = FLOOR_ELEVATIONS[f]
    const trayY = fy + FLOOR_HEIGHTS[f] - 0.8 // Cleanly below HVAC plenum!
    const lightY = trayY - 0.18

    // Floor Distribution Board (DB) mounted on East core wall
    addBox(fCab, 0.18, 0.72, 0.52, 1.24, fy + 1.15, 0.45)
    addTubeSegment(fCable, [1.34, fy + 1.5, 0.45], [1.34, trayY, 0.45], 0.04, 8)

    // Perimeter Ladder Cable Tray Loop (with real side rails + cross rungs + 3 cable bundles)
    addLadderTray(fTray, fCable, [1.34, trayY, 0.45], [4.3, trayY, 0.45], 0.3)
    addLadderTray(fTray, fCable, [4.3, trayY, -2.85], [4.3, trayY, 2.85], 0.3)
    addLadderTray(fTray, fCable, [-4.3, trayY, 2.85], [4.3, trayY, 2.85], 0.3)
    addLadderTray(fTray, fCable, [-4.3, trayY, -2.85], [4.3, trayY, -2.85], 0.3)
    addLadderTray(fTray, fCable, [-4.3, trayY, -2.85], [-4.3, trayY, 2.85], 0.3)

    // Architectural Linear Pendant LED Luminaire Arrays + Vertical Conduit Drops
    for (const lx of [-3.2, 0.0, 3.2]) {
      for (const lz of [-2.85, 2.85]) {
        addBox(fTray, 2.1, 0.05, 0.09, lx, lightY + 0.03, lz)
        addBox(fLight, 2.02, 0.035, 0.065, lx, lightY, lz)
        addTubeSegment(fTray, [lx - 0.75, trayY, lz], [lx - 0.75, lightY + 0.04, lz], 0.012, 6)
        addTubeSegment(fTray, [lx + 0.75, trayY, lz], [lx + 0.75, lightY + 0.04, lz], 0.012, 6)
      }
    }

    const mT = finalizeMesh(`Elec_Tray_F${f}`, fTray, MAT.elecTray)
    const mC = finalizeMesh(`Elec_Cable_F${f}`, fCable, MAT.elecCable)
    const mL = finalizeMesh(`Elec_Light_F${f}`, fLight, MAT.elecLight)
    const mD = finalizeMesh(`Elec_DB_F${f}`, fCab, MAT.elecCabinet)
    if (mT) fGroup.add(mT)
    if (mC) fGroup.add(mC)
    if (mL) fGroup.add(mL)
    if (mD) fGroup.add(mD)
    elecGroup.add(fGroup)
  }
}
root.add(elecGroup)

// ----------------------------------------------------------------------------
// 6. PLUMBING SYSTEM (Cold Water, Hot Water, Sloped Sanitary Drainage, Pumps)
// ----------------------------------------------------------------------------
const plumbGroup = new THREE.Group()
plumbGroup.name = 'Plumbing_System'
{
  const plantGroup = new THREE.Group()
  plantGroup.name = 'Plumb_Plant'
  const bCold = []
  const bHot = []
  const bDrain = []
  const bBrass = []

  // Ground Triplex Booster Pump Skid & Pressure Vessel (North-West of core)
  const gy = FLOOR_ELEVATIONS[0] + 0.12
  for (let p = 0; p < 3; p++) {
    addCylinder(bCold, 0.13, 0.13, 0.55, 10, -2.55 + p * 0.36, gy + 0.35, -1.65)
    addTubeSegment(bCold, [-2.55 + p * 0.36, gy + 0.65, -1.65], [-2.55 + p * 0.36, gy + 0.82, -1.28], 0.045, 8)
  }
  addTubeSegment(bCold, [-2.75, gy + 0.82, -1.28], [-0.85, gy + 0.82, -1.28], 0.065, 10)
  addCylinder(bBrass, 0.24, 0.24, 0.85, 12, -3.15, gy + 0.5, -1.5) // pressure expansion tank

  // Rooftop Sectional Domestic Water Tank
  const ry = ROOF_Y + 0.15
  addBox(bCold, 1.85, 1.05, 1.35, -0.5, ry + 0.58, -1.85)
  addTubeSegment(bCold, [-0.55, ry + 0.2, -1.25], [-0.55, FLOOR_ELEVATIONS[0] + 0.82, -1.25], 0.068, 10) // Cold main riser
  addTubeSegment(bHot, [-0.15, ROOF_Y - 0.6, -1.25], [-0.15, FLOOR_ELEVATIONS[0] + 0.82, -1.25], 0.058, 10) // Hot main riser
  addTubeSegment(bDrain, [0.35, ROOF_Y + 0.55, -1.25], [0.35, FLOOR_ELEVATIONS[0] + 0.2, -1.25], 0.09, 10) // Sanitary stack + roof vent

  // Hot water calorifier tank on ground level
  addCylinder(bHot, 0.28, 0.28, 1.15, 12, -0.15, gy + 0.62, -1.78)
  addTubeSegment(bHot, [-0.15, gy + 1.15, -1.78], [-0.15, gy + 1.15, -1.25], 0.055, 8)

  const mCold = finalizeMesh('Plumb_ColdRiser', bCold, MAT.plumbCold)
  const mHot = finalizeMesh('Plumb_HotRiser', bHot, MAT.plumbHot)
  const mDrain = finalizeMesh('Plumb_DrainStack', bDrain, MAT.plumbDrain)
  const mBrass = finalizeMesh('Plumb_PlantValves', bBrass, MAT.brassValve)
  if (mCold) plantGroup.add(mCold)
  if (mHot) plantGroup.add(mHot)
  if (mDrain) plantGroup.add(mDrain)
  if (mBrass) plantGroup.add(mBrass)
  plumbGroup.add(plantGroup)

  // Per-floor Cold, Hot, and Gravity-Sloped Drainage Branches + Valves
  for (let f = 0; f < FLOOR_ELEVATIONS.length; f++) {
    const fGroup = new THREE.Group()
    fGroup.name = `Plumb_Floor_${f}`
    const fCold = []
    const fHot = []
    const fDrain = []
    const fBrass = []

    const fy = FLOOR_ELEVATIONS[f]
    const pipeY = fy + FLOOR_HEIGHTS[f] - 0.96
    const drainStartY = fy + 0.34

    // Cold water horizontal wet-zone distribution
    addTubeSegment(fCold, [-0.55, pipeY, -1.25], [-3.85, pipeY, -1.25], 0.048, 8)
    addTubeSegment(fCold, [-0.55, pipeY, -1.25], [3.65, pipeY, -1.25], 0.048, 8)
    addTubeSegment(fCold, [-3.85, pipeY, -1.25], [-3.85, pipeY, -3.45], 0.04, 8)
    addTubeSegment(fCold, [3.65, pipeY, -1.25], [3.65, pipeY, -3.45], 0.04, 8)
    addElbowSphere(fCold, [-3.85, pipeY, -1.25], 0.05)
    addElbowSphere(fCold, [3.65, pipeY, -1.25], 0.05)
    addValve(fCold, fBrass, -1.35, pipeY, -1.25, 0.055)
    addValve(fCold, fBrass, 1.35, pipeY, -1.25, 0.055)

    // Hot water parallel insulated distribution + return loop
    const hotZ = -1.46
    addTubeSegment(fHot, [-0.15, pipeY + 0.09, -1.25], [-0.15, pipeY + 0.09, hotZ], 0.042, 8)
    addTubeSegment(fHot, [-3.65, pipeY + 0.09, hotZ], [3.45, pipeY + 0.09, hotZ], 0.042, 8)
    addTubeSegment(fHot, [-3.65, pipeY + 0.09, hotZ], [-3.65, pipeY + 0.09, -3.45], 0.036, 8)
    addTubeSegment(fHot, [3.45, pipeY + 0.09, hotZ], [3.45, pipeY + 0.09, -3.45], 0.036, 8)
    addValve(fHot, fBrass, -1.55, pipeY + 0.09, hotZ, 0.05)

    // Fixture vertical drops on North wet wall
    for (const fx of [-3.65, -2.4, 2.4, 3.45]) {
      addTubeSegment(fCold, [fx - 0.14, pipeY, -3.45], [fx - 0.14, fy + 0.65, -3.45], 0.025, 6)
      addTubeSegment(fHot, [fx, pipeY + 0.09, -3.45], [fx, fy + 0.65, -3.45], 0.025, 6)
    }

    // Gravity-sloped sanitary drainage branches (real 1:50 downward slope toward central stack!)
    addTubeSegment(fDrain, [-3.8, drainStartY + 0.18, -3.45], [-3.8, drainStartY + 0.12, -1.65], 0.058, 8)
    addTubeSegment(fDrain, [-3.8, drainStartY + 0.12, -1.65], [0.35, drainStartY, -1.25], 0.068, 8)
    addTubeSegment(fDrain, [3.6, drainStartY + 0.16, -3.45], [3.6, drainStartY + 0.11, -1.65], 0.058, 8)
    addTubeSegment(fDrain, [3.6, drainStartY + 0.11, -1.65], [0.35, drainStartY, -1.25], 0.068, 8)

    const mC = finalizeMesh(`Plumb_Cold_F${f}`, fCold, MAT.plumbCold)
    const mH = finalizeMesh(`Plumb_Hot_F${f}`, fHot, MAT.plumbHot)
    const mD = finalizeMesh(`Plumb_Drain_F${f}`, fDrain, MAT.plumbDrain)
    const mB = finalizeMesh(`Plumb_Valves_F${f}`, fBrass, MAT.brassValve)
    if (mC) fGroup.add(mC)
    if (mH) fGroup.add(mH)
    if (mD) fGroup.add(mD)
    if (mB) fGroup.add(mB)
    plumbGroup.add(fGroup)
  }
}
root.add(plumbGroup)

// ----------------------------------------------------------------------------
// 7. FIRE PROTECTION SYSTEM (Fire Pump, Wet Riser, Zone Valves, Sprinkler Grid)
// ----------------------------------------------------------------------------
const fireGroup = new THREE.Group()
fireGroup.name = 'Fire_System'
{
  const mainGroup = new THREE.Group()
  mainGroup.name = 'Fire_Main'
  const bFire = []
  const bBrass = []

  // Ground Fire Pump Room (Electric main pump + Jockey pump + Test header)
  const gy = FLOOR_ELEVATIONS[0] + 0.12
  addCylinder(bFire, 0.22, 0.22, 0.85, 12, 2.35, gy + 0.42, -1.85, 0, 0, Math.PI / 2)
  addCylinder(bFire, 0.14, 0.14, 0.72, 10, 2.35, gy + 0.42, -2.42, 0, 0, Math.PI / 2)
  addTubeSegment(bFire, [2.35, gy + 0.42, -2.42], [2.35, gy + 0.85, -1.85], 0.055, 8)
  addTubeSegment(bFire, [2.35, gy + 0.85, -1.85], [1.36, gy + 0.85, -0.58], 0.075, 10)
  addValve(bFire, bBrass, 1.85, gy + 0.85, -1.25, 0.075)

  // Vertical DN150 Wet-Pipe Fire Riser (East-North core shaft)
  const riserTop = FLOOR_ELEVATIONS[FLOOR_ELEVATIONS.length - 1] + 2.05
  addTubeSegment(bFire, [1.36, gy + 0.85, -0.58], [1.36, riserTop, -0.58], 0.08, 12)
  // Parallel Standpipe Hose Riser
  addTubeSegment(bFire, [1.36, gy + 0.85, -0.82], [1.36, riserTop, -0.82], 0.058, 10)

  const mMain = finalizeMesh('Fire_MainRiser', bFire, MAT.firePipe)
  const mBrass = finalizeMesh('Fire_MainValves', bBrass, MAT.brassValve)
  if (mMain) mainGroup.add(mMain)
  if (mBrass) mainGroup.add(mBrass)
  fireGroup.add(mainGroup)

  // Per-floor Ceiling Sprinkler Cross-Mains, Branch Grids & Brass Pendant Heads
  for (let f = 0; f < FLOOR_ELEVATIONS.length; f++) {
    const fGroup = new THREE.Group()
    fGroup.name = `Fire_Floor_${f}`
    const fPipe = []
    const fBrass = []

    const fy = FLOOR_ELEVATIONS[f]
    const sprY = fy + FLOOR_HEIGHTS[f] - 0.68 // Cleanly coordinated between HVAC & Electrical!

    // Zone Control Valve Assembly off main riser
    addTubeSegment(fPipe, [1.36, sprY, -0.58], [2.65, sprY, -0.58], 0.055, 8)
    addValve(fPipe, fBrass, 1.85, sprY, -0.58, 0.06)

    // Perimeter Gridded Cross-Mains
    addTubeSegment(fPipe, [2.65, sprY, -3.1], [2.65, sprY, 3.1], 0.046, 8)
    addTubeSegment(fPipe, [-2.65, sprY, -3.1], [-2.65, sprY, 3.1], 0.046, 8)
    addTubeSegment(fPipe, [-4.55, sprY, -3.1], [4.55, sprY, -3.1], 0.042, 8)
    addTubeSegment(fPipe, [-4.55, sprY, 3.1], [4.55, sprY, 3.1], 0.042, 8)

    // Parallel Branch Sprinkler Lines + Brass Pendant Sprinkler Heads
    const branchZs = [-3.1, -1.75, 1.75, 3.1]
    const headXs = [-4.4, -2.65, -0.9, 0.9, 2.65, 4.4]
    for (const bz of branchZs) {
      addTubeSegment(fPipe, [-4.55, sprY, bz], [4.55, sprY, bz], 0.028, 6)
      for (const hx of headXs) {
        addTubeSegment(fPipe, [hx, sprY, bz], [hx, sprY - 0.14, bz], 0.014, 6)
        addSprinklerHead(fBrass, hx, sprY - 0.15, bz)
      }
    }

    const mP = finalizeMesh(`Fire_Pipes_F${f}`, fPipe, MAT.firePipe)
    const mB = finalizeMesh(`Fire_Heads_F${f}`, fBrass, MAT.brassValve)
    if (mP) fGroup.add(mP)
    if (mB) fGroup.add(mB)
    fireGroup.add(fGroup)
  }
}
root.add(fireGroup)

// ============================================================================
// EXPORT OPTIMIZED BINARY .GLB
// ============================================================================
const exporter = new GLTFExporter()
const outPath = path.resolve('public/models/stratum-bim-tower.glb')

exporter.parse(
  root,
  (result) => {
    const buffer = Buffer.from(result)
    fs.mkdirSync(path.dirname(outPath), { recursive: true })
    fs.writeFileSync(outPath, buffer)
    let triCount = 0
    let meshCount = 0
    root.traverse((obj) => {
      if (obj.isMesh) {
        meshCount++
        const pos = obj.geometry.attributes.position
        triCount += Math.floor(pos.count / 3)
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
