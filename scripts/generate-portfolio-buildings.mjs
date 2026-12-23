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
// SHARED GEOMETRY & MATERIAL HELPERS
// ============================================================================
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

function addTube(b, p1, p2, r, segs = 8) {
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

function addRingDeck(b, outerW, outerD, innerW, innerD, thick, y) {
  const sideW = (outerW - innerW) / 2
  const sideD = (outerD - innerD) / 2
  addBox(b, outerW, thick, sideD, 0, y, (innerD + sideD) / 2)
  addBox(b, outerW, thick, sideD, 0, y, -(innerD + sideD) / 2)
  addBox(b, sideW, thick, innerD, (innerW + sideW) / 2, y, 0)
  addBox(b, sideW, thick, innerD, -(innerW + sideW) / 2, y, 0)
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

function makeMaterials() {
  return {
    plinth: new THREE.MeshStandardMaterial({ color: 0x1e2634, roughness: 0.85, metalness: 0.1 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x2c5680,
      emissive: 0x0b223d,
      emissiveIntensity: 0.45,
      roughness: 0.1,
      metalness: 0.3,
      transparent: true,
      opacity: 0.54,
      ior: 1.5,
    }),
    skylight: new THREE.MeshPhysicalMaterial({
      color: 0x67b3e6,
      emissive: 0x113a63,
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.25,
      transparent: true,
      opacity: 0.46,
    }),
    warmGlow: new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9,
      roughness: 0.3,
      metalness: 0.1,
      transparent: true,
      opacity: 0.62,
    }),
    poolWater: new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.2,
    }),
    claddingLight: new THREE.MeshStandardMaterial({
      color: 0xd4dfec,
      roughness: 0.36,
      metalness: 0.42,
      transparent: true,
      opacity: 0.94,
    }),
    claddingDark: new THREE.MeshStandardMaterial({
      color: 0x2c394d,
      roughness: 0.38,
      metalness: 0.78,
      transparent: true,
      opacity: 0.96,
    }),
    steel: new THREE.MeshStandardMaterial({ color: 0x8298b3, roughness: 0.32, metalness: 0.86 }),
    slab: new THREE.MeshStandardMaterial({
      color: 0x415066,
      roughness: 0.78,
      metalness: 0.14,
      transparent: true,
      opacity: 0.94,
    }),
    hvac: new THREE.MeshStandardMaterial({
      color: 0x00d8ff,
      emissive: 0x044357,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.84,
    }),
    hvacRet: new THREE.MeshStandardMaterial({
      color: 0x2d74c4,
      emissive: 0x08264f,
      emissiveIntensity: 0.32,
      roughness: 0.32,
      metalness: 0.78,
    }),
    elec: new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0x854d0e,
      emissiveIntensity: 0.6,
      roughness: 0.28,
      metalness: 0.82,
    }),
    plumbCold: new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      emissive: 0x0b2a73,
      emissiveIntensity: 0.44,
      roughness: 0.22,
      metalness: 0.55,
      transparent: true,
      opacity: 0.9,
    }),
    plumbHot: new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0x632406,
      emissiveIntensity: 0.44,
      roughness: 0.26,
      metalness: 0.5,
      transparent: true,
      opacity: 0.9,
    }),
    plumbDrain: new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x054731,
      emissiveIntensity: 0.4,
      roughness: 0.32,
      metalness: 0.45,
      transparent: true,
      opacity: 0.9,
    }),
    fire: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x630b0b,
      emissiveIntensity: 0.5,
      roughness: 0.26,
      metalness: 0.66,
    }),
  }
}

async function exportGLB(root, fileName) {
  const exporter = new GLTFExporter()
  const outPath = path.resolve('public/models', fileName)
  return new Promise((resolve, reject) => {
    exporter.parse(
      root,
      (res) => {
        const buf = Buffer.from(res)
        fs.mkdirSync(path.dirname(outPath), { recursive: true })
        fs.writeFileSync(outPath, buf)
        let meshes = 0
        let tris = 0
        root.traverse((o) => {
          if (o.isMesh) {
            meshes++
            tris += o.geometry.index ? Math.floor(o.geometry.index.count / 3) : Math.floor(o.geometry.attributes.position.count / 3)
          }
        })
        console.log(`${fileName}: ${(buf.byteLength / 1024).toFixed(1)} KB | ${meshes} meshes | ${tris.toLocaleString()} tris`)
        resolve()
      },
      reject,
      { binary: true }
    )
  })
}

// ============================================================================
// 1. SHOPPING MALL & GRAND GALLERIA (Domed Glass Atrium + Crisscross Escalators)
// ============================================================================
function buildShoppingMall() {
  const M = makeMaterials()
  const root = new THREE.Group()
  root.name = 'STRATUM_Shopping_Mall_BIM'
  const floors = [0.35, 3.2, 6.0]
  const roofY = 8.9
  const W = 18.4
  const D = 13.4

  const plinth = new THREE.Group()
  plinth.name = 'SitePlinth'
  const bPl = []
  addBox(bPl, 23.0, 0.26, 18.0, 0, 0.13, 0.5)
  // Grand Entry Steps + Fountain Plaza
  addCyl(bPl, 2.1, 2.2, 0.32, 20, 0, 0.36, 8.2)
  const bPool = []
  addCyl(bPool, 1.8, 1.8, 0.18, 20, 0, 0.48, 8.2)
  plinth.add(finalize('Mall_Plaza', bPl, M.plinth), finalize('Mall_Fountain', bPool, M.poolWater))
  root.add(plinth)

  // Exterior Facade: Terraced Retail Curtain Walls + Iconic Central Elliptical Glass Atrium Dome!
  const facade = new THREE.Group()
  facade.name = 'ExteriorFacade'
  const bGlass = []
  const bSky = []
  const bClad = []
  const bDark = []
  const bGlow = []

  // Perimeter retail curtain wall & warm illuminated storefront ribbons
  const hTotal = roofY - 0.35
  addBox(bGlass, W - 0.2, hTotal, 0.08, 0, 0.35 + hTotal / 2, D / 2)
  addBox(bGlass, W - 0.2, hTotal, 0.08, 0, 0.35 + hTotal / 2, -D / 2)
  addBox(bGlass, 0.08, hTotal, D - 0.2, W / 2, 0.35 + hTotal / 2, 0)
  addBox(bGlass, 0.08, hTotal, D - 0.2, -W / 2, 0.35 + hTotal / 2, 0)

  // Architectural facade bands & sculptural grand arched entrance portal (+Z)
  for (const fy of floors) {
    addBox(bClad, W + 0.3, 0.45, 0.28, 0, fy + 0.15, D / 2 + 0.05)
    addBox(bClad, W + 0.3, 0.45, 0.28, 0, fy + 0.15, -(D / 2 + 0.05))
    addBox(bClad, 0.28, 0.45, D + 0.3, W / 2 + 0.05, fy + 0.15, 0)
    addBox(bClad, 0.28, 0.45, D + 0.3, -(W / 2 + 0.05), fy + 0.15, 0)
    // Warm retail mall interior glow bands
    addBox(bGlow, W - 1.2, 0.16, 0.16, 0, fy + 2.35, D / 2 - 0.35)
    addBox(bGlow, W - 1.2, 0.16, 0.16, 0, fy + 2.35, -(D / 2 - 0.35))
  }
  // Vertical mall facade piers
  for (let x = -W / 2; x <= W / 2 + 0.1; x += 2.3) {
    addBox(bDark, 0.14, hTotal + 0.5, 0.28, x, 0.35 + hTotal / 2, D / 2 + 0.06)
    addBox(bDark, 0.14, hTotal + 0.5, 0.28, x, 0.35 + hTotal / 2, -(D / 2 + 0.06))
  }
  // Sweeping Grand Mall Entrance Canopy (+Z)
  addBox(bClad, 7.6, 0.35, 2.8, 0, 3.6, D / 2 + 1.4)
  addBox(bGlow, 6.8, 0.14, 0.18, 0, 3.4, D / 2 + 2.65)
  addCyl(bDark, 0.18, 0.22, 3.2, 10, -3.4, 1.9, D / 2 + 2.4)
  addCyl(bDark, 0.18, 0.22, 3.2, 10, 3.4, 1.9, D / 2 + 2.4)

  // Rooftop Parapet Ring + Iconic Geodesic/Ribbed Central Skylight Dome!
  addRingDeck(bClad, W + 0.4, D + 0.4, 10.6, 6.8, 0.65, roofY + 0.25)
  // Translucent Elliptical Atrium Skylight Dome (scaled hemisphere)
  const domeG = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.46)
  domeG.scale(5.5, 3.1, 3.6)
  domeG.translate(0, roofY + 0.2, 0)
  bSky.push(norm(domeG))

  ;[
    finalize('Facade_Glass', bGlass, M.glass),
    finalize('Mall_SkylightDome', bSky, M.skylight),
    finalize('Facade_Cladding', bClad, M.claddingLight),
    finalize('Facade_Mullions', bDark, M.claddingDark),
    finalize('Facade_InteriorGlow', bGlow, M.warmGlow),
  ].forEach((m) => m && facade.add(m))
  root.add(facade)

  // Structure: Open-Atrium Gallery Slabs + Crisscrossing Mall Escalators + Domed Steel Ribs!
  const struct = new THREE.Group()
  struct.name = 'StructuralFrame'
  for (let f = 0; f < 3; f++) {
    const fg = new THREE.Group()
    fg.name = `Struct_Floor_${f}`
    const bSl = []
    const bSt = []
    if (f === 0) {
      addBox(bSl, W - 0.2, 0.24, D - 0.2, 0, floors[0], 0)
    } else {
      // Open Central Retail Atrium Cutout (9.6m x 5.8m) with glass balcony railings!
      addRingDeck(bSl, W - 0.2, D - 0.2, 9.6, 5.8, 0.24, floors[f])
      addBox(bSt, 9.6, 0.08, 0.08, 0, floors[f] + 0.85, 2.9)
      addBox(bSt, 9.6, 0.08, 0.08, 0, floors[f] + 0.85, -2.9)
    }
    // Perimeter & Atrium Steel Columns
    for (const cx of [-8.4, -4.8, 0, 4.8, 8.4]) {
      for (const cz of [-6.0, -3.0, 3.0, 6.0]) {
        if (Math.abs(cx) < 1 && Math.abs(cz) < 4) continue
        addCyl(bSt, 0.18, 0.18, 2.85, 8, cx, floors[f] + 1.42, cz)
      }
    }
    // Iconic Crisscrossing Atrium Escalator Trusses!
    if (f < 2) {
      const y0 = floors[f] + 0.15
      const y1 = floors[f + 1] + 0.1
      addTube(bSt, [-3.0, y0, -1.0], [2.4, y1, -1.0], 0.22, 6)
      addTube(bSt, [3.0, y0, 1.0], [-2.4, y1, 1.0], 0.22, 6)
    }
    fg.add(finalize(`Struct_Slab_F${f}`, bSl, M.slab), finalize(`Struct_Steel_F${f}`, bSt, M.steel))
    struct.add(fg)
  }
  // Ribbed Steel Space-Frame Dome Arch Skeleton (Struct_RoofSlab)
  const bDomeRibs = []
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI
    for (let s = 0; s < 10; s++) {
      const t0 = (s / 10) * Math.PI
      const t1 = ((s + 1) / 10) * Math.PI
      const p0 = [Math.cos(ang) * Math.cos(t0) * 5.5, roofY + 0.2 + Math.sin(t0) * 3.1, Math.sin(ang) * Math.cos(t0) * 3.6]
      const p1 = [Math.cos(ang) * Math.cos(t1) * 5.5, roofY + 0.2 + Math.sin(t1) * 3.1, Math.sin(ang) * Math.cos(t1) * 3.6]
      addTube(bDomeRibs, p0, p1, 0.085, 6)
    }
  }
  for (const hFrac of [0.35, 0.7]) {
    const rFactor = Math.cos(hFrac * Math.PI * 0.45)
    const yRing = roofY + 0.2 + Math.sin(hFrac * Math.PI * 0.45) * 3.1
    for (let i = 0; i < 20; i++) {
      const a0 = (i / 20) * Math.PI * 2
      const a1 = ((i + 1) / 20) * Math.PI * 2
      addTube(
        bDomeRibs,
        [Math.cos(a0) * 5.5 * rFactor, yRing, Math.sin(a0) * 3.6 * rFactor],
        [Math.cos(a1) * 5.5 * rFactor, yRing, Math.sin(a1) * 3.6 * rFactor],
        0.065,
        6
      )
    }
  }
  struct.add(finalize('Struct_RoofSlab', bDomeRibs, M.steel))
  root.add(struct)

  // Mall MEP Loops (Perimeter Retail Ring Corridors around the Open Atrium!)
  const hvac = new THREE.Group()
  hvac.name = 'HVAC_System'
  const elec = new THREE.Group()
  elec.name = 'Electrical_System'
  const plumb = new THREE.Group()
  plumb.name = 'Plumbing_System'
  const fire = new THREE.Group()
  fire.name = 'Fire_System'

  for (let f = 0; f < 3; f++) {
    const yBase = floors[f] + 2.35
    // HVAC Ring
    const hf = new THREE.Group()
    hf.name = `HVAC_Floor_${f}`
    const bH = []
    addBox(bH, 15.6, 0.34, 0.5, 0, yBase, 4.7)
    addBox(bH, 15.6, 0.34, 0.5, 0, yBase, -4.7)
    addBox(bH, 0.5, 0.34, 9.8, 7.6, yBase, 0)
    addBox(bH, 0.5, 0.34, 9.8, -7.6, yBase, 0)
    hf.add(finalize(`HVAC_F${f}`, bH, M.hvac))
    hvac.add(hf)

    // Electrical Ring
    const ef = new THREE.Group()
    ef.name = `Elec_Floor_${f}`
    const bE = []
    addBox(bE, 14.8, 0.14, 0.36, 0, yBase - 0.34, 4.1)
    addBox(bE, 14.8, 0.14, 0.36, 0, yBase - 0.34, -4.1)
    addBox(bE, 0.36, 0.14, 8.6, 7.0, yBase - 0.34, 0)
    addBox(bE, 0.36, 0.14, 8.6, -7.0, yBase - 0.34, 0)
    ef.add(finalize(`Elec_F${f}`, bE, M.elec))
    elec.add(ef)

    // Plumbing Ring (Cold/Hot/Drain)
    const pf = new THREE.Group()
    pf.name = `Plumb_Floor_${f}`
    const bC = []
    const bHo = []
    const bD = []
    addTube(bC, [-7.2, yBase - 0.52, -5.4], [7.2, yBase - 0.52, -5.4], 0.065)
    addTube(bHo, [-7.2, yBase - 0.42, -5.6], [7.2, yBase - 0.42, -5.6], 0.055)
    addTube(bD, [-7.2, floors[f] + 0.45, -5.4], [7.2, floors[f] + 0.32, -5.4], 0.085)
    pf.add(finalize(`PlC_F${f}`, bC, M.plumbCold), finalize(`PlH_F${f}`, bHo, M.plumbHot), finalize(`PlD_F${f}`, bD, M.plumbDrain))
    plumb.add(pf)

    // Fire Sprinkler Ring
    const ff = new THREE.Group()
    ff.name = `Fire_Floor_${f}`
    const bF = []
    addTube(bF, [-8.0, yBase - 0.2, 5.2], [8.0, yBase - 0.2, 5.2], 0.055)
    addTube(bF, [-8.0, yBase - 0.2, -5.2], [8.0, yBase - 0.2, -5.2], 0.055)
    addTube(bF, [8.0, yBase - 0.2, -5.2], [8.0, yBase - 0.2, 5.2], 0.055)
    addTube(bF, [-8.0, yBase - 0.2, -5.2], [-8.0, yBase - 0.2, 5.2], 0.055)
    ff.add(finalize(`Fire_F${f}`, bF, M.fire))
    fire.add(ff)
  }
  root.add(hvac, elec, plumb, fire)
  return root
}

// ============================================================================
// 2. LUXURY RESIDENTIAL SKY TOWER (Stepped Cantilevered Balconies + Rooftop Pool)
// ============================================================================
function buildResidentialTower() {
  const M = makeMaterials()
  const root = new THREE.Group()
  root.name = 'STRATUM_Residential_Tower_BIM'
  const floorCount = 8
  const floorH = 2.05
  const baseY = 0.45

  const plinth = new THREE.Group()
  plinth.name = 'SitePlinth'
  const bPl = []
  addBox(bPl, 14.5, 0.3, 14.5, 0, 0.15, 0)
  // Podium landscaped pool deck
  const bPool = []
  addBox(bPool, 4.6, 0.16, 2.4, 4.2, 0.36, 4.8)
  plinth.add(finalize('Res_Plinth', bPl, M.plinth), finalize('Res_PodiumPool', bPool, M.poolWater))
  root.add(plinth)

  const facade = new THREE.Group()
  facade.name = 'ExteriorFacade'
  const bGlass = []
  const bBalcony = []
  const bDark = []
  const bGlow = []
  const bPoolTop = []

  for (let f = 0; f < floorCount; f++) {
    const fy = baseY + f * floorH
    const setback = f >= 6 ? 0.9 : 0
    const hw = 4.6 - setback
    const hd = 4.2 - setback
    // Recessed Floor-to-Ceiling Apartment Glazing
    addBox(bGlass, hw * 2 - 0.2, floorH - 0.25, hd * 2 - 0.2, 0, fy + floorH / 2, 0)
    // Iconic Cantilevered Wrap-Around Balconies alternating slight architectural shifts!
    const shiftX = f % 2 === 0 ? 0.55 : -0.55
    addBox(bBalcony, hw * 2 + 1.4, 0.22, hd * 2 + 1.4, shiftX * 0.5, fy + 0.08, 0)
    // Glass Balcony Balustrades
    addBox(bGlass, hw * 2 + 1.38, 0.65, 0.06, shiftX * 0.5, fy + 0.48, hd + 0.68)
    addBox(bGlass, hw * 2 + 1.38, 0.65, 0.06, shiftX * 0.5, fy + 0.48, -(hd + 0.68))
    addBox(bGlass, 0.06, 0.65, hd * 2 + 1.38, shiftX * 0.5 + hw + 0.68, fy + 0.48, 0)
    addBox(bGlass, 0.06, 0.65, hd * 2 + 1.38, shiftX * 0.5 - hw - 0.68, fy + 0.48, 0)
    // Warm Apartment Interior Living Glow
    addBox(bGlow, hw * 1.6, 0.14, 0.14, 0, fy + floorH - 0.35, hd - 0.28)
    addBox(bGlow, hw * 1.6, 0.14, 0.14, 0, fy + floorH - 0.35, -(hd - 0.28))
  }
  // Rooftop Sky-Pool & Architectural Pergola Crown!
  const topY = baseY + floorCount * floorH
  addBox(bBalcony, 8.2, 0.45, 7.4, 0, topY + 0.22, 0)
  addBox(bPoolTop, 5.2, 0.16, 2.6, 0, topY + 0.48, 1.8)
  for (let x = -3.4; x <= 3.5; x += 1.15) {
    addBox(bDark, 0.12, 0.16, 3.2, x, topY + 2.1, -1.6)
  }
  for (const px of [-3.4, 3.4]) {
    addBox(bDark, 0.18, 1.85, 0.18, px, topY + 1.15, -3.1)
    addBox(bDark, 0.18, 1.85, 0.18, px, topY + 1.15, -0.1)
  }
  ;[
    finalize('Facade_Glass', bGlass, M.glass),
    finalize('Res_Balconies', bBalcony, M.claddingLight),
    finalize('Res_Pergola', bDark, M.claddingDark),
    finalize('Facade_InteriorGlow', bGlow, M.warmGlow),
    finalize('Res_SkyPool', bPoolTop, M.poolWater),
  ].forEach((m) => m && facade.add(m))
  root.add(facade)

  // Structure & Multi-Zone MEP mapped onto 5 animated tiers (Struct_Floor_0..4, etc.)
  const struct = new THREE.Group()
  struct.name = 'StructuralFrame'
  const bCore = []
  addBox(bCore, 2.2, floorCount * floorH + 0.6, 2.2, 0, baseY + (floorCount * floorH) / 2, 0)
  struct.add(finalize('Struct_Core', bCore, M.slab))

  const hvac = new THREE.Group()
  hvac.name = 'HVAC_System'
  const elec = new THREE.Group()
  elec.name = 'Electrical_System'
  const plumb = new THREE.Group()
  plumb.name = 'Plumbing_System'
  const fire = new THREE.Group()
  fire.name = 'Fire_System'

  // Vertical Risers
  const bVRH = []
  const bVRE = []
  const bVRC = []
  const bVRHo = []
  const bVRD = []
  const bVRF = []
  addBox(bVRH, 0.42, floorCount * floorH, 0.36, -1.4, baseY + (floorCount * floorH) / 2, -0.4)
  addBox(bVRE, 0.24, floorCount * floorH, 0.24, 1.4, baseY + (floorCount * floorH) / 2, 0.4)
  addTube(bVRC, [-0.5, baseY, -1.35], [-0.5, topY, -1.35], 0.07)
  addTube(bVRHo, [0.0, baseY, -1.35], [0.0, topY, -1.35], 0.06)
  addTube(bVRD, [0.55, baseY, -1.35], [0.55, topY, -1.35], 0.085)
  addTube(bVRF, [1.4, baseY, -0.5], [1.4, topY, -0.5], 0.075)
  hvac.add(finalize('HVAC_Riser', bVRH, M.hvac))
  elec.add(finalize('Elec_Riser', bVRE, M.elec))
  plumb.add(finalize('PlC_Riser', bVRC, M.plumbCold), finalize('PlH_Riser', bVRHo, M.plumbHot), finalize('PlD_Riser', bVRD, M.plumbDrain))
  fire.add(finalize('Fire_Riser', bVRF, M.fire))

  for (let tier = 0; tier < 5; tier++) {
    const sf = new THREE.Group()
    sf.name = `Struct_Floor_${tier}`
    const hf = new THREE.Group()
    hf.name = `HVAC_Floor_${tier}`
    const ef = new THREE.Group()
    ef.name = `Elec_Floor_${tier}`
    const pf = new THREE.Group()
    pf.name = `Plumb_Floor_${tier}`
    const ff = new THREE.Group()
    ff.name = `Fire_Floor_${tier}`

    const bSl = []
    const bSt = []
    const bH = []
    const bE = []
    const bC = []
    const bHo = []
    const bF = []

    const fIndices = tier < 3 ? [tier * 2, tier * 2 + 1] : [tier + 3]
    for (const f of fIndices) {
      if (f >= floorCount) continue
      const fy = baseY + f * floorH
      const sb = f >= 6 ? 0.9 : 0
      const hw = 4.6 - sb
      const hd = 4.2 - sb
      addBox(bSl, hw * 2, 0.2, hd * 2, 0, fy, 0)
      for (const cx of [-hw + 0.4, 0, hw - 0.4]) {
        for (const cz of [-hd + 0.4, hd - 0.4]) {
          addBox(bSt, 0.28, floorH, 0.28, cx, fy + floorH / 2, cz)
        }
      }
      const my = fy + floorH - 0.42
      addBox(bH, hw * 1.5, 0.22, 0.34, 0, my, -hd * 0.55)
      addBox(bH, hw * 1.5, 0.22, 0.34, 0, my, hd * 0.55)
      addBox(bE, hw * 1.6, 0.1, 0.26, 0, my - 0.24, 0)
      addTube(bC, [-hw + 0.8, my - 0.34, -1.35], [hw - 0.8, my - 0.34, -1.35], 0.048)
      addTube(bHo, [-hw + 0.8, my - 0.26, -1.55], [hw - 0.8, my - 0.26, -1.55], 0.042)
      addTube(bF, [-hw + 0.6, my - 0.14, -hd * 0.65], [hw - 0.6, my - 0.14, -hd * 0.65], 0.036)
      addTube(bF, [-hw + 0.6, my - 0.14, hd * 0.65], [hw - 0.6, my - 0.14, hd * 0.65], 0.036)
    }
    sf.add(finalize(`Sl_${tier}`, bSl, M.slab), finalize(`St_${tier}`, bSt, M.steel))
    hf.add(finalize(`Hv_${tier}`, bH, M.hvac))
    ef.add(finalize(`El_${tier}`, bE, M.elec))
    pf.add(finalize(`Pc_${tier}`, bC, M.plumbCold), finalize(`Ph_${tier}`, bHo, M.plumbHot))
    ff.add(finalize(`Fi_${tier}`, bF, M.fire))
    struct.add(sf)
    hvac.add(hf)
    elec.add(ef)
    plumb.add(pf)
    fire.add(ff)
  }
  root.add(struct, hvac, elec, plumb, fire)
  return root
}

// ============================================================================
// 3. INDUSTRIAL SEMICONDUCTOR FAB (Sawtooth Steel Roof, Cleanroom Exhaust Stacks & Loading Bays)
// ============================================================================
function buildIndustrialFab() {
  const M = makeMaterials()
  const root = new THREE.Group()
  root.name = 'STRATUM_Industrial_Fab_BIM'
  const W = 20.0
  const D = 12.0

  const plinth = new THREE.Group()
  plinth.name = 'SitePlinth'
  const bPl = []
  addBox(bPl, 25.0, 0.26, 17.0, 0, 0.13, 0)
  plinth.add(finalize('Ind_Slab', bPl, M.plinth))
  root.add(plinth)

  // Exterior: Industrial Sawtooth Monitor Roof + Corrugated Metal Cladding + Loading Docks
  const facade = new THREE.Group()
  facade.name = 'ExteriorFacade'
  const bDark = []
  const bLight = []
  const bGlass = []

  // Main Fab Industrial Walls
  addBox(bDark, W, 6.2, 0.18, 0, 3.4, D / 2)
  addBox(bDark, W, 6.2, 0.18, 0, 3.4, -D / 2)
  addBox(bDark, 0.18, 6.2, D, W / 2, 3.4, 0)
  addBox(bDark, 0.18, 6.2, D, -W / 2, 3.4, 0)
  // Cleanroom Horizontal Clerestory Glazing Band
  addBox(bGlass, W - 0.4, 1.35, 0.24, 0, 5.4, D / 2 + 0.02)
  addBox(bGlass, W - 0.4, 1.35, 0.24, 0, 5.4, -(D / 2 + 0.02))
  // 4 Sawtooth Industrial North-Light Roof Monitors!
  for (let i = 0; i < 4; i++) {
    const x0 = -7.5 + i * 5.0
    addBox(bLight, 5.2, 0.18, D + 0.6, x0, 7.5, 0, 0, 0, -0.32)
    addBox(bGlass, 0.12, 1.65, D + 0.2, x0 - 2.45, 7.55, 0)
  }
  // 3 Industrial Loading Dock Roll-Up Bays (+Z South)
  for (const dx of [-6.0, -2.0, 2.0]) {
    addBox(bLight, 2.6, 2.8, 0.35, dx, 1.75, D / 2 + 0.12)
  }
  ;[
    finalize('Ind_Walls', bDark, M.claddingDark),
    finalize('Ind_SawtoothRoof', bLight, M.claddingLight),
    finalize('Facade_Glass', bGlass, M.glass),
  ].forEach((m) => m && facade.add(m))
  root.add(facade)

  // Structure: Sub-Fab Waffle Floor + Main Cleanroom Deck + Deep Steel Warren Roof Trusses
  const struct = new THREE.Group()
  struct.name = 'StructuralFrame'
  for (const [idx, y] of [[0, 0.35], [1, 3.2]]) {
    const fg = new THREE.Group()
    fg.name = `Struct_Floor_${idx}`
    const bSl = []
    const bSt = []
    addBox(bSl, W - 0.2, 0.26, D - 0.2, 0, y, 0)
    for (const cx of [-9.4, -4.7, 0, 4.7, 9.4]) {
      for (const cz of [-5.4, 0, 5.4]) {
        addBox(bSt, 0.34, 3.0, 0.34, cx, y + 1.5, cz)
      }
      addBox(bSt, 0.24, 0.36, D - 0.8, cx, y + 2.85, 0)
    }
    fg.add(finalize(`Ind_Sl_${idx}`, bSl, M.slab), finalize(`Ind_St_${idx}`, bSt, M.steel))
    struct.add(fg)
  }
  const bTruss = []
  for (const tx of [-9.4, -4.7, 0, 4.7, 9.4]) {
    addTube(bTruss, [tx, 6.4, -5.8], [tx, 6.4, 5.8], 0.11)
    addTube(bTruss, [tx, 7.2, -5.8], [tx, 7.2, 5.8], 0.11)
    for (let z = -5.4; z < 5.2; z += 1.8) {
      addTube(bTruss, [tx, 6.4, z], [tx, 7.2, z + 1.8], 0.06)
    }
  }
  struct.add(finalize('Struct_RoofSlab', bTruss, M.steel))
  root.add(struct)

  // Industrial Heavy MEP: Giant Stainless Exhaust Stacks, Scrubbers, Sub-Fab Process Piping & Busways!
  const hvac = new THREE.Group()
  hvac.name = 'HVAC_System'
  const bHP = []
  const bHD = []
  // 4 Tall Iconic Industrial Cleanroom Exhaust Stacks on North Flank!
  for (const sx of [-6.5, -2.5, 1.5, 5.5]) {
    addCyl(bHP, 0.55, 0.65, 9.8, 14, sx, 5.2, -7.2)
    addTube(bHD, [sx, 5.6, -7.2], [sx, 5.6, 4.8], 0.34, 12)
  }
  hvac.add(finalize('Ind_ExhaustStacks', bHP, M.hvacRet), finalize('Ind_CleanroomDucts', bHD, M.hvac))

  const elec = new THREE.Group()
  elec.name = 'Electrical_System'
  const bE = []
  for (const ez of [-3.4, 0, 3.4]) {
    addBox(bE, 18.2, 0.18, 0.45, 0, 5.1, ez)
    addBox(bE, 18.2, 0.18, 0.45, 0, 2.35, ez)
  }
  elec.add(finalize('Ind_Busways', bE, M.elec))

  const plumb = new THREE.Group()
  plumb.name = 'Plumbing_System'
  const bC = []
  const bHo = []
  const bD = []
  for (const pz of [-4.2, 4.2]) {
    addTube(bC, [-9.0, 2.1, pz], [9.0, 2.1, pz], 0.12)
    addTube(bHo, [-9.0, 2.35, pz - 0.35], [9.0, 2.35, pz - 0.35], 0.1)
    addTube(bD, [-9.0, 1.8, pz + 0.35], [9.0, 1.65, pz + 0.35], 0.13)
  }
  plumb.add(finalize('Ind_UPW', bC, M.plumbCold), finalize('Ind_ProcessHot', bHo, M.plumbHot), finalize('Ind_Waste', bD, M.plumbDrain))

  const fire = new THREE.Group()
  fire.name = 'Fire_System'
  const bF = []
  for (const fz of [-4.6, -1.6, 1.6, 4.6]) {
    addTube(bF, [-9.2, 5.95, fz], [9.2, 5.95, fz], 0.075)
    addTube(bF, [-9.2, 2.68, fz], [9.2, 2.68, fz], 0.065)
  }
  fire.add(finalize('Ind_Deluge', bF, M.fire))
  root.add(hvac, elec, plumb, fire)
  return root
}

// ============================================================================
// 4. CORPORATE HQ DIAGRID OFFICE TOWER (Exposed Diamond Steel Diagrid Exoskeleton!)
// ============================================================================
function buildDiagridOffice() {
  const M = makeMaterials()
  const root = new THREE.Group()
  root.name = 'STRATUM_Office_Diagrid_BIM'
  const floors = [0.45, 3.25, 5.8, 8.35, 10.9, 13.45]
  const topY = 16.0
  const hw = 5.2
  const hd = 5.2

  const plinth = new THREE.Group()
  plinth.name = 'SitePlinth'
  const bPl = []
  addBox(bPl, 14.4, 0.32, 14.4, 0, 0.16, 0)
  plinth.add(finalize('Off_Plinth', bPl, M.plinth))
  root.add(plinth)

  // Exterior: Chamfered Low-Iron Glass Facade + Sky-Garden Notch + Slanted Sculptural Crown
  const facade = new THREE.Group()
  facade.name = 'ExteriorFacade'
  const bGlass = []
  const bGlow = []
  const bDark = []

  const h = topY - 0.45
  addBox(bGlass, hw * 2 - 0.25, h, hd * 2 - 0.25, 0, 0.45 + h / 2, 0)
  for (const fy of floors) {
    addBox(bGlow, hw * 1.85, 0.12, 0.12, 0, fy + 2.1, hd - 0.22)
    addBox(bGlow, hw * 1.85, 0.12, 0.12, 0, fy + 2.1, -(hd - 0.22))
  }
  // Dramatic Architectural Cantilevered Corporate Entrance Canopy
  addBox(bDark, 6.2, 0.22, 2.6, 0, 3.3, hd + 1.3)
  ;[
    finalize('Facade_Glass', bGlass, M.glass),
    finalize('Facade_InteriorGlow', bGlow, M.warmGlow),
    finalize('Off_Canopy', bDark, M.claddingDark),
  ].forEach((m) => m && facade.add(m))
  root.add(facade)

  // Iconic Exposed Diamond Steel DIAGRID Exoskeleton on all 4 facades (part of StructuralFrame!)
  const struct = new THREE.Group()
  struct.name = 'StructuralFrame'
  const bDiagrid = []
  const bCore = []
  addBox(bCore, 2.6, h, 2.6, 0, 0.45 + h / 2, 0)

  const bandCount = 3
  const bandH = h / bandCount
  const segs = 3
  for (let b = 0; b < bandCount; b++) {
    const y0 = 0.45 + b * bandH
    const ym = y0 + bandH / 2
    const y1 = y0 + bandH
    for (let i = 0; i < segs; i++) {
      const a0 = THREE.MathUtils.lerp(-hw, hw, i / segs)
      const am = THREE.MathUtils.lerp(-hw, hw, (i + 0.5) / segs)
      const a1 = THREE.MathUtils.lerp(-hw, hw, (i + 1) / segs)
      // Front (+Z) & Back (-Z) Diamond Exoskeleton Diagonals
      for (const z of [hd, -hd]) {
        addTube(bDiagrid, [a0, y0, z], [am, ym, z], 0.13)
        addTube(bDiagrid, [a1, y0, z], [am, ym, z], 0.13)
        addTube(bDiagrid, [am, ym, z], [a0, y1, z], 0.13)
        addTube(bDiagrid, [am, ym, z], [a1, y1, z], 0.13)
      }
      // East (+X) & West (-X) Diamond Exoskeleton Diagonals
      for (const x of [hw, -hw]) {
        addTube(bDiagrid, [x, y0, a0], [x, ym, am], 0.13)
        addTube(bDiagrid, [x, y0, a1], [x, ym, am], 0.13)
        addTube(bDiagrid, [x, ym, am], [x, y1, a0], 0.13)
        addTube(bDiagrid, [x, ym, am], [x, y1, a1], 0.13)
      }
    }
    // Horizontal Diagrid Belt Ring Beams
    addBox(bDiagrid, hw * 2 + 0.25, 0.22, 0.22, 0, y1, hd)
    addBox(bDiagrid, hw * 2 + 0.25, 0.22, 0.22, 0, y1, -hd)
    addBox(bDiagrid, 0.22, 0.22, hd * 2 + 0.25, hw, y1, 0)
    addBox(bDiagrid, 0.22, 0.22, hd * 2 + 0.25, -hw, y1, 0)
  }
  struct.add(finalize('Struct_Core', bCore, M.slab), finalize('Struct_DiagridExoskeleton', bDiagrid, M.steel))

  const hvac = new THREE.Group()
  hvac.name = 'HVAC_System'
  const elec = new THREE.Group()
  elec.name = 'Electrical_System'
  const plumb = new THREE.Group()
  plumb.name = 'Plumbing_System'
  const fire = new THREE.Group()
  fire.name = 'Fire_System'

  for (let f = 0; f < 5; f++) {
    const fy = floors[f]
    const sf = new THREE.Group()
    sf.name = `Struct_Floor_${f}`
    const bSl = []
    addBox(bSl, hw * 2 - 0.15, 0.22, hd * 2 - 0.15, 0, fy, 0)
    sf.add(finalize(`Off_Sl_${f}`, bSl, M.slab))
    struct.add(sf)

    const my = fy + 2.05
    const hf = new THREE.Group()
    hf.name = `HVAC_Floor_${f}`
    const bH = []
    addBox(bH, 8.2, 0.26, 0.38, 0, my, 3.0)
    addBox(bH, 8.2, 0.26, 0.38, 0, my, -3.0)
    addBox(bH, 0.38, 0.26, 6.2, 3.8, my, 0)
    addBox(bH, 0.38, 0.26, 6.2, -3.8, my, 0)
    hf.add(finalize(`Off_Hv_${f}`, bH, M.hvac))
    hvac.add(hf)

    const ef = new THREE.Group()
    ef.name = `Elec_Floor_${f}`
    const bE = []
    addBox(bE, 8.6, 0.12, 0.28, 0, my - 0.28, 3.7)
    addBox(bE, 8.6, 0.12, 0.28, 0, my - 0.28, -3.7)
    ef.add(finalize(`Off_El_${f}`, bE, M.elec))
    elec.add(ef)

    const pf = new THREE.Group()
    pf.name = `Plumb_Floor_${f}`
    const bC = []
    const bHo = []
    const bD = []
    addTube(bC, [-3.6, my - 0.38, -1.6], [3.6, my - 0.38, -1.6], 0.055)
    addTube(bHo, [-3.6, my - 0.28, -1.8], [3.6, my - 0.28, -1.8], 0.048)
    addTube(bD, [-3.6, fy + 0.38, -1.6], [0, fy + 0.28, -1.4], 0.07)
    pf.add(finalize(`Off_Pc_${f}`, bC, M.plumbCold), finalize(`Off_Ph_${f}`, bHo, M.plumbHot), finalize(`Off_Pd_${f}`, bD, M.plumbDrain))
    plumb.add(pf)

    const ff = new THREE.Group()
    ff.name = `Fire_Floor_${f}`
    const bF = []
    addTube(bF, [-4.2, my - 0.14, 3.4], [4.2, my - 0.14, 3.4], 0.045)
    addTube(bF, [-4.2, my - 0.14, -3.4], [4.2, my - 0.14, -3.4], 0.045)
    ff.add(finalize(`Off_Fi_${f}`, bF, M.fire))
    fire.add(ff)
  }
  root.add(struct, hvac, elec, plumb, fire)
  return root
}

// ============================================================================
// GENERATE ALL 4 NEW PORTFOLIO BUILDINGS
// ============================================================================
await exportGLB(buildShoppingMall(), 'shopping-mall-bim.glb')
await exportGLB(buildResidentialTower(), 'residential-tower-bim.glb')
await exportGLB(buildIndustrialFab(), 'industrial-fab-bim.glb')
await exportGLB(buildDiagridOffice(), 'office-diagrid-bim.glb')
