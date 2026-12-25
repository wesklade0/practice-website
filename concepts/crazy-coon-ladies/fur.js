// Pettable Maine Coon fur. Plain ES module, no dependencies.
//
//   const fur = createFur(canvas, { coat: 'brown-tabby', onPet(speed01) {} })  // null without WebGL
//   fur.setCoat(name) · fur.setRunning(bool) · fur.destroy()
//
// How it works: every hair is a real, curved, tapered ribbon (instanced geometry),
// painted tail-end first so each lock overlaps the next like roof shingles. Hairs
// gather into wisps, wisps into locks. Strokes push into a small spring grid on the
// CPU, uploaded as a texture that bends the hairs and lets them drift back.

const GRID = 128            // comb field resolution
const SEGMENTS = 9          // ribbon segments per hair
const DENSITY = 0.076       // hairs per CSS px²
const MAX_HAIRS = 150000
const BRUSH = 78            // stroke radius, CSS px
const WAVE_MS = 700
const FLOW = 1.32           // resting lay of the coat, radians (down, slightly right)

// Each hair type is four colours from root to tip: root, middle, band, tip.
// ground = between markings, mark = tabby markings, red/redMark = torbie patches.
const GROUND_BROWN = ['#b59f85', '#86684a', '#b98d5c', '#5d4029']
const MARK_BROWN = ['#8f7560', '#3d291e', '#21160f', '#110b08']
const RED = ['#edcfa6', '#cf9159', '#d99c60', '#b46a3a']
const RED_MARK = ['#dfb07c', '#a55c30', '#964b24', '#7a381a']
const COATS = {
  'brown-tabby': { ground: GROUND_BROWN, mark: MARK_BROWN, sheen: '#ffdcae', gloss: 0.3 },
  'silver-tabby': {
    ground: ['#f4f3f1', '#d9d9d9', '#cfd0d2', '#85888d'],
    mark: ['#d5d5d6', '#56585c', '#232427', '#101113'], sheen: '#eef3ff', gloss: 0.26,
  },
  'black-smoke': {
    ground: ['#fffdf8', '#b9b4af', '#262326', '#121114'],
    mark: ['#fffdf8', '#a19c98', '#1c1a1d', '#0c0b0e'], sheen: '#b9c4dc', gloss: 0.3,
  },
  'red-tabby': { ground: RED, mark: RED_MARK, sheen: '#ffe3bb', gloss: 0.28 },
  'torbie': { ground: GROUND_BROWN, mark: MARK_BROWN, red: RED, redMark: RED_MARK, sheen: '#ffdcae', gloss: 0.3 },
  'blue': {
    ground: ['#a5a9b0', '#767c86', '#676d78', '#525864'],
    mark: ['#a0a4ac', '#717781', '#626873', '#4e545f'], sheen: '#e6ebf5', gloss: 0.3,
  },
}

const VERT = `
precision highp float;
attribute vec2 aStrip;   // t along the hair, side -1..1
attribute vec4 aRoot;    // x, y, length, half width
attribute vec4 aShape;   // angle, random, bend, shade
attribute vec4 aLook;    // gather x, gather y, tabby, patch
uniform vec2 uSize;
uniform vec2 uField;
uniform float uPx, uTime, uIdle, uGlossA, uGlossB, uRipple;
uniform vec4 uWave;      // origin x, y, front radius, softness
uniform vec3 uColA[16];
uniform vec3 uColB[16];
uniform vec3 uSheenA, uSheenB;
uniform sampler2D uComb;
varying vec3 vCol;
varying vec4 vEdge;      // side * drawn half width, true half width, opacity, side

vec3 ramp(vec3 a, vec3 b, vec3 c, vec3 d, float t, float j) {
  vec3 k = mix(a, b, smoothstep(0.08, 0.34, t + j * 0.6));
  k = mix(k, c, smoothstep(0.34, 0.56, t + j));
  return mix(k, d, smoothstep(0.66, 0.92, t + j * 1.7));
}
// a macro, so phone drivers never copy the palette arrays per vertex
#define COAT(c) mix(mix(ramp(c[0], c[1], c[2], c[3], t, j), ramp(c[4], c[5], c[6], c[7], t, j), aLook.z),   mix(ramp(c[8], c[9], c[10], c[11], t, j), ramp(c[12], c[13], c[14], c[15], t, j), aLook.z), aLook.w)

void main() {
  float t = aStrip.x, rnd = aShape.y;
  vec2 root = vec2(aRoot.x + uSize.x * 0.5, aRoot.y);

  vec2 e = texture2D(uComb, clamp(root / uField, 0.002, 0.998)).xy * 2.0 - 254.0 / 255.0;
  vec2 comb = e * abs(e) * 1.6;
  float push = min(length(comb), 1.0);

  float a = aShape.x;
  vec2 lay = vec2(cos(a), sin(a)) * 0.92;
  // idle: a slow breath through the coat and a light draught
  float br = sin(uTime * 1.1 - root.y * 0.004 + root.x * 0.0015);
  float dr = sin(uTime * 0.7 + root.x * 0.011 + root.y * 0.006) * sin(uTime * 0.43 - root.x * 0.004 + rnd * 1.5);
  lay *= 1.0 + uIdle * 0.045 * br;
  lay += uIdle * vec2(-lay.y, lay.x) * 0.075 * dr;

  float jag = fract(rnd * 57.31);
  float dist = length(root - uWave.xy) + (jag - 0.5) * 70.0 * step(1.0, uWave.w);
  float w = clamp((uWave.z - dist) / max(uWave.w, 0.001) + 0.5, 0.0, 1.0);
  w = w * w * (3.0 - 2.0 * w);
  lay *= 1.0 - uRipple * w * (1.0 - w) * 1.6;

  vec2 v = lay * (1.0 - 0.9 * push) + comb;
  // ruffled hairs splay a little, each its own way
  float sa = rnd * 41.0;
  v += vec2(cos(sa), sin(sa)) * push * 0.13;
  float m = length(v);
  v *= min(1.0, 1.08 / max(m, 0.001));
  m = min(m, 1.08);

  float len = aRoot.z, bend = aShape.z;
  vec2 n = vec2(-v.y, v.x);
  float ph = rnd * 23.0;
  vec2 gather = aLook.xy * (1.0 - 0.35 * push);
  float s = t * (0.72 + 0.28 * t);
  vec2 p = root + v * len * s + gather * t * t + n * len * (bend * t * t + 0.018 * sin(ph + t * 7.0) * t);
  vec2 d = v * len * (0.72 + 0.56 * t) + gather * 2.0 * t
         + n * len * (2.0 * bend * t + 0.018 * (sin(ph + t * 7.0) + 7.0 * t * cos(ph + t * 7.0)));
  float dl = length(d);
  vec2 tg = d / max(dl, 0.001);

  float hw = aRoot.w * (0.75 + 0.25 * smoothstep(0.0, 0.2, t)) * pow(max(1.0 - t, 0.0), 0.62);
  float ext = max(hw, 0.35 * uPx) + 0.6 * uPx;
  p += vec2(-tg.y, tg.x) * aStrip.y * ext;

  float j = (jag - 0.5) * 0.2;
  vec3 c = mix(COAT(uColA), COAT(uColB), w);
  vec3 sheen = mix(uSheenA, uSheenB, w);
  float gloss = mix(uGlossA, uGlossB, w);

  // light: buried roots go dark, tips catch it
  float open = push * 0.72;
  float occ = mix(0.20 + open, 1.0, smoothstep(0.0, 0.80, t));
  // rising near the root, lying flat near the tip
  float rise = mix(1.1, 0.12, smoothstep(0.0, 0.85, t)) + (1.0 - min(m, 1.0)) * 0.9;
  vec3 T = normalize(vec3(tg * max(m, 0.15), rise));
  vec3 L = normalize(vec3(-0.45, -0.62, 0.64));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float tl = dot(T, L), th = dot(T, H);
  float diff = sqrt(max(1.0 - tl * tl, 0.0));
  float sp = sqrt(max(1.0 - th * th, 0.0));
  float spec = pow(sp, 26.0) * (0.35 + 0.65 * jag) * smoothstep(0.25, 0.7, t);
  float soft = pow(sp, 6.0);
  c *= c;                       // to linear-ish
  c *= mix(vec3(1.07, 0.98, 0.90), vec3(0.95, 1.0, 1.05), fract(rnd * 13.7));
  c = pow(c, vec3(1.0 + 0.55 * (1.0 - occ)));   // light bounced deep in the coat keeps its colour
  c *= occ * occ * (0.42 + 0.78 * diff) * aShape.w * (0.86 + 0.3 * soft);
  c += sheen * sheen * spec * gloss * 0.62 * aShape.w * (0.10 + 1.25 * sqrt(max(c.g, 0.0)));
  vCol = sqrt(max(c, 0.0));

  vEdge = vec4(aStrip.y * ext, hw, mix(0.94, 0.55, smoothstep(0.75, 1.0, t)), aStrip.y);
  gl_Position = vec4(p.x / uSize.x * 2.0 - 1.0, 1.0 - p.y / uSize.y * 2.0, 0.0, 1.0);
}`

const FRAG = `
precision mediump float;
uniform mediump float uPxF;
varying vec3 vCol;
varying vec4 vEdge;
void main() {
  float hw = max(vEdge.y, 0.35 * uPxF);
  float a = clamp((hw - abs(vEdge.x)) / uPxF + 0.5, 0.0, 1.0);
  a *= min(1.0, vEdge.y / (0.35 * uPxF)) * vEdge.z;
  float round_ = 1.06 - 0.30 * vEdge.w * vEdge.w + 0.10 * vEdge.w;
  gl_FragColor = vec4(vCol * round_ * a, a);
}`

// ---------------------------------------------------------------- noise

function hash(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h = Math.imul(h ^ (h >>> 16), 2246822519 | 0)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}
function noise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y)
  let u = x - xi, v = y - yi
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s)
  return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v
}
const snoise = (x, y, s) => noise(x, y, s) * 2 - 1
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }

// Classic (blotched) tabby: broad bands wrapping bullseyes, bent by large slow noise.
const EYE = 560
function tabby(x, y) {
  const wx = x + 78 * snoise(x / 210, y / 210, 11) + 13 * snoise(x / 80, y / 80, 12)
  const wy = y + 78 * snoise(x / 210, y / 210, 13) + 13 * snoise(x / 80, y / 80, 14)
  const gx = Math.floor(wx / EYE), gy = Math.floor(wy / EYE)
  let sum = 0, ang = 0
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = (gx + i + 0.5 + (hash(gx + i, gy + j, 15) - 0.5) * 0.5) * EYE
    const cy = (gy + j + 0.5 + (hash(gx + i, gy + j, 16) - 0.5) * 0.5) * EYE
    const dx = (wx - cx) * 0.78, dy = (wy - cy) * 1.15
    const e = Math.exp(-Math.hypot(dx, dy) / 46)
    sum += e
    ang += e * Math.atan2(dy, dx)
  }
  const dist = -46 * Math.log(sum + 1e-9)
  const swirl = ang / (sum + 1e-9)
  const b = Math.cos(dist / 23 + 0.9 * Math.sin(swirl) + 0.4)
  return smooth(-0.1, 0.55, b + 0.3 * snoise(x / 150, y / 150, 17) - 0.12)
}
function patches(x, y) {
  const n = snoise(x / 190, y / 170, 21) + 0.5 * snoise(x / 85, y / 80, 22) + 0.2 * snoise(x / 34, y / 34, 23)
  return smooth(0.06, 0.2, n)
}

// nearest jittered cell centre -> [x, y, rand, rand, d1, d2]
const near = new Float64Array(6)
function cell(x, y, size, s) {
  const gx = Math.floor(x / size), gy = Math.floor(y / size)
  let d1 = 1e9, d2 = 1e9, bx = 0, by = 0
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = (gx + i + 0.1 + 0.8 * hash(gx + i, gy + j, s)) * size
    const cy = (gy + j + 0.1 + 0.8 * hash(gx + i, gy + j, s + 1)) * size
    const d = (cx - x) * (cx - x) + (cy - y) * (cy - y)
    if (d < d1) { d2 = d1; d1 = d; near[0] = cx; near[1] = cy; bx = gx + i; by = gy + j } else if (d < d2) d2 = d
  }
  near[2] = hash(bx, by, s + 2); near[3] = hash(bx, by, s + 3)
  near[4] = Math.sqrt(d1); near[5] = Math.sqrt(d2)
}

// Everything is keyed to lattice position measured from top centre, so a
// rebuild after a resize grows the same coat instead of a different one.
function growHairs(width, height, thin) {
  const padX = 70, padTop = 150, padBottom = 20
  const area = (width + padX * 2) * (height + padTop + padBottom)
  const density = Math.min(DENSITY * thin, MAX_HAIRS * thin / area)
  const fat = Math.min(1.9, Math.sqrt(DENSITY / density))
  const step = 1 / Math.sqrt(density)
  const x0 = Math.floor((-width / 2 - padX) / step), x1 = Math.ceil((width / 2 + padX) / step)
  const y0 = Math.floor(-padTop / step), y1 = Math.ceil((height + padBottom) / step)
  const max = (x1 - x0 + 1) * (y1 - y0 + 1)
  const raw = new Float32Array(max * 12), key = new Float32Array(max)
  const fx = Math.cos(FLOW), fy = Math.sin(FLOW)
  let n = 0
  for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
    const r1 = hash(gx, gy, 1), r2 = hash(gx, gy, 2), r3 = hash(gx, gy, 3), r4 = hash(gx, gy, 4), r5 = hash(gx, gy, 5)
    const x = (gx + r1) * step, y = (gy + r2) * step

    cell(x, y, 58, 31)
    const lx = near[0], ly = near[1], lr = near[2], lr2 = near[3], ld = near[4]
    const lockEdge = smooth(0, 16, near[5] - near[4])
    cell(x, y, 17, 41)
    const wx = near[0], wy = near[1], wr = near[2], wr2 = near[3]
    const wispEdge = smooth(0, 6, near[5] - near[4])

    const guard = r3 > 0.95, down = r3 < 0.22
    const angle = FLOW + 0.55 * snoise(x / 420, y / 380, 6) + 0.22 * snoise(x / 130, y / 130, 7)
      + (lr - 0.5) * 0.46 + (wr - 0.5) * 0.26 + (r4 - 0.5) * (guard ? 0.42 : 0.13)
    let len = 112 * (0.8 + 0.4 * lr2) * (0.84 + 0.32 * wr2) * (0.78 + 0.4 * r5)
    let half = (0.5 + 0.36 * r4) * fat
    if (guard) { len *= 1.3; half *= 0.8 }
    if (down) { len *= 0.66; half *= 1.35 }

    const pull = guard ? 0.25 : 1
    const gxTip = ((wx - x) * 0.72 + (lx - x) * 0.4) * pull
    const gyTip = ((wy - y) * 0.45 + (ly - y) * 0.25) * pull

    // soft body volume, plus shadowed gaps between locks and wisps
    const body = 1 + 0.36 * snoise(x / 300, y / 260, 8)
    const gap = (0.62 + 0.38 * lockEdge) * (0.78 + 0.22 * wispEdge)
    const shade = 1.12 * body * gap * (0.78 + 0.44 * lr) * (0.85 + 0.3 * wr2) * (0.88 + 0.24 * r5) * (down ? 0.72 : 1) * (guard ? 1.15 : 1)

    const o = n * 12
    raw[o] = x; raw[o + 1] = y; raw[o + 2] = len; raw[o + 3] = half
    raw[o + 4] = angle; raw[o + 5] = hash(gx, gy, 9)
    raw[o + 6] = (lr2 - 0.5) * 0.3 + (wr - 0.5) * 0.2 + (r1 - 0.5) * 0.12
    raw[o + 7] = shade
    raw[o + 8] = gxTip; raw[o + 9] = gyTip
    // ticking: stray dark hairs through the ground, stray lighter ones through the markings
    const tick = r4 > 0.86 ? 0.75 : r4 < 0.08 ? -0.5 : (r1 - 0.5) * 0.34
    raw[o + 10] = Math.min(1, Math.max(0, tabby(x, y) + tick)); raw[o + 11] = patches(x, y)
    // paint order: far end of the lay first; whole locks and wisps shingle over the next
    const along = (px, py) => px * fx + py * fy
    key[n] = -(0.45 * along(x, y) + 0.3 * along(wx, wy) + 0.25 * along(lx, ly)) + (lr - 0.5) * 34 + (wr2 - 0.5) * 14
      - ld * 0.18 + (guard ? 10 : 0) - (down ? 14 : 0)
    n++
  }
  const order = new Uint32Array(n)
  for (let i = 0; i < n; i++) order[i] = i
  order.sort((a, b) => key[a] - key[b])
  const out = new Float32Array(n * 12)
  for (let i = 0; i < n; i++) {
    const s = order[i] * 12, d = i * 12
    for (let k = 0; k < 12; k++) out[d + k] = raw[s + k]
  }
  return { data: out, count: n }
}

// ---------------------------------------------------------------- helpers

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
const flat = c => new Float32Array([c.ground, c.mark, c.red || c.ground, c.redMark || c.mark].flat().map(rgb).flat())
const palette = name => {
  const c = COATS[name] || COATS['brown-tabby']
  return { cols: flat(c), sheen: rgb(c.sheen), gloss: c.gloss }
}

function program(gl, vs, fs) {
  const p = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    gl.attachShader(p, s)
    gl.deleteShader(s)
  }
  ;['aStrip', 'aRoot', 'aShape', 'aLook'].forEach((name, i) => gl.bindAttribLocation(p, i, name))
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl.deleteProgram(p); return null }
  return p
}

// ---------------------------------------------------------------- public

/**
 * @param {HTMLCanvasElement} canvas sized by CSS
 * @param {{coat?: string, onPet?: (speed01: number) => void, adaptive?: boolean}} [options]
 *   adaptive: false keeps full quality even on slow machines (for stills)
 */
export function createFur(canvas, options = {}) {
  const { onPet, adaptive = true } = options
  const attrs = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }
  let gl = null, inst = null
  try {
    gl = canvas.getContext('webgl2', attrs)
    if (gl) inst = { draw: gl.drawArraysInstanced.bind(gl), divisor: gl.vertexAttribDivisor.bind(gl) }
    else gl = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs)
  } catch { gl = null }
  if (!gl) return null
  const bindExtension = () => {
    if (typeof gl.drawArraysInstanced === 'function') return true
    const ext = gl.getExtension('ANGLE_instanced_arrays')
    if (!ext) return false
    inst = { draw: ext.drawArraysInstancedANGLE.bind(ext), divisor: ext.vertexAttribDivisorANGLE.bind(ext) }
    return true
  }
  if (!bindExtension() || gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 1) return null

  let prog, stripBuf, hairBuf, combTex, u
  let hairs = null, grown = { w: 0, h: 0, thin: 0 }
  let W = 0, H = 0, ratio = 1
  let level = 0, locked = !adaptive
  let raf = 0, running = true, dead = false, lost = false, dirty = true
  let last = 0, clock = 0

  const motionQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null
  let still = !!(motionQuery && motionQuery.matches)

  let coatName = COATS[options.coat] ? options.coat : 'brown-tabby'
  let from = palette(coatName), to = from
  let wave = null, queued = null

  function initGL() {
    prog = program(gl, VERT, FRAG)
    if (!prog) return false
    const strip = []
    for (let i = 0; i <= SEGMENTS; i++) strip.push(i / SEGMENTS, -1, i / SEGMENTS, 1)
    stripBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, stripBuf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.STATIC_DRAW)
    hairBuf = gl.createBuffer()
    combTex = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, combTex)
    for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) {
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v])
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GRID, GRID, 0, gl.RGBA, gl.UNSIGNED_BYTE, texels)
    u = {}
    for (const name of ['uSize', 'uField', 'uPx', 'uPxF', 'uTime', 'uIdle', 'uGlossA', 'uGlossB', 'uRipple', 'uWave', 'uColA', 'uColB', 'uSheenA', 'uSheenB', 'uComb']) {
      u[name] = gl.getUniformLocation(prog, name)
    }
    gl.useProgram(prog)
    for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i)
    gl.bindBuffer(gl.ARRAY_BUFFER, stripBuf)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, hairBuf)
    for (let i = 0; i < 3; i++) {
      gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 48, i * 16)
      inst.divisor(i + 1, 1)
    }
    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.CULL_FACE)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.uniform1i(u.uComb, 0)
    if (hairs) gl.bufferData(gl.ARRAY_BUFFER, hairs.data, gl.STATIC_DRAW)
    return true
  }

  // -------- comb field: a grid of damped springs
  const cells = GRID * GRID
  const dx = new Float32Array(cells), dy = new Float32Array(cells)
  const vx = new Float32Array(cells), vy = new Float32Array(cells)
  const texels = new Uint8Array(cells * 4).fill(127)
  let awake = false

  function relax(dt) {
    if (!awake) return
    const steps = Math.max(1, Math.ceil(dt / 0.017)), h = dt / steps
    const k = 8.5, damp = Math.exp(-4.3 * h)
    let energy = 0
    for (let s = 0; s < steps; s++) for (let i = 0; i < cells; i++) {
      if (dx[i] === 0 && dy[i] === 0 && vx[i] === 0 && vy[i] === 0) continue
      vx[i] = (vx[i] - k * dx[i] * h) * damp
      vy[i] = (vy[i] - k * dy[i] * h) * damp
      dx[i] += vx[i] * h
      dy[i] += vy[i] * h
      const e = Math.abs(dx[i]) + Math.abs(dy[i]) + Math.abs(vx[i]) + Math.abs(vy[i])
      if (e < 0.0012) dx[i] = dy[i] = vx[i] = vy[i] = 0
      else if (e > energy) energy = e
    }
    awake = energy > 0
    upload()
  }
  // square-root coding spends the 8 bits near rest, so the slow settle stays smooth
  const code = v => { v /= 1.6; return Math.max(0, Math.min(254, Math.round(127 + 127 * Math.sign(v) * Math.sqrt(Math.abs(v))))) }
  function upload() {
    for (let i = 0; i < cells; i++) { texels[i * 4] = code(dx[i]); texels[i * 4 + 1] = code(dy[i]) }
    gl.bindTexture(gl.TEXTURE_2D, combTex)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GRID, GRID, gl.RGBA, gl.UNSIGNED_BYTE, texels)
  }

  function stroke(ax, ay, bx, by, strength) {
    const sx = bx - ax, sy = by - ay, L = Math.hypot(sx, sy)
    if (L < 0.01) return
    const ux = sx / L, uy = sy / L
    const cw = W / GRID, ch = H / GRID, R = BRUSH * 1.5
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - R) / cw)), i1 = Math.min(GRID - 1, Math.ceil((Math.max(ax, bx) + R) / cw))
    const j0 = Math.max(0, Math.floor((Math.min(ay, by) - R) / ch)), j1 = Math.min(GRID - 1, Math.ceil((Math.max(ay, by) + R) / ch))
    const s2 = BRUSH * BRUSH * 0.32
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const px = (i + 0.5) * cw - ax, py = (j + 0.5) * ch - ay
      const along = Math.min(L, Math.max(0, px * ux + py * uy))
      const ox = px - ux * along, oy = py - uy * along
      const f = Math.exp(-(ox * ox + oy * oy) / s2)
      if (f < 0.01) continue
      const side = (px * -uy + py * ux) / (BRUSH * 0.3)        // signed distance from the path
      const part = Math.max(-1, Math.min(1, side)) * 0.72
      const tx = ux * 0.66 - uy * part, ty = uy * 0.66 + ux * part
      const g = Math.min(1, f * strength * (0.25 + L / 28)), c = i + j * GRID
      dx[c] += (tx - dx[c]) * g
      dy[c] += (ty - dy[c]) * g
      vx[c] *= 1 - g
      vy[c] *= 1 - g
    }
    awake = true
  }

  // -------- pointer: window-level and passive, so text laid over the fur never blocks a pet
  let pen = null, petX = null, petY = null, petSpeed = 0, petting = false
  const old = { touch: canvas.style.touchAction }
  canvas.style.touchAction = 'pan-y'

  function onMove(ev) {
    if (!running || dead || lost || !W) return
    const r = canvas.getBoundingClientRect()
    const x = (ev.clientX - r.left) * W / (r.width || 1), y = (ev.clientY - r.top) * H / (r.height || 1)
    if (x < 0 || y < 0 || x > W || y > H) { pen = null; return }
    const now = ev.timeStamp || performance.now()
    if (pen && pen.id === ev.pointerId && (ev.pointerType === 'touch' || now - pen.t < 600)) {
      const d = Math.hypot(x - pen.x, y - pen.y)
      const speed = Math.min(1, d / Math.max(4, now - pen.t) / 1.8)
      stroke(pen.x, pen.y, x, y, 0.55 + 0.45 * speed)
      petSpeed = Math.max(petSpeed, speed)
      petting = true
      petX = x; petY = y
    }
    pen = { x, y, t: now, id: ev.pointerId }
    schedule()
  }
  function onDown(ev) { pen = null; onMove(ev) }
  function onEnd(ev) { if (pen && pen.id === ev.pointerId && ev.pointerType !== 'mouse') pen = null }

  // -------- size and quality
  function measure() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) { W = H = 0; return }
    if (W && (w !== W || h !== H) && awake) { dx.fill(0); dy.fill(0); vx.fill(0); vy.fill(0) }
    W = w; H = h
    const max = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)
    ratio = Math.min(window.devicePixelRatio || 1, 1.5) * [1, 0.8, 0.65, 0.65][level]
    ratio = Math.min(ratio, max / w, max / h)
    const pw = Math.max(1, Math.round(w * ratio)), ph = Math.max(1, Math.round(h * ratio))
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph }
    const thin = level > 2 ? 0.55 : 1
    if (w > grown.w || h > grown.h || w * h < grown.w * grown.h * 0.5 || thin !== grown.thin) {
      grown = { w, h, thin }
      hairs = growHairs(w, h, thin)
      gl.bindBuffer(gl.ARRAY_BUFFER, hairBuf)
      gl.bufferData(gl.ARRAY_BUFFER, hairs.data, gl.STATIC_DRAW)
    }
    dirty = true
  }

  let ticks = 0, spent = 0, baseline = 0
  function pace(ms) {
    if (locked || ms > 1500) return           // ignore tab switches
    ticks++
    if (ticks <= 4) return                    // skip warm-up and rebuild frames
    spent += ms
    const seen = ticks - 4
    if (seen < 30 && (seen < 3 || spent < 1200)) return      // very slow machines are judged sooner
    const avg = spent / seen
    ticks = 0; spent = 0
    if (!level) baseline = avg
    if (avg < 23) return
    if (level < 3) { level++; measure(); return }
    // nothing helped: the display itself is slow (e.g. low-power 30 Hz), so give the detail back
    if (avg < 60 && avg > baseline * 0.9) { level = 0; measure() }
    if (avg > 90) still = true                // too slow for idle motion: rest, but still answer petting
    locked = true
  }

  // -------- coat changes
  function startWave(name) {
    coatName = name
    to = palette(name)
    const x = petX === null ? W / 2 : Math.min(petX, W), y = petY === null ? H / 2 : Math.min(petY, H)
    wave = { t: 0, x, y, reach: Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) }
  }
  function settleCoat() { from = to; wave = null }

  // -------- frame
  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height)
    const base = to.cols, dim = 0.3
    gl.clearColor(base[0] * dim, base[1] * dim * 0.9, base[2] * dim * 0.8, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(u.uSize, W, H)
    gl.uniform2f(u.uField, W, H)
    gl.uniform1f(u.uPx, 1 / ratio)
    gl.uniform1f(u.uPxF, 1 / ratio)
    gl.uniform1f(u.uTime, clock)
    gl.uniform1f(u.uIdle, still ? 0 : 1)
    gl.uniform3fv(u.uColA, from.cols); gl.uniform3fv(u.uColB, to.cols)
    gl.uniform3fv(u.uSheenA, from.sheen); gl.uniform3fv(u.uSheenB, to.sheen)
    gl.uniform1f(u.uGlossA, from.gloss); gl.uniform1f(u.uGlossB, to.gloss)
    if (wave) {
      const k = Math.min(1, wave.t / WAVE_MS)
      if (still) gl.uniform4f(u.uWave, W / 2, H / 2, (k - 0.5) * 1e6, 1e6)       // plain cross-fade
      else {
        const soft = 150, e = k * (0.55 + 0.45 * k)
        gl.uniform4f(u.uWave, wave.x, wave.y, -110 + e * (wave.reach + 260), soft)
      }
      gl.uniform1f(u.uRipple, still ? 0 : 1)
    } else {
      gl.uniform4f(u.uWave, 0, 0, 1e6, 0.5)
      gl.uniform1f(u.uRipple, 0)
    }
    inst.draw(gl.TRIANGLE_STRIP, 0, (SEGMENTS + 1) * 2, hairs.count)
  }

  function frame(now) {
    raf = 0
    if (!running || dead || lost) return
    const ms = last ? now - last : 16
    last = now
    if (!W) return                              // hidden; the resize observer wakes us
    const dt = Math.min(ms, 60) / 1000
    clock = (clock + dt) % 3600
    relax(dt)
    if (wave) {
      wave.t += Math.min(ms, 60)
      if (wave.t >= WAVE_MS) {
        settleCoat()
        if (queued) { const q = queued; queued = null; if (q !== coatName) startWave(q) }
      }
      dirty = true
    }
    if (petting) {
      if (onPet) onPet(petSpeed)
      petSpeed *= Math.exp(-dt * 7)
      if (petSpeed < 0.01) { petSpeed = 0; petting = false; if (onPet) onPet(0) }
    }
    if (!still || awake || dirty) { pace(ms); dirty = false; draw() }   // pace may resize (and so wipe) the canvas, so it goes first
    if (!still || awake || dirty || wave || petting) schedule()
    else last = 0
  }
  function schedule() { if (!raf && running && !dead && !lost) raf = requestAnimationFrame(frame) }

  // -------- wiring
  const onLost = ev => { ev.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0 }
  const onRestored = () => {
    if (dead) return
    if (!bindExtension() || !initGL()) return
    lost = false; last = 0
    measure()
    dirty = true
    schedule()
  }
  const onMotion = () => { still = motionQuery.matches; dirty = true; schedule() }
  const onResize = () => {
    if (dead || lost) return
    measure()
    if (W) draw()                             // resizing wipes the canvas, so refill it right away
    schedule()
  }

  if (!initGL()) { canvas.style.touchAction = old.touch; return null }
  measure()
  if (W) draw()

  const quiet = { passive: true }
  window.addEventListener('pointermove', onMove, quiet)
  window.addEventListener('pointerdown', onDown, quiet)
  window.addEventListener('pointerup', onEnd, quiet)
  window.addEventListener('pointercancel', onEnd, quiet)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', onRestored)
  let observer = null
  if (typeof ResizeObserver === 'function') { observer = new ResizeObserver(onResize); observer.observe(canvas) }
  window.addEventListener('resize', onResize, quiet)        // also catches zoom / display changes
  if (motionQuery && motionQuery.addEventListener) motionQuery.addEventListener('change', onMotion)
  schedule()

  return {
    setCoat(name) {
      if (dead || !COATS[name]) return
      if (wave) { queued = name; return }
      if (name === coatName) return
      if (!running || lost || !W) { coatName = name; to = palette(name); settleCoat(); dirty = true; return }
      startWave(name)
      schedule()
    },
    setRunning(on) {
      if (dead || running === !!on) return
      running = !!on
      last = 0; pen = null; ticks = 0; spent = 0
      if (running) { dirty = true; schedule() } else {
        cancelAnimationFrame(raf); raf = 0
        if (petting) { petting = false; petSpeed = 0; if (onPet) onPet(0) }
      }
    },
    destroy() {
      if (dead) return
      dead = true
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onEnd)
      window.removeEventListener('pointercancel', onEnd)
      window.removeEventListener('resize', onResize)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      if (observer) observer.disconnect()
      if (motionQuery && motionQuery.removeEventListener) motionQuery.removeEventListener('change', onMotion)
      gl.deleteBuffer(stripBuf); gl.deleteBuffer(hairBuf); gl.deleteTexture(combTex); gl.deleteProgram(prog)
      canvas.style.touchAction = old.touch
    },
  }
}
