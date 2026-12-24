import { bounds, type V } from './geom'
import type { G, ItemDef, PartDef } from './types'
/* Çizim yardımcıları. Işık hep sol üstten. */
export type Stops = (string | [number, string])[]
const fill = (g: CanvasGradient, s: Stops) => { s.forEach((c, i) => typeof c === 'string' ? g.addColorStop(i / (s.length - 1), c) : g.addColorStop(c[0], c[1])); return g }
export const lin = (g: G, x0: number, y0: number, x1: number, y1: number, ...s: Stops) => fill(g.createLinearGradient(x0, y0, x1, y1), s)
export const rad = (g: G, x: number, y: number, r0: number, r1: number, ...s: Stops) => fill(g.createRadialGradient(x, y, r0, x, y, r1), s)
export function path(g: G, p: V[]) { g.beginPath(); p.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath() }
export const box = (g: G, x: number, y: number, w: number, h: number, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r) }
/** Dolgu: çokgenin dışına taşar, kenarı ağ keser. */
export const flood = (g: G, c: string | CanvasGradient) => { g.fillStyle = c; g.fillRect(-400, -400, 800, 800) }
/** İç kenar ışığı ve gölgesi. */
export function rim(g: G, p: V[], lit: string, dark: string, w = 3) {
  g.save(); path(g, p); g.clip(); g.lineWidth = w * 2; g.lineJoin = 'round'
  g.strokeStyle = dark; g.save(); g.translate(-w * .55, -w * .7); path(g, p); g.stroke(); g.restore()
  g.strokeStyle = lit; g.lineWidth = w; g.save(); g.translate(w * .4, w * .5); path(g, p); g.stroke(); g.restore(); g.restore()
}
/** Tohumlu küçük gürültü (çizimler her açılışta aynı). */
export function rnd(seed: number) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s & 0xfffff) / 0x100000 } }
export function specks(g: G, n: number, x: number, y: number, w: number, h: number, r0: number, r1: number, col: string, seed = 7) { const f = rnd(seed); g.fillStyle = col; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x + f() * w, y + f() * h, r0 + f() * (r1 - r0), 0, 7); g.fill() } }
export const line = (g: G, c: string | CanvasGradient, w: number, ...p: number[]) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.stroke() }

/** Parçanın eşya koordinatındaki çokgeni. */
export const place = (p: PartDef): V[] => p.at ? p.poly.map(v => [v[0] + p.at![0], v[1] + p.at![1]] as V) : p.poly
export const byZ = (d: ItemDef) => d.parts.slice().sort((a, b) => (a.z ?? 0) - (b.z ?? 0))
/** Kütüphane kartı için sağlam eşyayı düz tuvale çiz. */
export function paintItem(g: G, d: ItemDef) {
  for (const r of d.ropes ?? []) { g.strokeStyle = r.col; g.lineWidth = r.w; g.lineCap = 'round'; const L = r.n * r.seg * .5; g.beginPath(); g.moveTo(...r.from); g.quadraticCurveTo(r.from[0] + r.dir[0] * L * .7, r.from[1] + r.dir[1] * L * .4, r.from[0] + r.dir[0] * L * .8, r.from[1] + L * .55 * (r.dir[1] || .5)); g.stroke() }
  for (const p of byZ(d)) if (!p.hidden) { g.save(); g.translate(p.at?.[0] ?? 0, p.at?.[1] ?? 0); path(g, p.poly); g.clip(); p.draw(g); g.restore() }
}
export const itemBounds = (d: ItemDef) => bounds(d.parts.filter(p => !p.hidden).map(place))
export interface Region { ax: number; ay: number; bx: number; by: number }
/** Eşyanın bütün parçalarını tek dokuya diz. */
export function atlas(d: ItemDef, ss: number): { cv: HTMLCanvasElement; reg: Region[] } {
  const pad = 3, rs = d.parts.map((p, i) => { const b = bounds([p.poly]); return { i, x: b.x - pad, y: b.y - pad, w: Math.ceil((b.w + pad * 2) * ss) + 2, h: Math.ceil((b.h + pad * 2) * ss) + 2, ax: 0, ay: 0 } })
  const W = Math.max(256, Math.min(2048, Math.ceil(Math.max(Math.sqrt(rs.reduce((s, r) => s + r.w * r.h, 0)) * 1.2, ...rs.map(r => r.w + 8)))))
  let x = 6, y = 6, row = 0
  for (const r of rs.slice().sort((a, b) => b.h - a.h)) { if (x + r.w > W) { x = 0; y += row + 2; row = 0 } r.ax = x; r.ay = y; x += r.w + 2; row = Math.max(row, r.h) }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = Math.min(4096, y + row + 2); const g = cv.getContext('2d')!
  g.fillStyle = '#fff'; g.fillRect(0, 0, 4, 4)
  const reg: Region[] = []
  for (const r of rs) { const p = d.parts[r.i]; g.save(); g.beginPath(); g.rect(r.ax, r.ay, r.w, r.h); g.clip(); g.translate(r.ax - r.x * ss, r.ay - r.y * ss); g.scale(ss, ss); p.draw(g); g.restore(); reg[r.i] = { ax: r.ax, ay: r.ay, bx: r.x + (p.at?.[0] ?? 0), by: r.y + (p.at?.[1] ?? 0) } }
  return { cv, reg }
}
