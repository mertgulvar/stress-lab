import type { Rng } from './rng'
export type V = [number, number]
export interface Box { x: number; y: number; w: number; h: number }

export const sarea = (p: V[]) => { let a = 0; for (let i = 0, n = p.length; i < n; i++) { const q = p[(i + 1) % n]; a += p[i][0] * q[1] - q[0] * p[i][1] } return a / 2 }
export const area = (p: V[]) => Math.abs(sarea(p))
export function centroid(p: V[]): V {
  let a = 0, x = 0, y = 0
  for (let i = 0, n = p.length; i < n; i++) { const q = p[(i + 1) % n], c = p[i][0] * q[1] - q[0] * p[i][1]; a += c; x += (p[i][0] + q[0]) * c; y += (p[i][1] + q[1]) * c }
  return Math.abs(a) < 1e-6 ? [p[0][0], p[0][1]] : [x / (3 * a), y / (3 * a)]
}
export function bounds(ps: V[][]): Box {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9
  for (const p of ps) for (const [x, y] of p) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y }
  return { x: a, y: b, w: c - a, h: d - b }
}
export function inside(p: V[], x: number, y: number) {
  let r = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) r = !r }
  return r
}
export function hull(pts: V[]): V[] {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])
  if (p.length < 4) return p
  const cr = (o: V, a: V, b: V) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lo: V[] = [], up: V[] = []
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q) }
  for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q) }
  lo.pop(); up.pop(); return lo.concat(up)
}
/** Fizik için köşe sayısını azalt. */
export function thin(p: V[], max: number): V[] {
  const q = p.slice()
  while (q.length > max) {
    let bi = 0, ba = 1e9
    for (let i = 0; i < q.length; i++) { const a = q[(i + q.length - 1) % q.length], b = q[i], c = q[(i + 1) % q.length], s = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])); if (s < ba) { ba = s; bi = i } }
    q.splice(bi, 1)
  }
  return q
}
export function nearestOn(p: V[], x: number, y: number): V {
  let bd = 1e18, r: V = p[0]
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), qx = a[0] + dx * t, qy = a[1] + dy * t, d = (qx - x) ** 2 + (qy - y) ** 2; if (d < bd) { bd = d; r = [qx, qy] } }
  return r
}
/** Noktayı çokgenin biraz içine çek (darbe kenardan gelse de çatlak içeride başlasın). */
export function pullIn(p: V[], x: number, y: number): V {
  const c = centroid(p)
  if (!inside(p, x, y)) { const n = nearestOn(p, x, y); x = n[0]; y = n[1] }
  const n = nearestOn(p, x, y), m = Math.sqrt(area(p)) * .09
  if (Math.hypot(n[0] - x, n[1] - y) < m) { const d = Math.hypot(c[0] - x, c[1] - y) || 1, k = Math.min(1, m / d); x += (c[0] - x) * k; y += (c[1] - y) * k }
  // halka gibi içi boş şekillerde merkez dışarıda kalır: en yakın dolu noktayı ara
  if (!inside(p, x, y)) { let b = -1, r: V = [x, y]; for (let i = 0; i < 16; i++) for (const q of [.6, 1]) { const a = (i / 16) * 6.2832, X = n[0] + Math.cos(a) * m * q, Y = n[1] + Math.sin(a) * m * q; if (!inside(p, X, Y)) continue; const e = nearestOn(p, X, Y), d = Math.hypot(e[0] - X, e[1] - Y); if (d > b) { b = d; r = [X, Y] } } return r }
  return [x, y]
}
/** İki nokta arasında pürüzlü yol. rough: sapma oranı. */
export function jag(a: V, b: V, rough: number, step: number, rng: Rng): V[] {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, n = Math.max(1, Math.round(L / step)), nx = -dy / L, ny = dx / L, out: V[] = [a]
  let w = 0
  for (let i = 1; i < n; i++) { const t = (i + rng.r(-.25, .25)) / n; w = w * .6 + rng.r(-1, 1) * rough * step; const e = Math.min(1, 4 * t * (1 - t) + .15); out.push([a[0] + dx * t + nx * w * e, a[1] + dy * t + ny * w * e]) }
  out.push(b); return out
}
interface X { k: number; e: number; u: number; p: V }
const walk = (p: V[], f: X, t: X): V[] => {
  const n = p.length, o: V[] = []
  if (f.e === t.e && t.u >= f.u) return o
  let i = (f.e + 1) % n
  for (let g = 0; g <= n; g++) { o.push(p[i]); if (i === t.e) break; i = (i + 1) % n }
  return o
}
/** Çokgeni bir yol boyunca ikiye ayır. Kenar iki parçada birebir aynı kalır. */
export function cutPoly(poly: V[], line: V[], q?: V): { a: V[]; b: V[]; path: V[] } | null {
  const xs: X[] = [], n = poly.length
  for (let s = 0; s < line.length - 1; s++) {
    const [ax, ay] = line[s], rx = line[s + 1][0] - ax, ry = line[s + 1][1] - ay
    for (let e = 0; e < n; e++) {
      const [cx, cy] = poly[e], d = poly[(e + 1) % n], sx = d[0] - cx, sy = d[1] - cy, den = rx * sy - ry * sx
      if (Math.abs(den) < 1e-9) continue
      const t = ((cx - ax) * sy - (cy - ay) * sx) / den, u = ((cx - ax) * ry - (cy - ay) * rx) / den
      if (t >= 0 && t < 1 && u >= 0 && u < 1) xs.push({ k: s + t, e, u, p: [ax + rx * t, ay + ry * t] })
    }
  }
  if (xs.length < 2) return null
  xs.sort((a, b) => a.k - b.k)
  const at = (k: number): V => { const s = Math.min(line.length - 2, Math.floor(k)), f = k - s; return [line[s][0] + (line[s + 1][0] - line[s][0]) * f, line[s][1] + (line[s + 1][1] - line[s][1]) * f] }
  let best = -1, bs = -1e9
  for (let i = 0; i < xs.length - 1; i++) {
    const m = at((xs[i].k + xs[i + 1].k) / 2)
    if (!inside(poly, m[0], m[1])) continue
    const len = Math.hypot(xs[i + 1].p[0] - xs[i].p[0], xs[i + 1].p[1] - xs[i].p[1])
    const sc = q ? -Math.hypot(m[0] - q[0], m[1] - q[1]) + len * .3 : len
    if (sc > bs) { bs = sc; best = i }
  }
  if (best < 0) return null
  const A = xs[best], B = xs[best + 1], path: V[] = [A.p]
  for (let i = Math.floor(A.k) + 1; i <= Math.floor(B.k); i++) if (i > A.k && i < B.k) path.push(line[i])
  path.push(B.p)
  const a = [...path, ...walk(poly, B, A)], b = [...path.slice().reverse(), ...walk(poly, A, B)]
  if (a.length < 3 || b.length < 3) return null
  return { a, b, path }
}
/** q noktasından geçen, açısı th olan uzun pürüzlü kesim çizgisi. */
export function chord(q: V, th: number, len: number, rough: number, step: number, rng: Rng): V[] {
  const c = Math.cos(th), s = Math.sin(th), a = jag(q, [q[0] - c * len, q[1] - s * len], rough, step, rng).reverse()
  a.pop(); return a.concat(jag(q, [q[0] + c * len, q[1] + s * len], rough, step, rng))
}
export interface Crack { path: V[]; d0: number; len: number }
export interface Frac {
  /** star: darbeden ışınsal, grain: damar yönünde, split: ortadan */
  style: 'star' | 'grain' | 'split'
  k: [number, number]; sub?: number; rough?: number; step?: number; axis?: number; min?: number
}
const plen = (p: V[]) => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l }
export function fracture(poly0: V[], hit: V, f: Frac, rng: Rng): { cells: V[][]; cracks: Crack[] } {
  const poly = sarea(poly0) < 0 ? poly0.slice().reverse() : poly0, p = pullIn(poly, hit[0], hit[1])
  const bb = bounds([poly]), big = Math.hypot(bb.w, bb.h) * 1.2, A = area(poly), step = f.step ?? Math.max(5, Math.sqrt(A) / 11), rough = f.rough ?? .35, min = f.min ?? A / 60
  let cells: V[][] = [poly]; const cracks: Crack[] = []
  const add = (path: V[]) => {
    let bi = 0, bd = 1e9
    path.forEach((v, i) => { const d = Math.hypot(v[0] - p[0], v[1] - p[1]); if (d < bd) { bd = d; bi = i } })
    const push = (q: V[]) => { if (q.length > 1) cracks.push({ path: q, d0: bd, len: plen(q) }) }
    push(path.slice(bi)); push(path.slice(0, bi + 1).reverse())
  }
  const cutAt = (q: V, th: number) => {
    const i = cells.findIndex(c => inside(c, q[0], q[1])); if (i < 0) return false
    const r = cutPoly(cells[i], chord(q, th, big, rough, step, rng), q)
    if (!r || area(r.a) < min || area(r.b) < min) return false
    cells.splice(i, 1, r.a, r.b); add(r.path); return true
  }
  const k = rng.i(f.k[0], f.k[1])
  if (f.style === 'star') {
    const base = rng.r(0, 7), n = poly.length, rays: { h: X; path: V[] }[] = []
    for (let i = 0; i < k; i++) {
      const th = base + ((i + rng.r(-.3, .3)) * Math.PI * 2) / k, c = Math.cos(th), s = Math.sin(th); let h: X | null = null
      for (let e = 0; e < n; e++) { const a = poly[e], b = poly[(e + 1) % n], sx = b[0] - a[0], sy = b[1] - a[1], den = c * sy - s * sx; if (Math.abs(den) < 1e-9) continue; const t = ((a[0] - p[0]) * sy - (a[1] - p[1]) * sx) / den, u = ((a[0] - p[0]) * s - (a[1] - p[1]) * c) / den; if (t > 1e-3 && u >= 0 && u < 1 && (!h || t < h.k)) h = { k: t, e, u, p: [p[0] + c * t, p[1] + s * t] } }
      if (h) rays.push({ h, path: jag(p, h.p, rough * .8, step, rng) })
    }
    const out: V[][] = []
    for (let i = 0; i < rays.length; i++) { const a = rays[i], b = rays[(i + 1) % rays.length]; out.push([...a.path, ...walk(poly, a.h, b.h), ...b.path.slice(1).reverse()]) }
    const tot = out.reduce((s, c) => s + area(c), 0)
    if (rays.length > 2 && Math.abs(tot - A) < A * .06) { cells = out; for (const r of rays) cracks.push({ path: r.path, d0: 0, len: plen(r.path) }) }
    else for (let i = 0; i < Math.ceil(k / 2); i++) cutAt([p[0] + rng.r(-6, 6), p[1] + rng.r(-6, 6)], base + (i * Math.PI) / Math.ceil(k / 2))
  } else if (f.style === 'grain') {
    const ax = f.axis ?? Math.PI / 2, pr = Math.abs(Math.sin(ax)) * bb.w + Math.abs(Math.cos(ax)) * bb.h
    for (let i = 0; i < k; i++) { const o = i ? rng.r(-.42, .42) * pr : 0; cutAt([p[0] - Math.sin(ax) * o, p[1] + Math.cos(ax) * o], ax + rng.r(-.05, .05)) }
  } else { const th = f.axis ?? rng.r(0, 3.14); for (let i = 0; i < k; i++) cutAt([p[0] + (i ? rng.r(-8, 8) : 0), p[1] + (i ? rng.r(-8, 8) : 0)], th + rng.r(-.2, .2) + (i * Math.PI) / k) }
  // ikincil dallar: büyük parçaları, mevcut çatlaktan başlayarak böl
  for (let i = 0, g = 0; i < (f.sub ?? 0) && g < 200; g++) {
    const t = cells.slice().sort((a, b) => area(b) - area(a)), c = t[Math.min(t.length - 1, rng.i(0, Math.min(3, t.length - 1)))], m = centroid(c), v = rng.pick(c)
    const q: V = [m[0] + (v[0] - m[0]) * rng.r(0, .35), m[1] + (v[1] - m[1]) * rng.r(0, .35)], rad = Math.atan2(q[1] - p[1], q[0] - p[0])
    const th = f.style === 'grain' ? (f.axis ?? Math.PI / 2) + rng.r(-.08, .08) : rad + (rng.is(.55) ? Math.PI / 2 + rng.r(-.5, .5) : rng.s1() * rng.r(.4, .9))
    if (cutAt(q, th)) i++
  }
  return { cells, cracks }
}
/** Çokgeni dikdörtgen hücreye kırp (yumuşak eşya ağı için). */
export function clipRect(p: V[], x0: number, y0: number, x1: number, y1: number): V[] {
  const run = (s: V[], ins: (v: V) => boolean, cut: (a: V, b: V) => V) => { const o: V[] = []; for (let i = 0; i < s.length; i++) { const a = s[i], b = s[(i + 1) % s.length], A = ins(a), B = ins(b); if (A) o.push(a); if (A !== B) o.push(cut(a, b)) } return o }
  const cx = (x: number) => (a: V, b: V): V => [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])], cy = (y: number) => (a: V, b: V): V => [a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]), y]
  let r = run(p, v => v[0] >= x0, cx(x0)); if (r.length) r = run(r, v => v[0] <= x1, cx(x1)); if (r.length) r = run(r, v => v[1] >= y0, cy(y0)); if (r.length) r = run(r, v => v[1] <= y1, cy(y1)); return r
}
/* Şekil yardımcıları */
export const circ = (r: number, n = 40, ry = r, cx = 0, cy = 0): V[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * ry] as V })
export function rr(w: number, h: number, r: number | [number, number, number, number] = 0, x = -w / 2, y = -h / 2): V[] {
  const c = Array.isArray(r) ? r : [r, r, r, r], o: V[] = [], m = [[x + w, y, 1, -1, c[1], -90], [x + w, y + h, 1, 1, c[2], 0], [x, y + h, -1, 1, c[3], 90], [x, y, -1, -1, c[0], 180]] as const
  for (const [px, py, sx, sy, q, a0] of m) { if (!q) { o.push([px, py]); continue } const n = Math.max(2, Math.min(8, Math.round(q / 2.5))); for (let i = 0; i <= n; i++) { const a = ((a0 + (90 * i) / n) * Math.PI) / 180; o.push([px - sx * q + Math.cos(a) * q, py - sy * q + Math.sin(a) * q]) } }
  return o
}
/** Noktalardan yumuşak kapalı eğri (Catmull-Rom). */
export function smooth(p: V[], n = 6): V[] {
  const o: V[] = [], L = p.length
  for (let i = 0; i < L; i++) { const a = p[(i + L - 1) % L], b = p[i], c = p[(i + 1) % L], d = p[(i + 2) % L]; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)) as V) } }
  return o
}
