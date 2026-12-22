import * as THREE from 'three'
import { ImprovedNoise } from 'three/examples/jsm/math/ImprovedNoise.js'

/**
 * Real-time first-person ski descent. No external assets: terrain, forest and
 * mountains are generated. Forward is -Z; `d` is the distance skied (d = -z).
 */

const perlin = new ImprovedNoise()
const n2 = (x: number, y: number) => perlin.noise(x, y, 7.31)
const smooth = THREE.MathUtils.smoothstep

const CHUNK_LEN = 60
const CHUNKS = 8
const HALF_W = 130
const SLOPE = 0.25
const HAZE = new THREE.Color('#b9d3e6')
const SUN_DIR = new THREE.Vector3(-0.72, 0.42, -0.5).normalize()

const pisteCentre = (d: number) => 15 * Math.sin(d * 0.0105) + 6 * Math.sin(d * 0.026 + 1)

function groundHeight(x: number, d: number) {
  const a = Math.abs(x - pisteCentre(d))
  const base = -SLOPE * d + 1.5 * Math.sin(d * 0.034)
  const bank = smooth(a, 9, 110) * (15 + 12 * n2(x * 0.012, d * 0.012))
  const off = smooth(a, 8.5, 20)
  const bumps = off * (n2(x * 0.05, d * 0.05) * 2.6 + n2(x * 0.16, d * 0.16) * 0.7)
  return base + bank + bumps
}

function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** A snow-loaded spruce: drooping, irregular skirts, white on top, dark beneath. */
function spruceGeometry() {
  const pos: number[] = []
  const col: number[] = []
  const rnd = seeded(12)
  const dark = new THREE.Color('#16302f')
  const mid = new THREE.Color('#2b4a48')
  const snow = new THREE.Color('#f3f8fc')
  const layers = 9
  const seg = 14
  const push = (p: number[], c: THREE.Color) => {
    pos.push(p[0], p[1], p[2])
    col.push(c.r, c.g, c.b)
  }
  for (let l = 0; l < layers; l++) {
    const t = l / (layers - 1)
    const y0 = 0.09 + t * 0.77
    const top = y0 + 0.2 - t * 0.06
    const r = 0.21 * Math.pow(1 - t, 0.85) + 0.02
    const ring: number[][] = []
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2 + l * 0.7
      const k = i % 2 ? 0.66 : 1.05
      const rr = r * k * (0.82 + rnd() * 0.36)
      ring.push([Math.cos(a) * rr, y0 - (i % 2 ? 0 : 0.03) + rnd() * 0.012, Math.sin(a) * rr])
    }
    for (let i = 0; i < seg; i++) {
      const a = ring[i]
      const b = ring[(i + 1) % seg]
      const ma = [a[0] * 0.55, y0 + (top - y0) * 0.36, a[2] * 0.55]
      const mb = [b[0] * 0.55, y0 + (top - y0) * 0.36, b[2] * 0.55]
      const apex = [0, top, 0]
      const loaded = rnd() > 0.3
      const edge = loaded ? snow : mid
      push(apex, dark); push(mb, edge); push(ma, edge)
      push(ma, edge); push(mb, edge); push(b, mid)
      push(ma, edge); push(b, mid); push(a, loaded ? snow : mid)
      push([0, y0 + 0.02, 0], dark); push(a, dark); push(b, dark)
    }
  }
  const trunk = new THREE.Color('#2a2523')
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    const b = ((i + 1) / 5) * Math.PI * 2
    const R = 0.013
    const A = [Math.cos(a) * R, -0.05, Math.sin(a) * R]
    const B = [Math.cos(b) * R, -0.05, Math.sin(b) * R]
    push(A, trunk); push([0, 0.3, 0], trunk); push(B, trunk)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}

function snowMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.86 })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float lateral;\nvarying float vLat;\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLat = lateral;\nvW = (modelMatrix * vec4(position,1.)).xyz;')
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying float vLat; varying vec3 vW;
        float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
        float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float dist = length(vViewPosition);
        float piste = 1. - smoothstep(7.4, 8.6, abs(vLat));
        // groomer corduroy: ribs along the slope, fading before they alias
        float aa = fwidth(vLat*17.);
        float rib = sin(vLat*34.) * (1.-smoothstep(.5,1.6,aa));
        diffuseColor.rgb *= 1. + piste*rib*.085;
        // seams between groomer passes
        float seam = abs(fract(vLat/4.+.5)-.5)*4.;
        diffuseColor.rgb *= 1. - piste*.10*(1.-smoothstep(.03,.14+dist*.002,seam));
        // tracks left by other skiers
        for(int i=0;i<4;i++){ float k=float(i);
          float c = sin(vW.z*(.085+.017*k)+k*2.1)*(1.7+k*.35) + (k-1.5)*2.2;
          float e = min(abs(vLat-c-.16),abs(vLat-c+.16));
          diffuseColor.rgb *= 1. - piste*.17*(1.-smoothstep(.02,.07+dist*.0016,e))*(1.-smoothstep(70.,140.,dist));
        }
        float g = vn(vW.xz*1.3)*.5+vn(vW.xz*6.)*.3+vn(vW.xz*23.)*.2;
        diffuseColor.rgb *= .97+.08*g;`,
      )
  }
  return m
}

interface Chunk {
  mesh: THREE.Mesh
  trees: THREE.InstancedMesh
}

function mountains() {
  const W = 7600
  const D = 2600
  const sx = 420
  const sz = 130
  const g = new THREE.PlaneGeometry(W, D, sx, sz)
  g.rotateX(-Math.PI / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    const f = (D / 2 - z) / D // 0 near, 1 far
    const ridge = 1 - Math.abs(n2(x * 0.0011 + 3.2, z * 0.0011)) * 1.9
    const fine = 1 - Math.abs(n2(x * 0.0052, z * 0.0052 + 9)) * 1.7
    const spike = 1 - Math.abs(n2(x * 0.015 + 5, z * 0.013)) * 1.6
    const mass = smooth(f, 0.06, 0.55)
    // gentle snowy apron, then a sheer wall, then towers
    const wall = smooth(ridge * 0.72 + fine * 0.3, 0.62, 0.76)
    // separate massifs with open passes between them
    const massif = 0.22 + 0.78 * smooth(n2(x * 0.00125 + 11.4, 2.7 + z * 0.0003), -0.26, 0.24)
    const y = mass * massif * (ridge * 300 + wall * (270 + fine * 260 + spike * 130)) + fine * 34
    p.setY(i, y)
  }
  g.computeVertexNormals()
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, fog: false })
  m.onBeforeCompile = (s) => {
    s.uniforms.uHaze = { value: HAZE }
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vP; varying vec3 vN2;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position; vN2 = normal;')
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vP; varying vec3 vN2; uniform vec3 uHaze;
        float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
        float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float up = normalize(vN2).y;
        float n = vn(vP.xz*.03)*.5 + vn(vec2(vP.x*.09,vP.y*.05))*.3 + vn(vec2(vP.x*.22,vP.y*.12))*.2;
        // horizontal strata + vertical chimneys
        float strata = vn(vec2(vP.x*.004, vP.y*.075 + n*1.5));
        float chimney = vn(vec2(vP.x*.075, vP.y*.008));
        vec3 rock = mix(vec3(.23,.24,.28), vec3(.55,.51,.50), strata*.55+chimney*.45);
        float snowAmt = smoothstep(.50,.68, up + (n-.5)*.42 + (strata-.5)*.16);
        diffuseColor.rgb = mix(rock, vec3(.95,.97,1.), snowAmt);`,
      )
      .replace(
        '#include <opaque_fragment>',
        `#include <opaque_fragment>
        float far = smoothstep(500., 3600., length(vViewPosition));
        float low = 1.-smoothstep(-60., 420., vP.y);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, clamp(far*.5 + low*.62, 0., .96));`,
      )
  }
  const mesh = new THREE.Mesh(g, m)
  mesh.frustumCulled = false
  return mesh
}

function skiGeometry() {
  const L = 1.75
  const g = new THREE.BoxGeometry(0.098, 0.016, L, 6, 1, 48)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = (L / 2 - p.getZ(i)) / L // 0 tail → 1 tip
    let w = 0.86 + 0.34 * Math.pow(Math.abs(t - 0.45) * 2, 2)
    if (t > 0.9) w *= Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.9) / 0.1, 2.4)))
    p.setX(i, p.getX(i) * w)
    p.setY(i, p.getY(i) + Math.pow(Math.max(0, t - 0.8) / 0.2, 2) * 0.13)
  }
  g.computeVertexNormals()
  return g
}

function skiTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 2048
  const x = c.getContext('2d')!
  x.fillStyle = '#0f2230'
  x.fillRect(0, 0, 128, 2048)
  x.fillStyle = '#e9f2f8'
  x.fillRect(0, 0, 128, 250)
  x.fillStyle = '#3f8fc4'
  x.fillRect(0, 250, 128, 26)
  x.save()
  x.translate(64, 640)
  x.rotate(-Math.PI / 2)
  x.fillStyle = '#e9f2f8'
  x.font = '800 78px "Archivo Variable", Arial, sans-serif'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText('NORDLINE', 0, 4)
  x.restore()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Soft round sprite, so airborne snow is never a square. */
function puffTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.55)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(c)
}

export interface DescentOptions {
  onTelemetry?: (kmh: number, altitude: number) => void
  still?: boolean
}

export function createDescent(canvas: HTMLCanvasElement, opts: DescentOptions = {}) {
  const small = window.innerWidth < 768
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(HAZE, 90, 440)
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 9000)
  scene.add(camera)

  // sky
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(8000, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { uSun: { value: SUN_DIR }, uHaze: { value: HAZE } },
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vD; uniform vec3 uSun; uniform vec3 uHaze;
        void main(){ vec3 d=normalize(vD); float y=max(d.y,0.);
          vec3 c = mix(uHaze, vec3(.07,.25,.55), smoothstep(-.02,.30,y));
          c = mix(c, vec3(.03,.13,.34), smoothstep(.2,.7,y));
          float s = max(dot(d,uSun),0.);
          c += vec3(1.,.97,.9)*(pow(s,900.)*6. + pow(s,28.)*.32 + pow(s,5.)*.13);
          gl_FragColor = vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  )
  sky.frustumCulled = false
  scene.add(sky)

  const sun = new THREE.DirectionalLight('#fff4e2', 3.1)
  sun.castShadow = true
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048)
  const sc = sun.shadow.camera
  sc.left = -95; sc.right = 95; sc.top = 95; sc.bottom = -95; sc.near = 1; sc.far = 420
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.15
  scene.add(sun, sun.target)
  scene.add(new THREE.HemisphereLight('#8fc0ee', '#a9c4dc', 1.35))

  const range = mountains()
  scene.add(range)

  // terrain chunks
  const snow = snowMaterial()
  const treeGeo = spruceGeometry()
  const treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })
  const TREES = small ? 90 : 150
  const SX = 104
  const SZ = 30
  const dummy = new THREE.Object3D()

  // columns are denser near the piste
  const spread = (i: number) => {
    const t = (i / SX) * 2 - 1
    return Math.sign(t) * (Math.abs(t) * 22 + Math.pow(Math.abs(t), 3) * (HALF_W - 22))
  }

  function fill(c: Chunk, index: number) {
    const g = c.mesh.geometry
    const p = g.attributes.position as THREE.BufferAttribute
    const nor = g.attributes.normal as THREE.BufferAttribute
    const lat = g.attributes.lateral as THREE.BufferAttribute
    const v = new THREE.Vector3()
    let k = 0
    for (let j = 0; j <= SZ; j++) {
      const d = (index + j / SZ) * CHUNK_LEN
      const cx = pisteCentre(d)
      for (let i = 0; i <= SX; i++, k++) {
        const u = spread(i)
        const x = cx + u
        p.setXYZ(k, x, groundHeight(x, d), -d)
        lat.setX(k, u)
        const e = 0.6
        v.set(groundHeight(x - e, d) - groundHeight(x + e, d), 2 * e, groundHeight(x, d + e) - groundHeight(x, d - e)).normalize()
        nor.setXYZ(k, v.x, v.y, v.z)
      }
    }
    p.needsUpdate = nor.needsUpdate = lat.needsUpdate = true

    const rnd = seeded(index * 7919 + 17)
    for (let i = 0; i < TREES; i++) {
      const d = (index + rnd()) * CHUNK_LEN
      const side = rnd() > 0.5 ? 1 : -1
      const u = side * (11.5 + Math.pow(rnd(), 1.35) * 100)
      const x = pisteCentre(d) + u
      // clearings, so the mountains stay visible
      const dense = n2(x * 0.021 + 40, d * 0.021) > -0.12
      const s = dense ? 7 + rnd() * 9 : 0.0001
      dummy.position.set(x, groundHeight(x, d) - 0.15, -d)
      dummy.rotation.set((rnd() - 0.5) * 0.06, rnd() * 6.28, (rnd() - 0.5) * 0.06)
      dummy.scale.set(s * (0.85 + rnd() * 0.35), s, s * (0.85 + rnd() * 0.35))
      dummy.updateMatrix()
      c.trees.setMatrixAt(i, dummy.matrix)
    }
    c.trees.instanceMatrix.needsUpdate = true
  }

  const chunks: Chunk[] = []
  for (let c = 0; c < CHUNKS; c++) {
    const g = new THREE.BufferGeometry()
    const count = (SX + 1) * (SZ + 1)
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('lateral', new THREE.BufferAttribute(new Float32Array(count), 1))
    const idx: number[] = []
    for (let j = 0; j < SZ; j++)
      for (let i = 0; i < SX; i++) {
        const a = j * (SX + 1) + i
        const b = a + SX + 1
        idx.push(a, a + 1, b, a + 1, b + 1, b)
      }
    g.setIndex(idx)
    const mesh = new THREE.Mesh(g, snow)
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    const trees = new THREE.InstancedMesh(treeGeo, treeMat, TREES)
    trees.castShadow = true
    trees.receiveShadow = true
    trees.frustumCulled = false
    scene.add(mesh, trees)
    chunks.push({ mesh, trees })
  }
  let first = -999
  const ensure = (d: number) => {
    const want = Math.max(0, Math.floor(d / CHUNK_LEN) - 1)
    if (want === first) return
    for (let i = want; i < want + CHUNKS; i++) {
      if (first <= i && i < first + CHUNKS) continue
      fill(chunks[i % CHUNKS], i)
    }
    first = want
  }

  // skis, fixed to the skier
  const skis = new THREE.Group()
  const skiMat = new THREE.MeshStandardMaterial({ map: skiTexture(), roughness: 0.32, metalness: 0.1 })
  const skiGeo = skiGeometry()
  const ski = [-1, 1].map((side) => {
    const m = new THREE.Mesh(skiGeo, skiMat)
    m.position.set(side * 0.2, 0, side * 0.06)
    m.scale.set(1.25, 1.25, 1.25)
    m.castShadow = true
    m.receiveShadow = true
    skis.add(m)
    return m
  })
  scene.add(skis)

  // airborne snow
  const puff = puffTexture()
  const FL = small ? 260 : 520
  const fp = new Float32Array(FL * 3)
  const fr = seeded(3)
  for (let i = 0; i < FL; i++) {
    fp[i * 3] = (fr() - 0.5) * 26
    fp[i * 3 + 1] = (fr() - 0.4) * 12
    fp[i * 3 + 2] = -fr() * 40
  }
  const flakeGeo = new THREE.BufferGeometry()
  flakeGeo.setAttribute('position', new THREE.BufferAttribute(fp, 3))
  const flakes = new THREE.Points(
    flakeGeo,
    new THREE.PointsMaterial({ color: '#ffffff', size: 0.06, map: puff, transparent: true, opacity: 0.75, depthWrite: false, fog: false }),
  )
  flakes.frustumCulled = false
  scene.add(flakes)

  // spray thrown by the edges in a turn
  const SP = 160
  const sp = new Float32Array(SP * 3).fill(-9999)
  const sv = new Float32Array(SP * 3)
  const sprayGeo = new THREE.BufferGeometry()
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3))
  const spray = new THREE.Points(
    sprayGeo,
    new THREE.PointsMaterial({ color: '#f6fbff', size: 0.16, map: puff, transparent: true, opacity: 0.55, depthWrite: false }),
  )
  spray.frustumCulled = false
  scene.add(spray)
  let nextSpray = 0

  let dist = 130
  let t = 0
  let speed = 60

  const line = (d: number) => pisteCentre(d) + 3.6 * Math.sin(d * 0.062)

  function place(dt: number) {
    t += dt
    speed = 62 + 9 * Math.sin(t * 0.23) + 4 * Math.sin(t * 0.71)
    dist += (speed / 3.6) * dt
    ensure(dist)

    const x = line(dist)
    const heading = Math.atan2(line(dist + 3) - line(dist - 3), 6)
    const look = Math.atan2(pisteCentre(dist + 40) - x, 40)
    const turn = -Math.sin(dist * 0.062) // -1…1, sign of the carve
    const y = groundHeight(x, dist)
    const pitch = Math.atan2(groundHeight(line(dist + 1.5), dist + 1.5) - groundHeight(line(dist - 1.5), dist - 1.5), 3)
    const chatter = opts.still ? 0 : Math.sin(t * 31) * 0.006 + Math.sin(t * 19.3) * 0.008

    camera.position.set(x, y + 1.62 - Math.abs(turn) * 0.12 + chatter, -dist)
    camera.rotation.order = 'YXZ'
    camera.rotation.set(camPitch + chatter * 0.25, -(heading * 0.45 + look * 0.55), -turn * 0.075)

    skis.position.set(x, y + 0.03 + chatter * 0.6, -dist)
    skis.rotation.order = 'YXZ'
    skis.rotation.set(pitch, -heading, 0)
    skis.translateZ(-1.95)
    ski.forEach((m) => (m.rotation.z = -turn * 0.42))

    sky.position.copy(camera.position)
    range.position.set(x, camera.position.y - 345, camera.position.z - 1750)

    // keep the shadow map on stable texels
    const s = 10
    const fx = Math.round(x / s) * s
    const fz = Math.round((-dist - 62) / s) * s
    sun.target.position.set(fx, groundHeight(fx, -fz), fz)
    sun.position.copy(sun.target.position).addScaledVector(SUN_DIR, 210)

    for (let i = 0; i < FL; i++) {
      const k = i * 3
      let rz = fp[k + 2] - camera.position.z
      if (rz > 1 || rz < -60) {
        rz = -40 + (rz > 1 ? 0 : fr() * 40)
        fp[k] = x + (fr() - 0.5) * 26
        fp[k + 1] = camera.position.y - rz * SLOPE * -1 + (fr() - 0.4) * 12
        fp[k + 2] = camera.position.z + rz
      }
      fp[k + 1] -= dt * 0.8
    }
    flakeGeo.attributes.position.needsUpdate = true

    const load = Math.max(0, Math.abs(turn) - 0.45)
    if (dt > 0 && load > 0) {
      for (let j = 0; j < 4; j++) {
        const k = (nextSpray++ % SP) * 3
        sp[k] = x + turn * -0.28 + (fr() - 0.5) * 0.15
        sp[k + 1] = y + 0.06
        sp[k + 2] = -dist - 1.2 - fr() * 0.9
        sv[k] = -turn * (1.5 + fr() * 3)
        sv[k + 1] = 0.6 + fr() * 1.6
        sv[k + 2] = (-speed / 3.6) * (0.75 + fr() * 0.15)
      }
    }
    for (let i = 0; i < SP; i++) {
      const k = i * 3
      if (sp[k] < -9000) continue
      sv[k + 1] -= 5 * dt
      sp[k] += sv[k] * dt
      sp[k + 1] += sv[k + 1] * dt
      sp[k + 2] += sv[k + 2] * dt
    }
    sprayGeo.attributes.position.needsUpdate = true
  }

  let camPitch = -0.2
  function resize() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // hold a wide horizontal view on phones without going fisheye
    camera.fov = w < h ? 82 : 66
    camPitch = w < h ? -0.24 : -0.2
    camera.updateProjectionMatrix()
  }

  let raf = 0
  let last = 0
  let running = false
  let hud = 0
  const altitude = () => 2740 - ((dist * SLOPE) % 1300)
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    place(dt)
    renderer.render(scene, camera)
    if (now - hud > 120) {
      hud = now
      opts.onTelemetry?.(speed, altitude())
    }
  }

  resize()
  ensure(dist)
  place(0)
  renderer.render(scene, camera)
  opts.onTelemetry?.(speed, altitude())

  const ro = new ResizeObserver(() => {
    resize()
    place(0)
    renderer.render(scene, camera)
  })
  ro.observe(canvas)

  return {
    start() {
      if (running || opts.still) return
      running = true
      last = performance.now()
      raf = requestAnimationFrame(frame)
    },
    stop() {
      running = false
      cancelAnimationFrame(raf)
    },
    /** Used to capture the still images in /public. */
    pose(d: number, up: number, yaw: number, pitch: number, fov: number) {
      dist = d
      place(0)
      skis.visible = false
      camera.position.y += up
      camera.rotation.set(pitch, yaw, 0)
      camera.fov = fov
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
    },
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose()
      })
      renderer.dispose()
    },
  }
}
