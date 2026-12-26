import Matter from 'matter-js'
import earcut from 'earcut'
import { area, bounds, centroid, chord, clipRect, cutPoly, fracture, hull, inside, nearestOn, sarea, thin, type Box, type Crack, type V } from './geom'
import { GL, hex, rgba, WHITE, type Tex } from './gl'
import { Lattice, type Soft } from './lattice'
import { MAT } from './materials'
import { atlas, path, place, type Region } from './art'
import { Fx, fxSheet, spr } from './fx'
import { paintStage } from './stage'
import { Rng } from './rng'
import type { Act, ItemDef, Material, PartDef, RopeDef, ToolId, VurucuId } from './types'

const { Engine, Body, Bodies, Composite, Constraint, Events, Sleeping, Vertices } = Matter
const H = 1 / 120, MSH = 1000 / 120, DEPTH = 22
export interface Snd {
  hit(mat: string, pow: number, pan: number, size: number): void
  crack(mat: string, pow: number, pan: number, size: number): void
  shard(mat: string, pow: number, pan: number, size: number): void
  fx(id: string, vol: number, pan: number, rate?: number): void
}
export interface Part { rot: number; pc: V; def: PartDef; di: number; poly: V[]; z: number; mat: Material; hidden: boolean; mesh: Float32Array | null }
interface Rope { def: RopeDef; p: Float32Array; o: Float32Array; free: boolean; n: number; hid: boolean }
interface Kid { e: Ent; c: Matter.Constraint; at: V }
export interface Ent {
  uid: number; def: ItemDef; mat: Material; parts: Part[]; com: V; body: Matter.Body; lat: Lattice | null; soft: Soft | null
  tex: Tex; own: boolean; reg: Region[]; ss: number; hp: number; hpMax: number; stage: number
  cells: V[][] | null; cracks: Crack[]; crackF: number; crackT: number; crackEnd: number; seedHit: V
  piece: boolean; broken: boolean; area: number; depth: number; depthT: number; ord: number; age: number
  tiltA: number; tilt: number; tiltV: number; lie: number; lieV: number; still: number; spin: number
  freeze: number; pend: (() => void)[]; hold: { x: number; y: number; a: number }
  ropes: Rope[]; kids: Kid[]; parent: Ent | null; leaving: number; ly: number; grace: number; press: number; jit: number; lv: V; lava: number; snd: number; fallen: number; fl: number; sc: number; mx: number; don: number; akit: { a: Extract<Act, { do: 'akit' }>; t: number; k: number }[]; tie: Matter.Constraint | null; yuru: number; jet: number; b0: number; b1: number; kar: Float32Array | null; crit: boolean
}
export interface WorldEvent { t: 'break' | 'hit' | 'select' | 'spawn' | 'remove' | 'cut' | 'top'; id?: string; uid?: number }
export interface WorldOpts { seed?: number; snd: Snd; hero?: boolean; dark: boolean; reduced: boolean; intensity: number; particles: number; vibrate(ms: number): void; on(e: WorldEvent): void; cx?: number; cxAt?: number; bandPx?: number; phone?: boolean }
const BRITTLE = new Set(['cam', 'seramik', 'ahsap', 'plastik', 'tas', 'buz', 'sabun'])
const FLAT = new Set(['cam', 'seramik', 'kagit'])
const KALICI = new Set(['metal', 'karton', 'kagit', 'kopuk', 'sabun'])
const VURUCU = new Set<string>(['cekic', 'tokmak', 'lastik', 'pres', 'kesici'])
const BOYA = ['#ff7a1a', '#8b5cf6', '#2f7bff', '#1ec8c0', '#ff3d7f', '#ffd23f']
/** Top fırlatıcının güllesi: katalogda yok. */
const GULLE: ItemDef = { id: 'gulle', ad: 'Top', kategori: '', malzeme: 'lastik', kg: .22, dayanim: 1e9, imza: '', ses: 'lastik', son: 'wreck', cell: 7, kirilmaz: true, parts: [{ id: 'ana', solid: true, poly: Array.from({ length: 22 }, (_, i) => [Math.cos(i / 22 * 6.2832) * 13, Math.sin(i / 22 * 6.2832) * 13] as V), draw(g) { const q = g.createRadialGradient(-4, -5, 1, 0, 0, 19); q.addColorStop(0, '#d7f1ff'); q.addColorStop(.4, '#2f8dff'); q.addColorStop(1, '#0b3a96'); g.fillStyle = q; g.fillRect(-30, -30, 60, 60) } }] }
const out4 = new Float32Array(4)
const ease = (t: number) => 1 - (1 - t) ** 3
const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v

export class World {
  gl: GL; engine: Matter.Engine; ents: Ent[] = []; fx: Fx; rng: Rng; seed: number
  w = 1; h = 1; s = 1; dpr = 1; band = 84; cx = .5; L = -300; R = 300; top = -500
  tool: ToolId = 'cekic'; selected: Ent | null = null; time = 0; manual = false
  private bg: Tex | null = null; private fxTex: Tex; private walls: Matter.Body[] = []; private raf = 0; private last = 0; private acc = 0; private uid = 1; private ordN = 1
  private atl = new Map<string, { cv: HTMLCanvasElement; reg: Region[]; tex: Tex; ss: number }>()
  private shake = 0; private shT = 1; 
  ptr = { x: 0, y: -200, down: false, on: false, touch: false, t: 9, hist: [] as { x: number; y: number; t: number }[] }
  private swing = { t: 9, th: .7, thV: 0, charge: 0, pow: 1, held: 0 }
  private grab: { e: Ent; c: Matter.Constraint; l: V } | null = null
  private pr = { y: -900, vy: 0, touch: false, tick: 0, r: 1, top0: 0, base: new Map<Ent, { top: number }>() }
  private cut = { tr: [] as { x: number; y: number; t: number }[], open: new Map<Ent, V[]>(), done: new Set<Ent>() }
  /** başarım */
  ema = 16; q = 0; private slow = 0; fps = 60; private timers: { t: number; f: () => void }[] = []
  constructor(public cv: HTMLCanvasElement, public o: WorldOpts) {
    this.gl = new GL(cv); this.seed = o.seed ?? (Date.now() ^ (performance.now() * 1000)) >>> 0; this.rng = new Rng(this.seed)
    this.engine = Engine.create({ enableSleeping: true, positionIterations: 6, velocityIterations: 5, constraintIterations: 2 }); this.engine.gravity.y = 1.5
    this.fx = new Fx(this.rng, (x, d, s, mul) => { if (this.rng.is(.35)) this.fx.stains.length < 26 && this.fx.stains.push({ x, y: d * 22 + 3, s: s * .3, a: 0, col: '#' + (mul & 0xffffff).toString(16).padStart(6, '0').replace(/(..)(..)(..)/, '$3$2$1'), k: this.rng.i(1, 3), t: 0, sweep: 0 }) })
    this.fxTex = this.gl.tex(fxSheet().cv); this.fx.amount = o.particles
    Events.on(this.engine, 'collisionStart', ev => this.collide(ev.pairs))
    this.resize()
  }
  /* ---------- boyut ve arka plan ---------- */
  resize() {
    const r = this.cv.getBoundingClientRect(); if (r.width < 2) return
    this.dpr = Math.min(this.q > 1 ? 1 : this.o.phone ? 2 : 2, window.devicePixelRatio || 1); this.w = r.width; this.h = r.height
    this.cv.width = Math.round(this.w * this.dpr); this.cv.height = Math.round(this.h * this.dpr)
    this.s = this.o.hero ? clamp(Math.min(this.h / 470, this.w / 400), .5, 1.6) : clamp(Math.min(this.h / 560, this.w / 430), .45, 1.9)
    this.band = this.o.hero ? (this.o.bandPx ? this.o.bandPx / this.s : 76) : 84; this.cx = this.o.cxAt ?? .5
    this.L = -(this.w * this.cx) / this.s; this.R = (this.w * (1 - this.cx)) / this.s; this.top = -(this.h - this.band * this.s) / this.s
    for (const b of this.walls) Composite.remove(this.engine.world, b)
    const o = { isStatic: true, friction: .8, restitution: .1, label: 'duvar', collisionFilter: { category: 1, mask: 0xffff, group: 0 } }
    this.walls = [Bodies.rectangle((this.L + this.R) / 2, 100, 6000, 200, { ...o, label: 'zemin' }), Bodies.rectangle((this.o.hero && this.cx > .6 ? this.L + (this.w * .5) / this.s : this.L) - 100, -1500, 200, 4200, o), Bodies.rectangle(this.R + 100, -1500, 200, 4200, o)]
    Composite.add(this.engine.world, this.walls)
    for (const e of this.ents) if (!e.leaving) { const p = e.body.position, m = Math.min(60, e.area ** .5 / 2); if (p.x < this.L + m || p.x > this.R - m) { Body.setPosition(e.body, { x: clamp(p.x, this.L + m, this.R - m), y: p.y }); Sleeping.set(e.body, false) } }
    this.paintBg()
  }
  paintBg() { if (this.bg) this.gl.free(this.bg); this.bg = this.gl.tex(paintStage(this.w * Math.min(1.5, this.dpr), this.h * Math.min(1.5, this.dpr), (this.h - this.band * this.s) * Math.min(1.5, this.dpr), this.s * Math.min(1.5, this.dpr), this.o.dark, !!this.o.hero)) }
  setDark(d: boolean) { if (d !== this.o.dark) { this.o.dark = d; this.paintBg() } }
  toW(px: number, py: number): V { return [px / this.s + this.L, (py - (this.h - this.band * this.s)) / this.s] }
  toS(x: number, y: number): V { return [(x - this.L) * this.s, y * this.s + this.h - this.band * this.s] }
  get maxPieces() { return Math.round((this.o.phone ? 150 : 300) * [1, .7, .45][this.q]) }
  pan(x: number) { return clamp((x - (this.L + this.R) / 2) / (this.R - this.L) * 1.4, -1, 1) }
  after(t: number, f: () => void) { this.timers.push({ t, f }) }

  /* ---------- eşya kurma ---------- */
  private art(d: ItemDef) { let a = this.atl.get(d.id); const ss = Math.min(3, this.s * this.dpr * 1.1); if (!a) { const k = atlas(d, ss); a = { ...k, tex: this.gl.tex(k.cv), ss }; this.atl.set(d.id, a); this.buda() } else { this.atl.delete(d.id); this.atl.set(d.id, a) } return a }
  /** Sahnede kullanılmayan en eski eşya resimlerini bellekten at. */
  private buda() { const max = this.o.phone ? 8 : 16; if (this.atl.size <= max) return; let n = this.atl.size - max; for (const [id, a] of this.atl) { if (n <= 0) break; if (a.tex.refs === 1) { this.gl.free(a.tex); this.atl.delete(id); a.cv.width = a.cv.height = 1; n-- } } }
  get dokuMB() { let s = 0; for (const t of this.gl.texs) s += t.w * t.h * 4; return s / 1e6 }
  private mk(def: ItemDef, parts: Part[], src: { tex: Tex; reg: Region[]; ss: number }): Ent {
    const mat = parts[0].mat; src.tex.refs++
    return { uid: this.uid++, def, mat, parts, com: [0, 0], body: null!, lat: null, soft: null, tex: src.tex, own: false, reg: src.reg, ss: src.ss, hp: 1, hpMax: 1, stage: 0, cells: null, cracks: [], crackF: 0, crackT: 0, crackEnd: 1, seedHit: [0, 0], piece: false, broken: false, area: parts.reduce((s, p) => s + (p.hidden ? 0 : area(p.poly)), 0), depth: 0, depthT: 0, ord: this.ordN++, age: 0, tiltA: this.rng.r(0, 3.14), tilt: 0, tiltV: 0, lie: 0, lieV: 0, still: 0, spin: 0, freeze: 0, pend: [], hold: { x: 0, y: 0, a: 0 }, ropes: [], kids: [], parent: null, leaving: 0, ly: 0, grace: 0, press: 0, jit: 0, lv: [0, 0], lava: 0, snd: 0, fallen: 0, fl: 0, sc: 1, mx: 1, don: 1, akit: [], tie: null, yuru: 0, jet: 0, b0: 0, b1: 0, kar: null, crit: def.catlak === undefined ? BRITTLE.has(mat.id) : !!def.catlak }
  }
  private bp(e: Ent) { return bounds(e.parts.filter(p => !p.hidden).map(p => p.poly)) }
  /** Gövdeyi görünen (ezilmiş) biçime göre kur. */
  private refit(e: Ent, first = false) {
    let ps = e.parts.filter(p => p.def.solid && !p.hidden); if (!ps.length) ps = [e.parts.filter(p => !p.hidden).sort((a, b) => area(b.poly) - area(a.poly))[0] ?? e.parts[0]]
    const kg = e.piece ? Math.max(.02, (e.parts[0].def.kg ?? e.def.kg * clamp(e.area / this.fullArea(e.def), .01, 1))) : e.def.kg
    const polys = ps.map(p => thin(hull(e.lat ? p.poly.map(v => { e.lat!.at(v[0], v[1], out4, e.lat!.q); return [v[0] + out4[0], v[1] + out4[1]] as V }) : p.poly), p.poly.length > 27 ? 26 : 12)).filter(p => p.length > 2 && area(p) > 4)
    if (!polys.length) { const c = centroid(ps[0].poly); polys.push([[c[0] - 2, c[1] - 2], [c[0] + 2, c[1] - 2], [c[0] + 2, c[1] + 2], [c[0] - 2, c[1] + 2]]) }
    const tot = polys.reduce((s, p) => s + area(p), 0), old = e.body, dens = kg / tot
    const mk = (p: V[]) => { const c = centroid(p); return Body.create({ position: { x: c[0], y: c[1] }, vertices: Vertices.clockwiseSort(p.map(v => ({ x: v[0], y: v[1] })) as Matter.Vector[]), density: dens } as Matter.IChamferableBodyDefinition) }
    // yassı kırıklar farklı derinlikte durur; birbirine takılıp havada kalmasın
    const kay = !!e.parts[0].def.kaygan, hafif = !!e.parts[0].def.hafif && e.piece, small = e.piece && !kay && !e.parts[0].def.dizilir && (e.area < 900 || BRITTLE.has(e.mat.id) || hafif), round = e.def.id === 'top' || e.def.id === 'gulle' || !!e.parts[0].def.axle
    const f = { category: e.piece ? (small ? 8 : 4) : 2, mask: this.yalnizYer ? 1 : small ? 1 | 2 : 0xffff, group: 0 }
    const opt = { friction: kay ? 0 : e.mat.fric, frictionStatic: kay || e.mat.fric < .1 ? .02 : .8, frictionAir: hafif ? .055 : e.piece && FLAT.has(e.mat.id) ? .022 : .004, restitution: !e.piece && e.def.sek ? e.def.sek : e.mat.rest, slop: .06, collisionFilter: f, sleepThreshold: 50 }
    const b = polys.length === 1 ? mk(polys[0]) : Body.create({ parts: polys.map(mk) }); Object.assign(b, opt); for (const p of b.parts) { p.friction = opt.friction; p.restitution = opt.restitution; p.collisionFilter = f }
    if (round) b.friction = .5
    const com: V = [b.position.x, b.position.y], a = old?.angle ?? 0, co = Math.cos(a), si = Math.sin(a), pos = old ? old.position : { x: 0, y: 0 }, dx = com[0] - e.com[0], dy = com[1] - e.com[1]
    const vel = old ? Body.getVelocity(old) : { x: 0, y: 0 }, av = old ? Body.getAngularVelocity(old) : 0
    Body.setPosition(b, old ? { x: pos.x + dx * co - dy * si, y: pos.y + dx * si + dy * co } : { x: 0, y: 0 }); Body.setAngle(b, a); Body.setVelocity(b, vel); Body.setAngularVelocity(b, av)
    if (old) Composite.remove(this.engine.world, old)
    ;(b as unknown as { ent: Ent }).ent = e; e.com = com; e.body = b; Composite.add(this.engine.world, b)
    for (const k of e.kids) { const x = k.at[0] - com[0], y = k.at[1] - com[1]; k.c.bodyA = b; k.c.pointA = { x: x * co - y * si, y: x * si + y * co }; (k.c as unknown as { angleA: number }).angleA = a; b.collisionFilter.group = -e.uid }
    if (this.grab?.e === e) { this.grab.c.bodyB = b; const x = this.grab.l[0] - com[0], y = this.grab.l[1] - com[1]; this.grab.c.pointB = { x: x * co - y * si, y: x * si + y * co }; (this.grab.c as unknown as { angleB: number }).angleB = a }
    if (e.tie) { const q = this.asma(e); e.tie.bodyB = b; const x = q[0] - com[0], y = q[1] - com[1]; e.tie.pointB = { x: x * co - y * si, y: x * si + y * co }; (e.tie as unknown as { angleB: number }).angleB = a }
    if (!first) this.wake()
  }
  private fa = new Map<string, number>()
  private fullArea(d: ItemDef) { let a = this.fa.get(d.id); if (!a) { a = area(d.parts[0].poly); this.fa.set(d.id, a) } return a }
  private newLat(e: Ent, from: Lattice | null, avg?: V) {
    const s = { ...(e.mat.soft as Soft), ...(e.mat.id === MAT[e.def.malzeme].id ? e.def.soft : {}) } as Soft
    if (!e.mat.soft || (e.piece && e.area < 420)) return
    const b = bounds(e.parts.map(p => p.poly)), c = Math.max(e.def.cell ?? 14, 7); e.soft = s; const l = (e.lat = new Lattice({ x: b.x - 1, y: b.y - 1, w: b.w + 2, h: b.h + 2 }, c))
    if (from) for (let i = 0; i < l.n; i++) { const x = l.X(i), y = l.Y(i); from.at(x, y, out4, from.q); l.q[i * 2] = out4[0] - (avg?.[0] ?? 0); l.q[i * 2 + 1] = out4[1] - (avg?.[1] ?? 0); l.z[i] = out4[3]; from.at(x, y, out4); l.d[i * 2] = out4[0] - (avg?.[0] ?? 0); l.d[i * 2 + 1] = out4[1] - (avg?.[1] ?? 0) }
    for (const p of e.parts) p.mesh = null
  }
  spawn(def: ItemDef, x?: number, o: { y?: number; v?: number; grace?: number } = {}): Ent {
    const a = this.art(def), parts: Part[] = def.parts.map((d, i) => ({ def: d, di: i, poly: place(d), z: d.z ?? 0, mat: MAT[d.mat ?? def.malzeme], hidden: !!d.hidden, mesh: null, rot: 0, pc: centroid(place(d)) }))
    const e = this.mk(def, parts.filter(p => !p.def.axle), { tex: a.tex, reg: a.reg, ss: a.ss }); e.hp = e.hpMax = def.kirilmaz ? 1e9 : def.dayanim > 2 ? def.dayanim * .94 : def.dayanim > 1 ? def.dayanim * .88 : def.dayanim * .85
    this.newLat(e, null); this.refit(e, true)
    const b = bounds(parts.filter(p => !p.hidden).map(p => p.poly)), hw = b.w / 2 + 6
    if (x === undefined) x = this.freeSpot(hw)
    x = clamp(x, this.L + hw, Math.max(this.L + hw, this.R - hw))
    const y = o.y ?? this.top - b.h * .6 - 20
    Body.setPosition(e.body, { x: x + e.com[0] - (b.x + b.w / 2), y: y + e.com[1] }); Body.setVelocity(e.body, { x: 0, y: o.v ?? ((def.sek ?? 0) > .5 ? 5 : 26) }); e.grace = o.grace ?? 1.2
    for (const p of parts.filter(p => p.def.axle)) {
      const k = this.mk(def, [p], { tex: a.tex, reg: a.reg, ss: a.ss }); k.parent = e; k.ord = e.ord + .4; k.piece = true; k.def = { ...def, soft: undefined }; this.newLat(k, null); this.refit(k, true)
      const at = p.def.at!, c = Constraint.create({ bodyA: e.body, pointA: { x: at[0] - e.com[0], y: at[1] - e.com[1] }, bodyB: k.body, pointB: { x: 0, y: 0 }, length: 0, stiffness: .85, damping: .1 })
      k.body.collisionFilter = { category: 2, mask: 0xffff, group: -e.uid }; e.body.collisionFilter = { ...e.body.collisionFilter, group: -e.uid }
      Body.setPosition(k.body, { x: e.body.position.x + at[0] - e.com[0], y: e.body.position.y + at[1] - e.com[1] }); Body.setVelocity(k.body, { x: 0, y: o.v ?? 26 }); Composite.add(this.engine.world, c); e.kids.push({ e: k, c, at }); k.grace = e.grace; this.ents.push(k)
    }
    for (const r of def.ropes ?? []) { const n = r.rulo ? 3 : r.n, max = Math.max(r.n, r.rulo ?? 0), k: Rope = { def: r, p: new Float32Array((max + 1) * 2), o: new Float32Array((max + 1) * 2), free: false, n, hid: !!r.gizli }; this.layRope(e, k); e.ropes.push(k) }
    this.kur(e)
    this.ents.push(e); this.sort(); if (def.id !== 'top' && def.id !== 'gulle') { this.selected = e; this.o.on({ t: 'spawn', id: def.id, uid: e.uid }) } return e
  }
  private freeSpot(hw: number) {
    const it = this.items(); let best = 0, bs = -1e9
    for (let i = 0; i <= 14; i++) { const x = this.L + hw + ((this.R - this.L - hw * 2) * i) / 14; let s = -Math.abs(x) * .25; for (const e of it) { const b = e.body.bounds, d = Math.max(b.min.x - (x + hw), x - hw - b.max.x); s += Math.min(0, d) * 3 } if (s > bs) { bs = s; best = x } }
    return best
  }
  items() { return this.ents.filter(e => !e.piece && !e.leaving && e.def.id !== 'top' && e.def.id !== 'gulle') }
  pieces() { return this.ents.filter(e => e.piece && !e.parent && !e.leaving) }
  private sort() { this.ents.sort((a, b) => a.depthT - b.depthT || a.ord - b.ord) }
  private wake() { for (const e of this.ents) if (e.body && e.body.isSleeping && !e.leaving) Sleeping.set(e.body, false) }
  /* ---------- koordinat ---------- */
  wp(e: Ent, x: number, y: number): V { if (e.lat) { e.lat.at(x, y, out4); x += out4[0]; y += out4[1] } const b = e.body, c = Math.cos(b.angle), s = Math.sin(b.angle), X = (x - e.com[0]) * e.sc * e.mx, Y = (y - e.com[1]) * e.sc; return [b.position.x + X * c - Y * s, b.position.y + X * s + Y * c + e.depth * DEPTH] }
  ip(e: Ent, wx: number, wy: number): V { const b = e.body; wy -= e.depth * DEPTH; if (e.lie > .01) { const k = 1 - .66 * e.lie, f = b.bounds.max.y; wy = f + (wy - f) / k } const c = Math.cos(b.angle), s = Math.sin(b.angle), X = wx - b.position.x, Y = wy - b.position.y; let x = ((X * c + Y * s) / e.sc) * e.mx + e.com[0], y = (-X * s + Y * c) / e.sc + e.com[1]; if (e.lat) { e.lat.at(x, y, out4); x -= out4[0]; y -= out4[1] } return [x, y] }
  private partAt(e: Ent, p: V): Part | null { let r: Part | null = null; for (const q of e.parts) if (!q.hidden && inside(q.poly, p[0], p[1]) && (!r || q.z >= r.z)) r = q; return r }
  pick(wx: number, wy: number, rad: number, all = false): { e: Ent; p: V; part: Part } | null {
    let best: { e: Ent; p: V; part: Part } | null = null, bd = rad, ust: { e: Ent; p: V; part: Part } | null = null
    for (let i = this.ents.length - 1; i >= 0; i--) {
      const e = this.ents[i]; if (e.leaving || (!all && e.def.id === 'top')) continue
      const b = e.body.bounds; if (wx < b.min.x - 40 - rad || wx > b.max.x + 40 + rad || wy < b.min.y - 60 - rad || wy > b.max.y + 40 + rad) continue
      const p = this.ip(e, wx, wy), q = this.partAt(e, p); if (q) { if (all || !e.piece || !e.parts[0].def.hafif) return ust && e.piece ? ust : { e, p, part: q }; ust ??= { e, p, part: q }; continue }
      const vis = e.parts.filter(z => !z.hidden); for (const z of vis) { const n = nearestOn(z.poly, p[0], p[1]), in0 = !e.piece && wx > b.min.x && wx < b.max.x && wy > b.min.y && wy < b.max.y, d = Math.hypot(n[0] - p[0], n[1] - p[1]) * (in0 ? .3 : 1) + (e.piece ? 6 : 0); if (d < bd) { bd = d; best = { e, p: n, part: z } } }
    }
    return ust ?? best
  }

  /* ---------- hasar ---------- */
  private seedCracks(e: Ent, p: V) {
    if (e.cells) return; const m = e.parts[0], f = m.def.frac ?? e.mat.frac, r = fracture(m.poly, p, f, this.rng); e.cells = r.cells; e.cracks = r.cracks; e.seedHit = p
    e.crackEnd = Math.max(1, ...r.cracks.map(c => c.d0 + c.len))
  }
  damage(e: Ent, dmg: number, p: V, dir: V, pow: number) {
    if (e.broken) return
    if (e.def.davranis === 'topac') e.b0 = Math.min(.7, e.b0 + .2 * pow)
    if (e.def.davranis === 'yuru') e.yuru = 2.6
    if (e.def.davranis === 'sisir' && e.sc > 1.22) dmg = 99
    if (!e.def.kirilmaz && dmg <= 0) return
    if (e.def.kirilmaz) { this.acts(e, e.def.hit ?? [], p, dir, pow); this.o.on({ t: 'hit', id: e.def.id, uid: e.uid }); return }
    const brittle = e.crit; this.seedCracks(e, p)
    const before = e.hpMax - e.hp; e.hp -= dmg; const now = e.hpMax - e.hp, f = clamp(now / e.hpMax, 0, 1)
    if (brittle) { e.crackT = e.crackEnd * (f >= 1 ? 1.05 : .16 + .74 * f ** 1.15)
      // ikinci bir noktaya vurulursa oradan da çatlak çıksın
      if (before > 0 && e.hp > 0 && (e.parts[0].def.frac ?? e.mat.frac).style !== 'split' && Math.hypot(p[0] - e.seedHit[0], p[1] - e.seedHit[1]) > 24 && e.cells!.length < 40) { const i = e.cells!.findIndex(c => inside(c, p[0], p[1])); if (i >= 0) { const r = fracture(e.cells![i], p, { ...(e.parts[0].def.frac ?? e.mat.frac), k: [3, 4], sub: 0, min: 60 }, this.rng); if (r.cells.length > 1) { e.cells!.splice(i, 1, ...r.cells); for (const c of r.cracks) e.cracks.push({ ...c, d0: c.d0 }) } } }
    }
    this.acts(e, e.def.hit ?? [], p, dir, pow)
    for (const s of e.def.stages ?? []) if (before < s.at && now >= s.at) this.acts(e, s.acts, p, dir, pow)
    this.o.on({ t: 'hit', id: e.def.id, uid: e.uid })
    if (e.hp <= 0) { e.hp = 0; e.pend.push(() => this.finish(e, p, dir, pow)) }
  }
  private finish(e: Ent, p: V, dir: V, pow: number) {
    if (e.broken || e.leaving) return; e.broken = true; if (e.tie) { Composite.remove(this.engine.world, e.tie); e.tie = null }
    const w = this.wp(e, p[0], p[1]); this.o.snd.crack(e.mat.id, clamp(.5 + pow * .3, .4, 1.4), this.pan(w[0]), Math.sqrt(e.area)); this.o.vibrate(28)
    this.acts(e, e.def.end ?? [], p, dir, pow, true)
    if (e.def.son === 'shatter') this.shatter(e, p, dir, pow, (e.def.end ?? []).some(a => a.do === 'spin'))
    else this.o.on({ t: 'break', id: e.def.id, uid: e.uid })
  }
  /** Ana parçayı, önceden çizilmiş çatlak çizgilerinden ayır. */
  shatter(e: Ent, p: V, dir: V, pow: number, spin = false) {
    this.seedCracks(e, p); const cells = e.cells!, main = e.parts[0], rest = e.parts.slice(1).filter(q => !q.hidden), was = e.piece, made: Ent[] = []
    const carry = cells.map(() => [] as Part[])
    for (const q of rest) { const c = centroid(q.poly); let i = q.def.carry !== undefined && this.rng.is(q.def.carry) ? cells.findIndex(z => inside(z, c[0], c[1])) : -1; if (q.def.carry === 1 && i < 0) i = 0; if (i >= 0) carry[i].push(q); else this.detach(e, q, .8, true) }
    for (let i = 0; i < cells.length; i++) {
      if (area(cells[i]) < 5) continue
      const k = this.derive(e, [{ ...main, poly: cells[i], mesh: null }, ...carry[i]]), c = k.com, L = Math.hypot(c[0] - p[0], c[1] - p[1]) || 1, a = e.body.angle, ux = (c[0] - p[0]) / L, uy = (c[1] - p[1]) / L, wx = ux * Math.cos(a) - uy * Math.sin(a), wy = ux * Math.sin(a) + uy * Math.cos(a)
      if (e.crit) Body.setPosition(k.body, { x: k.body.position.x + wx * 5, y: k.body.position.y + wy * 3.5 - 1 })
      const near = 1 / (1 + L / 60), lt = clamp(1.5 - Math.sqrt(k.area) / 90, .35, 1.4), split = e.mat.id === 'jole' || e.mat.id === 'sunger' ? 1.6 : 1, f = split * (e.mat.id === 'cam' ? 2.7 : e.mat.id === 'seramik' ? 2.5 : 1.35) * (2.2 + pow * 2.6) * (.5 + near) * lt * (e.mat.id === 'jole' || e.mat.id === 'sunger' || e.mat.id === 'kumas' ? .75 : 1), v = Body.getVelocity(e.body)
      Body.setVelocity(k.body, { x: v.x * .6 + wx * f * 1.6 + this.rng.r(-1, 1) * lt + dir[0] * pow * .7, y: v.y * .4 + wy * f * .8 - this.rng.r(.6, 3.4) * lt * (.6 + pow * .4) }); Body.setAngularVelocity(k.body, this.rng.r(-.16, .16) * lt * (1 + pow * .3)); if (e.mat.thick && k.area < 3000 && !main.def.yatma) k.tiltV = this.rng.r(-13, 13) * lt
      made.push(k)
    }
    if (spin && made.length) { const m = made.filter(k => k.area > 1400).sort((a, b) => a.area - b.area)[0] ?? made[0]; m.spin = .001; m.tiltV = 0; Body.setVelocity(m.body, { x: this.rng.s1() * 2.6, y: -5 }) }
    for (const k of [...e.kids]) this.free(e, k)
    for (const r of e.ropes) if (!r.free && !r.hid) { const w = [r.p[0], r.p[1]]; let b: Ent | null = null, bd = 1e9; for (const k of made) { const d = Math.hypot(k.body.position.x - w[0], k.body.position.y - w[1]); if (d < bd) { bd = d; b = k } } if (b) { b.ropes.push(r); } }
    this.kill(e, false); this.sort(); this.trim(); if (!was) this.o.on({ t: 'break', id: e.def.id, uid: e.uid }); return made
  }
  /** Bir varlıktan aynı koordinat sistemini koruyan yeni parça türet. */
  private derive(e: Ent, parts: Part[]): Ent {
    const k = this.mk(e.def, parts, e); k.piece = true; k.mat = parts[0].mat; k.sc = e.sc; k.mx = e.mx; k.don = e.don; k.ord = e.ord + .01 * (this.uid % 50); k.area = parts.reduce((s, p) => s + area(p.poly), 0); k.hp = k.hpMax = k.area > 2500 ? 1 : .6
    let avg: V = [0, 0]; const b = e.body, co = Math.cos(b.angle), si = Math.sin(b.angle)
    if (e.lat) { const c = centroid(parts[0].poly); e.lat.at(c[0], c[1], out4); avg = [out4[0], out4[1]]; this.newLat(k, e.lat, avg) }
    this.refit(k, true)
    const X = (k.com[0] - e.com[0] + avg[0]) * e.mx * e.sc, Y = (k.com[1] - e.com[1] + avg[1]) * e.sc
    Body.setPosition(k.body, { x: b.position.x + X * co - Y * si, y: b.position.y + X * si + Y * co }); Body.setAngle(k.body, b.angle); Body.setVelocity(k.body, Body.getVelocity(b))
    k.depth = e.depth; k.depthT = clamp(e.depth + this.rng.r(-1, 1.5), -1.1, 1.8); if (k.area > 5000) k.depthT *= .4; k.grace = .12; this.ents.push(k); return k
  }
  private detach(e: Ent, q: Part, pop: number, dying = false): Ent {
    q.hidden = false; const i = e.parts.indexOf(q), k = this.derive(e, [{ ...q, mesh: null }]); if (!dying) { e.parts.splice(i, 1) }
    k.ord = e.ord + (q.z < 0 ? -.2 : .2); const lt = clamp(1.3 - Math.sqrt(k.area) / 150, .55, 1.2), away = Math.sign(k.body.position.x - e.body.position.x) || this.rng.s1(), v = Body.getVelocity(e.body)
    Body.setVelocity(k.body, { x: v.x + (away * this.rng.r(1, 4.4) + this.rng.r(-1.4, 1.4)) * lt * (.6 + pop * .4), y: v.y - this.rng.r(4.5, 8) * pop * lt }); Body.setAngularVelocity(k.body, this.rng.r(-.22, .22) * lt)
    if (e.def.id === 'klavye') k.tiltV = this.rng.r(-12, 12); if (q.def.para) k.spin = .001; if (q.def.gez) { k.don = 1.6; k.yuru = 5 } if (q.def.hafif) { k.tiltV = this.rng.r(-5, 5); Body.setVelocity(k.body, { x: v.x + this.rng.r(-7, 7), y: v.y - this.rng.r(5, 11) * pop }) } return k
  }
  private free(e: Ent, k: Kid) { Composite.remove(this.engine.world, k.c); e.kids.splice(e.kids.indexOf(k), 1); k.e.parent = null; k.e.body.collisionFilter = { category: 4, mask: 0xffff, group: 0 }; const s = Math.sign(k.e.body.position.x - e.body.position.x) || 1; Body.setVelocity(k.e.body, { x: s * this.rng.r(3.4, 6.4), y: -this.rng.r(3, 6.5) }); Body.setAngularVelocity(k.e.body, s * .3); k.e.depthT = this.rng.r(.3, 1.2); Sleeping.set(k.e.body, false); this.sort() }
  acts(e: Ent, list: Act[], p: V, dir: V, pow: number, last = false) {
    const R = this.rng; let re = false
    /** 'goz@30': yalnız darbeye 30 birimden yakın olanlar */
    const sec = (t: string) => { const [ad, r] = t.split('@'), A = e.parts.filter(q => (q.def.tag ?? q.def.id) === ad); return r ? A.filter(q => Math.hypot(q.pc[0] - p[0], q.pc[1] - p[1]) < +r * (.7 + pow * .3)) : A }
    const at = (v?: V) => this.wp(e, (v ?? p)[0], (v ?? p)[1]), W = at()
    for (const a of list) switch (a.do) {
      case 'detach': {
        let c = e.parts.filter(q => (q.def.tag ?? q.def.id) === a.tag); const kd = e.kids.filter(k => k.e.parts[0].def.tag === a.tag), D = (v: V) => Math.hypot(v[0] - p[0], v[1] - p[1])
        if (a.near) c = c.filter(q => D(centroid(q.poly)) < a.near! * (.8 + pow * .25)); c.sort((x, y) => a.near ? D(centroid(x.poly)) - D(centroid(y.poly)) : R.r(-1, 1)); kd.sort((x, y) => D(x.at) - D(y.at))
        const n = a.n ? R.i(a.n[0], a.n[1]) : 99; for (const k of kd.slice(0, n)) this.free(e, k)
        c.slice(0, n).forEach(q => { if (!q.hidden && e.parts.filter(z => !z.hidden).length <= 1) return; const dead = e.def.son === 'shatter' && last, k = this.detach(e, q, a.pop ?? 1); if (a.last) { Body.setVelocity(k.body, { x: R.r(-1.5, 1.5), y: -18 }) } void dead; re = true }); break
      }
      case 'show': for (const q of sec(a.tag)) { q.hidden = false; re = true } break
      case 'hide': { let k = 0; for (const q of sec(a.tag)) if (!q.hidden) { q.hidden = true; if (q.def.tag === 'bal') { if (k++ < 7) this.o.snd.fx('pat', 1, this.pan(W[0]), R.r(.85, 1.3)); const w = at(q.pc); this.fx.impact(w[0], w[1], .1, '#d8f0ff'); this.o.vibrate(8) } else re = true } if (k && !e.piece && !e.broken && !e.parts.some(q => q.def.tag === 'bal' && !q.hidden)) { e.hp = 0; e.pend.push(() => this.finish(e, p, dir, .3)) } break }
      case 'shatter': for (const q of e.parts.filter(z => (z.def.tag ?? z.def.id) === a.tag && !z.hidden)) { const k = this.detach(e, q, .6), c = centroid(q.poly); this.o.snd.crack(q.mat.id, .5, this.pan(W[0]), 20); this.shatter(k, [c[0] + R.r(-3, 3), c[1] + R.r(-3, 3)], dir, pow * .6); re = true } break
      case 'burst': { const w = at(a.at); this.fx.burst(a.p, a.n * (a.p === 'toz' ? 1 : .8 + pow * .25), w[0], w[1], { speed: (a.speed ?? 1) * (.75 + pow * .22), up: a.up, col: a.col ?? (e.mat.dustCol ? [e.mat.dustCol] : undefined), size: a.size, spread: a.spread, r: last ? Math.sqrt(e.area) * .3 : 9 }); break }
      case 'stain': this.fx.stain(W[0] + R.r(-10, 10), e.depth + R.r(0, .5), a.size, a.col); break
      case 'accordion': if (e.lat) { const l = e.lat, b = l.b, bot = b.y + b.h; for (let i = 0; i < l.n; i++) { const row = (i / l.nx) | 0, h = (bot - l.Y(i)) / b.h, zig = (row % 2 ? 1 : -1) * a.amt * 17 * (h > .02 && h < .99 ? 1 : .2), cr = R.r(-.05, .05) * b.h * a.amt * 2; l.q[i * 2] += zig + (l.X(i) - e.com[0]) * a.amt * .16 + cr; l.q[i * 2 + 1] += a.amt * b.h * h + cr * h; l.z[i] += (row % 2 ? 1 : -1) * a.amt * 5 } l.limit(); l.wake(); re = true; e.jit = 1 } break
      case 'dent': if (e.lat) { const n = 1 + pow * .22, a0 = -e.body.angle, dx = dir[0] * Math.cos(a0) - dir[1] * Math.sin(a0), dy = dir[0] * Math.sin(a0) + dir[1] * Math.cos(a0); e.lat.dent(p[0], p[1], a.dep * n, a.sig); if (a.push) { const g = e.soft!.give * a.push * n; e.lat.push(p[0], p[1], dx * g, dy * g, a.sig * 1.5, e.soft!.plastic, .2) } re = true } break
      case 'white': this.decal(e, p, (g, r) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(255,255,255,.72)'); gr.addColorStop(.5, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, r, r * .55, R.r(0, 3), 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { const t = R.r(0, 6.28); g.beginPath(); g.moveTo(Math.cos(t) * r * .2, Math.sin(t) * r * .15); g.lineTo(Math.cos(t) * r * .8, Math.sin(t) * r * .5); g.stroke() } }, a.r); break
      case 'spin': break
      case 'ropeoff': for (const r of e.ropes) r.free = true; break
      case 'sound': this.o.snd.fx(a.id, a.vol ?? 1, this.pan(W[0])); break
      case 'swap': { const f = sec(a.from).filter(q => !q.hidden), t = sec(a.to); if (f.length) { for (const q of f) q.hidden = true; for (const q of t) q.hidden = false; re = true } break }
      case 'rope': { const r = e.ropes[a.i]; if (r?.hid) { r.hid = false; this.layRope(e, r); if (r.def.serbest) { r.free = true; for (let i = 0; i <= r.n; i++) { const yn = r.def.dir[0] < 0 ? -1 : 1; r.o[i * 2] -= yn * (i / r.n - .25) * 6 + R.r(-1.6, 1.6); r.o[i * 2 + 1] += R.r(2, 6) } } } break }
      case 'akit': e.akit.push({ a, t: 0, k: 0 }); break
      case 'chip': for (let i = 0; i < a.n; i++) re = this.chip(e, i ? this.kenar(e) : p, a.r ?? 20) || re; break
      case 'burus': if (e.lat) { const l = e.lat; for (let i = 0; i < l.n; i++) { const X = l.X(i) + l.q[i * 2] - e.com[0], Y = l.Y(i) + l.q[i * 2 + 1] - e.com[1], L = Math.hypot(X, Y) || 1, r = Math.sqrt(e.area) * .36, k = L > r ? a.amt * (1 - r / L) : 0; l.q[i * 2] += -X * k + R.r(-1, 1) * l.sx * .42 * a.amt; l.q[i * 2 + 1] += -Y * k + R.r(-1, 1) * l.sy * .42 * a.amt; l.z[i] += R.r(-1, 1) * 11 * a.amt } l.limit(); l.wake(); re = true } break
      case 'isik': this.isik = a.v; break
      case 'esya': { const id = R.pick(a.list); this.after(.02, () => this.hediye?.(id, W[0], W[1] - 20)); break }
      case 'yapis': for (const o of this.items()) if (o !== e && !o.leaving) { const b = o.body.bounds; for (let i = 0; i < 7; i++) if (Math.abs(b.min.x + b.max.x - 2 * W[0]) < 520) { const w: V = [R.r(b.min.x, b.max.x), R.r(b.min.y, b.max.y)], q = this.ip(o, w[0], w[1]); if (this.partAt(o, q)) this.decal(o, q, g => { g.fillStyle = a.col; g.beginPath(); g.arc(0, 0, R.r(1.8, 3.4), 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.arc(.7, .9, 1.6, 0, 7); g.fill() }, 5) } } break
      case 'asiliSu': { const b = this.bp(e), m = e.parts[0].poly; for (let i = 0, g = 0; i < a.n * this.fx.amount && g < 900; g++) { const q: V = [R.r(b.x, b.x + b.w), R.r(b.y, b.y + b.h)]; if (!inside(m, q[0], q[1])) continue; i++; const w = at(q); this.fx.su(w[0], w[1], .13, R.pick(a.col)) } break }
      case 'havakac': e.jet = a.t; this.o.snd.fx('hava', 1, this.pan(W[0])); break
      case 'don': e.don *= a.k; break
      case 'delay': this.after(a.t, () => { if (!e.leaving) this.acts(e, a.acts, p, dir, pow, last) }); break
    }
    if (re && !e.leaving && this.ents.includes(e)) { const vis = e.parts.filter(q => !q.hidden); if (!vis.length) return; e.parts = [...e.parts.filter(q => !q.hidden), ...e.parts.filter(q => q.hidden)]; e.area = vis.reduce((s, q) => s + area(q.poly), 0); if (e.lat && vis[0].mat !== e.mat) e.mat = vis[0].mat; if (e.lat && vis[0].def.id !== (e as unknown as { m0?: string }).m0 && !e.piece) { if ((e as unknown as { m0?: string }).m0 !== undefined || vis[0].def.id !== e.def.parts[0].id) this.newLat(e, null); (e as unknown as { m0?: string }).m0 = vis[0].def.id } if (vis[0].def.id !== (e as unknown as { m1?: string }).m1) { if ((e as unknown as { m1?: string }).m1 !== undefined || vis[0].def.id !== e.def.parts[0].id) { e.cells = null; e.cracks = []; e.crackF = e.crackT = 0 } (e as unknown as { m1?: string }).m1 = vis[0].def.id } e.pend.push(() => { if (!e.leaving && this.ents.includes(e)) this.refit(e) }) }
  }
  /** Eşyanın kendi dokusuna kalıcı iz işle; kırılınca parçalarda kalır. */
  decal(e: Ent, p: V, draw: (g: CanvasRenderingContext2D, r: number) => void, r: number) {
    if (!e.own) { const cv = document.createElement('canvas'); cv.width = e.tex.w; cv.height = e.tex.h; cv.getContext('2d')!.drawImage(e.tex.src, 0, 0); const t = this.gl.tex(cv); this.gl.free(e.tex); e.tex = t; e.own = true }
    const g = e.tex.src.getContext('2d')!; for (const q of e.parts) { const R = e.reg[q.di], b = bounds([q.poly]); if (p[0] < b.x - r || p[0] > b.x + b.w + r || p[1] < b.y - r || p[1] > b.y + b.h + r) continue; g.save(); g.beginPath(); g.rect(R.ax, R.ay, (b.w + 6) * e.ss, (b.h + 6) * e.ss); g.clip(); g.translate(R.ax + (p[0] - R.bx) * e.ss, R.ay + (p[1] - R.by) * e.ss); g.scale(e.ss, e.ss); g.globalCompositeOperation = 'source-atop'; draw(g, r); g.restore() } e.tex.dirty = true
  }
  /** Eşyaya bant yapıştırıp üstüne yaz; dokuya işlenir, eşyayla birlikte kırılır. */
  yaz(e: Ent, s: string) {
    const q = e.parts.find(x => !x.hidden); if (!q || !s) return; const b = bounds([q.poly]), g0 = document.createElement('canvas').getContext('2d')!, F = (n: number) => `800 ${n}px "Onest Variable",sans-serif`
    const W = Math.min(b.w * .86, 230), H1 = b.h * .5; let sat = [s], f = 30; const en = () => { g0.font = F(f); return Math.max(...sat.map(x => g0.measureText(x).width)) }
    if (s.length > 11 && s.includes(' ') && b.h > 60) { const i = s.split('').reduce((a, c, j) => c === ' ' && Math.abs(j - s.length / 2) < Math.abs(a - s.length / 2) ? j : a, -99); if (i > 0) sat = [s.slice(0, i), s.slice(i + 1)] }
    while (f > 7 && (en() > W - 16 || sat.length * f * 1.16 + 9 > H1)) f -= 1
    const w = en() + 18 + f * .5, h = sat.length * f * 1.16 + 8, a = this.rng.r(-.07, .05), n = Math.round(h / 4)
    this.decal(e, [b.x + b.w / 2, b.y + b.h / 2], g => {
      g.rotate(a); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(-w / 2 + 1, -h / 2 + 2, w, h)
      g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(-w / 2 + (i % 2) * 2.2, -h / 2 + (h * i) / n); for (let i = n; i >= 0; i--) g.lineTo(w / 2 - (i % 2) * 2.2, -h / 2 + (h * i) / n); g.closePath(); g.fillStyle = '#f3e3b1'; g.fill()
      g.strokeStyle = 'rgba(150,120,50,.16)'; g.lineWidth = .8; for (let x = -w / 2 + 6; x < w / 2 - 3; x += 5) { g.beginPath(); g.moveTo(x, -h / 2 + 1); g.lineTo(x + 1.5, h / 2 - 1); g.stroke() }
      g.font = F(f); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1b1a22'; sat.forEach((x, i) => g.fillText(x, 0, (i - (sat.length - 1) / 2) * f * 1.16 + f * .04))
    }, Math.max(w, h) / 2)
  }
  private kill(e: Ent, ev = true) { if (e.tie) { Composite.remove(this.engine.world, e.tie); e.tie = null } Composite.remove(this.engine.world, e.body); for (const k of e.kids) Composite.remove(this.engine.world, k.c); if (this.grab?.e === e) this.drop(); this.gl.free(e.tex); e.leaving = 1; this.ents = this.ents.filter(x => x !== e); this.pr.base.delete(e); this.cut.open.delete(e); if (this.selected === e) this.selected = null; if (ev) this.o.on({ t: 'remove', id: e.def.id, uid: e.uid }) }
  /** Aşağı doğru süpür. */
  sweep(e: Ent, delay = 0) { if (e.leaving) return; e.leaving = .0001 - delay; if (e.leaving === 0) e.leaving = .0001; if (e.tie) { Composite.remove(this.engine.world, e.tie); e.tie = null } Composite.remove(this.engine.world, e.body); for (const k of [...e.kids]) { Composite.remove(this.engine.world, k.c); k.e.parent = null; this.sweep(k.e, delay) } e.kids = []; if (this.grab?.e === e) this.drop(); if (this.selected === e) { this.selected = null } }
  private trim() { const p = this.pieces(), n = p.length - this.maxPieces; if (n > 0) p.sort((a, b) => a.uid - b.uid).slice(0, n).forEach((e, i) => this.sweep(e, i * .012)) }
  clear() { const w = this.R - this.L; for (const e of [...this.ents]) if (e.def.id !== 'top') this.sweep(e, ((e.body.position.x - this.L) / w) * .28); this.fx.sweepAll(this.rng); this.o.snd.fx('supur', 1, 0); this.o.on({ t: 'remove' }) }
  sweepPieces() { for (const e of this.pieces()) if (e.def.id !== 'top') this.sweep(e, ((e.body.position.x - this.L) / (this.R - this.L)) * .28); this.fx.sweepAll(this.rng); this.o.snd.fx('supur', 1, 0) }

  /* ---------- vuruş ---------- */
  freezeFor(e: Ent, fr: number) { if (this.o.reduced) fr = 0; const b = e.body; e.freeze = Math.max(e.freeze, fr / 60); e.hold = { x: b.position.x, y: b.position.y, a: b.angle } }
  kick(a: number) { if (this.o.reduced) return; this.shake = Math.min(15, Math.max(this.shake * (1 - this.shT / .25), a * this.o.intensity)); this.shT = 0 }
  strike(e: Ent, part: Part, p: V, wx: number, wy: number, dir: V, pow: number, tool: VurucuId) {
    const m = part.mat === e.mat ? e.mat : e.mat, eff = m.tool[tool], pan = this.pan(wx), size = Math.sqrt(e.area), R = this.rng; if (!e.piece) this.selected = e
    const heavy = pow > 1.6 || tool === 'tokmak'; this.freezeFor(e, heavy ? 4 : 2); e.jit = Math.min(1, .5 + pow * .4); if (!this.o.reduced) e.fl = Math.min(.6, .3 + pow * .16); this.o.vibrate(heavy ? 22 : 12)
    const c = m.renk ?? '#ffffff'; if (e.def.vurSes && !e.broken) this.o.snd.fx(e.def.vurSes, 1, pan, R.r(.9, 1.12) + (wx - e.body.position.x) / 900); this.fx.impact(wx, wy, clamp(pow, .4, 2.6), c)
    if (tool === 'lastik' && !m.soft) this.o.snd.hit(m.id, .5 + pow * .2, pan, size * 1.2), this.o.snd.fx('boing', .7, pan); else this.o.snd.hit(m.id, clamp(.45 + pow * .3, .3, 1.3), pan, size)
    this.softHit(e, p, dir, pow * (tool === 'lastik' ? 1.25 : tool === 'tokmak' ? 1.2 : 1), tool === 'tokmak' ? 1.7 : 1)
    const mass = e.body.mass, hop = clamp(3.4 * pow / Math.max(.75, Math.sqrt(mass)), .5, 9) * (tool === 'lastik' ? 1.7 : 1) * (m.id === 'jole' ? 1.4 : 1), off = clamp((wx - e.body.position.x) / (size || 1), -1, 1)
    e.pend.push(() => { if (e.leaving || !this.ents.includes(e)) return; Sleeping.set(e.body, false); const v = Body.getVelocity(e.body); Body.setVelocity(e.body, { x: v.x - off * hop * .75 + dir[0] * hop * .5, y: Math.min(v.y, 0) - hop }); Body.setAngularVelocity(e.body, Body.getAngularVelocity(e.body) + off * hop * .0095) })
    if (e.piece) { this.pieceHit(e, p, dir, pow * eff, tool); return }
    if (e.def.id === 'top') return
    if (e.broken) { // ezik gövde de tepki versin
      this.acts(e, (e.def.hit ?? []).map(a => a.do === 'dent' ? { ...a, dep: a.dep * .5, push: (a.push ?? 0) * .35 } : a), p, dir, pow)
      if ((e.mat.id === 'karton' || e.mat.id === 'kagit') && eff > .3 && e.area > 1500) { e.pend.push(() => { this.o.snd.crack(e.mat.id, .8, pan, size); this.o.snd.fx('yirt', 1, pan); this.fx.burst('lif', 14, wx, wy, { col: ['#d9b483', '#f0dcb8'] }); this.shatter(e, p, dir, pow * .7) }) }
      if (e.mat.id === 'yiyecek') this.fx.burst('damla', 8, wx, wy, { col: ['#ff4a2c', '#ff7a4c'] }); return
    }
    if (eff < .2) { if (m.id === 'cam' || m.id === 'seramik') this.o.snd.hit(m.id, .35, pan, size * .8); if (!e.soft) return }
    this.damage(e, pow * eff * R.r(.9, 1.12), p, dir, pow)
  }
  private softHit(e: Ent, p: V, dir: V, pow: number, wide: number) {
    if (!e.lat || !e.soft) return; const a = -e.body.angle, dx = dir[0] * Math.cos(a) - dir[1] * Math.sin(a), dy = dir[0] * Math.sin(a) + dir[1] * Math.cos(a), g = e.soft.give * clamp(pow, .2, 2.2), sg = clamp(Math.sqrt(e.area) * .24 * wide, 12, 60)
    e.lat.push(p[0], p[1], dx * g, dy * g, sg, KALICI.has(e.mat.id) ? .25 : e.soft.plastic)
    if (['jole', 'yiyecek', 'lastik'].includes(e.mat.id)) for (let i = 0; i < e.lat.n; i++) e.lat.v[i * 2 + 1] += dy * g * 5 * (1 - (e.lat.Y(i) - e.lat.b.y) / e.lat.b.h)
  }
  private pieceHit(e: Ent, p: V, dir: V, dmg: number, tool: string) {
    const R = this.rng, f = e.parts[0].def.frac ?? e.mat.frac, min = e.mat.parcaMin ?? 1e9
    if (e.parent) { this.damage(e.parent, dmg * .6, this.ip(e.parent, e.body.position.x, e.body.position.y), dir, dmg); return }
    if (e.area > min && dmg > .3) { e.pend.push(() => { this.o.snd.crack(e.mat.id, .7, this.pan(e.body.position.x), Math.sqrt(e.area)); const w = this.wp(e, p[0], p[1]); if (e.mat.dust) this.fx.burst(e.mat.dust, e.mat.dust === 'toz' ? 6 : 8, w[0], w[1], { col: [e.mat.dustCol ?? e.mat.cut] }); e.cells = null; e.cracks = []; const m = e.parts[0], r = fracture(m.poly, p, { ...f, k: f.style === 'star' ? [3, 4] : [1, 1], sub: f.style === 'star' ? Math.min(4, Math.floor(e.area / 900)) : 0, min: Math.min(f.min ?? 50, e.area / 6) }, R); e.cells = r.cells; this.shatter(e, p, dir, .7) }) }
    else if (tool !== 'pres') e.pend.push(() => { if (!e.leaving) { Body.setVelocity(e.body, { x: R.r(-5, 5), y: -R.r(4, 8.5) }); Body.setAngularVelocity(e.body, R.r(-.4, .4)); if (e.mat.thick) e.tiltV = R.r(-12, 12) } })
  }
  private toolHit(pow: number) {
    const t = this.tool as VurucuId, { x, y } = this.ptr, big = t === 'tokmak', R = this.rng; this.swing.t = 0; this.swing.pow = pow
    const h = this.pick(x, y, big ? 60 : 22), dir: V = [R.r(-.3, .1), 1], base = big ? 1.15 : 1
    this.kick((big ? 7 : 2.4) * pow)
    if (h) this.strike(h.e, h.part, h.p, x, y, dir, pow * base, t)
    else { this.o.snd.hit(y > -14 ? 'zemin' : 'duvar', clamp(.4 + pow * .25, .3, 1) * (big ? 1.2 : 1), this.pan(x), big ? 160 : 70); this.fx.impact(x, y, pow * .6, '#aab2bd'); if (y > -20) this.fx.burst('toz', 6, x, 0, { col: ['#9aa0a8'], dy: -.2 }) }
    if (big) { // geniş alan: yakındakiler de zıplar ve hasar alır
      this.fx.rings.push({ x, y: Math.max(y, 0), t: 0, r: 150, mul: 0xffffffff })
      for (const e of [...this.ents]) { if (e === h?.e || e.leaving || e.parent) continue; const b = e.body, dx = b.position.x - x, d = Math.hypot(dx, (b.position.y - y) * .7); if (d > 270) continue; const k = 1 - d / 270; Sleeping.set(b, false); const v = Body.getVelocity(b); Body.setVelocity(b, { x: v.x + Math.sign(dx) * k * 2.4, y: v.y - k * (e.piece ? R.r(5, 9) : 5.6 / Math.sqrt(Math.max(.6, b.mass))) * pow }); if (e.piece) Body.setAngularVelocity(b, R.r(-.2, .2)); else if (d < 105 && !e.broken) this.damage(e, .55 * pow * e.mat.tool.tokmak * k, this.ip(e, clamp(x, b.bounds.min.x, b.bounds.max.x), clamp(y, b.bounds.min.y, b.bounds.max.y)), [Math.sign(dx), .4], pow * .6); if (e.lat) this.softHit(e, e.com, [0, 1], k * .6, 2) }
    }
  }
  private collide(pairs: Matter.Pair[]) {
    for (const pr of pairs) {
      const A = pr.bodyA.parent ?? pr.bodyA, B = pr.bodyB.parent ?? pr.bodyB, a = (A as unknown as { ent?: Ent }).ent, b = (B as unknown as { ent?: Ent }).ent, n = pr.collision.normal, va = Body.getVelocity(A), vb = Body.getVelocity(B), s = pr.collision.supports[0] ?? A.position
      const pv = (v: { x: number; y: number }, o: Matter.Body) => { const w = Body.getAngularVelocity(o); return { x: v.x - w * (s.y - o.position.y), y: v.y + w * (s.x - o.position.x) } }, pa = pv(va, A), pb = pv(vb, B), vn = Math.abs((pa.x - pb.x) * n.x + (pa.y - pb.y) * n.y); if (vn < 1.1) continue
      const ma = A.isStatic ? 1e9 : A.mass, mb = B.isStatic ? 1e9 : B.mass, mu = (ma * mb) / (ma + mb), E = .5 * mu * vn * vn
      for (const [e, o] of [[a, b], [b, a]] as const) {
        if (!e || e.leaving) continue; const big = !e.piece
        if (this.time - e.snd > (big ? .05 : .035)) { e.snd = this.time; const v = clamp(vn / 15, 0, 1), sz = Math.sqrt(e.area); if (big) { if (e.def.id === 'top' || (e.def.sek ?? 0) > .5) { this.o.snd.fx(e.def.elSes ?? 'top', v * 1.2, this.pan(s.x)); if (e.def.id === 'top' && !e.fallen && (A.label === 'zemin' || B.label === 'zemin')) { e.fallen = 1; this.after(.001, () => { Body.setVelocity(e.body, { x: -8.5, y: -9 }) }); this.kick(8); this.fx.impact(s.x, 0, 1.6, '#ff7a1a'); this.fx.rings.push({ x: s.x, y: 0, t: 0, r: 120, mul: 0xffffffff }); this.o.on({ t: 'top' }) } } else this.o.snd.hit(e.mat.id, v * .8, this.pan(s.x), sz) } else this.o.snd.shard(e.mat.id, v, this.pan(s.x), sz) }
        if (e.lat && e.soft && vn > 2.5) { const w = s.x, l = this.ip(e, w, s.y + e.depth * DEPTH), c = e.body.position, dx = c.x - w, dy = c.y - s.y, L = Math.hypot(dx, dy) || 1, k = vn / 12; const plastic = KALICI.has(e.mat.id); if (!plastic || (vn > 9 && e.grace <= 0)) { this.softHit(e, l, [dx / L, dy / L], k * (plastic ? .5 : .8), 1.6); if (plastic) e.lat.dent(l[0], l[1], 5 * k, 18) } }
        if (e.grace > 0 || e.def.id === 'top' || e.def.kirilmaz) continue
        if (o?.def.id === 'gulle') { if (big && !e.broken && vn > 9 && o.fallen < 2) { o.fallen++; const q = this.ip(e, s.x, s.y); this.freezeFor(e, 2); e.fl = .3; this.softHit(e, q, [n.x * Math.sign((e.body.position.x - o.body.position.x) * n.x || 1), .1], .6, 1); this.damage(e, .38 * (e.mat.tool.cekic || 0), q, [Math.sign(e.body.position.x - o.body.position.x), .2], .7) } else if (e.piece && !e.parent && o.fallen < 3) { o.fallen++; this.pieceHit(e, this.ip(e, s.x, s.y), [n.x, n.y], .8, 'pres') } continue }
        const p = () => this.ip(e, s.x, s.y + e.depth * DEPTH)
        if (big && !e.broken) { const dmg = E * .105 * (e.def.dusme ?? e.mat.coll) * (o && o.mat.soft && o.mat.id !== 'metal' ? .35 : 1); if (vn > 6.5 && dmg > .22) { const q = p(); if (dmg > .7) this.fx.impact(s.x, s.y, clamp(dmg * .5, .3, 1.6), '#ffffff'); if (dmg > .5) { this.freezeFor(e, dmg > 2 ? 4 : 2); this.kick(clamp(E * .05, 1, 8)) } this.damage(e, Math.min(dmg, e.hpMax * 1.2), q, [n.x, n.y], clamp(dmg * .5, .4, 2.2)); if (dmg > 1) this.o.snd.hit(e.mat.id, 1, this.pan(s.x), Math.sqrt(e.area)) } }
        else if (e.piece && !e.parent && e.mat.coll > .4 && e.area > 900 && vn > 13 && !e.parts[0].def.yatma) { const q = p(); this.pieceHit(e, q, [n.x, n.y], 1, 'carpma') }
      }
      if (!a !== !b && vn > 9) { const e = (a ?? b)!; if (e.body.mass > 1.2) { this.kick(clamp(e.body.mass * vn * .09, 0, 6)); this.fx.burst('toz', 5, s.x, 0, { col: ['#9aa0a8'], r: 26 }) } }
    }
  }

  /* ---------- dokunma ---------- */
  setTool(t: ToolId) { if (t === this.tool) return; this.up(); this.tool = t; this.gerili = null; this.swing.t = 9; this.pr.y = this.top - 300 }
  down(px: number, py: number, touch = false) {
    const [x, y] = this.toW(px, py), P = this.ptr; P.x = x; P.y = y; P.down = true; P.on = true; P.touch = touch; P.t = 0; P.hist = [{ x, y, t: this.time }]
    if (this.tool === 'el') { const h = this.pick(x, y, touch ? 34 : 16, true); if (h) { const e = h.e; if (!e.piece && !e.broken && e.def.dokun) { this.selected = e; this.acts(e, e.def.dokun, h.p, [0, 1], .5); if (e.def.elSes) this.o.snd.fx(e.def.elSes, .8, this.pan(x)) } if (!e.piece && !e.broken && e.def.gez) { this.gezen = e; return } this.take(e, h.p, x, y) } }
    else if (this.elAlet(x, y, touch)) { /* yeni araçlar */ }
    else if (this.tool === 'pres') { this.pr.touch = false; this.pr.vy = 0; this.pr.tick = 0; this.pr.base.clear(); this.o.snd.fx('presin', .7, this.pan(x)) }
    else if (this.tool === 'kesici') { this.cut.open.clear(); this.cut.done.clear(); this.cut.tr = [{ x, y, t: 0 }]; this.slice(x, y, x, y) }
    else { this.swing.held = 0; this.swing.charge = 0; this.toolHit(1) }
  }
  move(px: number, py: number, touch = false) {
    const [x, y] = this.toW(px, py), P = this.ptr, ox = P.x, oy = P.y; P.x = x; P.y = y; P.on = true; P.touch = touch; P.t = 0; P.hist.push({ x, y, t: this.time }); if (P.hist.length > 12) P.hist.shift()
    if (P.down && this.gezen && !this.gezen.leaving && !this.gezen.broken) { const n = Math.max(1, Math.ceil(Math.hypot(x - ox, y - oy) / 8)); for (let i = 1; i <= n; i++) { const wx = ox + ((x - ox) * i) / n, wy = oy + ((y - oy) * i) / n, p = this.ip(this.gezen, wx, wy); if (this.partAt(this.gezen, p)) this.acts(this.gezen, this.gezen.def.dokun ?? [], p, [Math.sign(x - ox), .3], .4) } }
    if (P.down && this.tool === 'kesici') { this.cut.tr.push({ x, y, t: 0 }); this.slice(ox, oy, x, y) }
  }
  up() {
    const P = this.ptr; if (!P.down) return; P.down = false; this.gezen = null
    if (this.birak()) return
    if (this.grab) { const e = this.grab.e, h = P.hist, now = this.time, a = h.find(q => now - q.t < .09) ?? h[h.length - 1], b = h[h.length - 1], dt = Math.max(.016, now - a.t); let vx = ((b.x - a.x) / dt) / 60, vy = ((b.y - a.y) / dt) / 60; const L = Math.hypot(vx, vy), mx = 46 / Math.max(1, Math.sqrt(e.body.mass * .7)); if (L > mx) { vx *= mx / L; vy *= mx / L } this.drop(); if (L > 1.5) { Body.setVelocity(e.body, { x: vx, y: vy }); for (const k of e.kids) Body.setVelocity(k.e.body, { x: vx, y: vy }); if (L > 12) this.o.snd.fx('savur', clamp(L / 40, .2, 1), this.pan(P.x)) } }
    else if (this.tool === 'kesici') { for (const [e, path] of [...this.cut.open]) this.doCut(e, path); this.cut.open.clear() }
    else if (this.tool === 'pres') { for (const [e] of this.pr.base) { e.press = 0; if (e.lat && KALICI.has(e.mat.id) && this.ents.includes(e)) this.refit(e) } this.pr.base.clear() }
    else if (VURUCU.has(this.tool) && this.swing.charge > .25) this.toolHit(1 + this.swing.charge * 1.35)
    this.swing.charge = 0
  }
  leave() { if (!this.ptr.down) this.ptr.on = false }
  private take(e: Ent, p: V, x: number, y: number) {
    if (e.parent) { p = this.ip(e.parent, x, y); e = e.parent } const b = e.body, c = Math.cos(b.angle), s = Math.sin(b.angle), X = p[0] - e.com[0], Y = p[1] - e.com[1]
    const g = Constraint.create({ pointA: { x, y }, bodyB: b, pointB: { x: X * c - Y * s, y: X * s + Y * c }, length: 0, stiffness: .16, damping: .12 }); Composite.add(this.engine.world, g); this.grab = { e, c: g, l: p }; Sleeping.set(b, false); e.spin = 0; if (!e.piece) this.selected = e; if (!e.piece || e.area > 900) { e.depthT = 0 }
    this.o.snd.fx('tut', .5, this.pan(x)); e.b0 = 0; if (e.lat && e.soft && !KALICI.has(e.mat.id)) this.softHit(e, p, [0, .8], .45, 1); this.o.on({ t: 'select', id: e.def.id })
  }
  private drop() { if (this.grab) { Composite.remove(this.engine.world, this.grab.c); this.grab = null } }
  private slice(x0: number, y0: number, x1: number, y1: number) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7)), C = this.cut
    for (let i = 1; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n
      for (const e of [...this.ents]) {
        if (e.leaving || e.def.id === 'top' || e.parent || e.area < 500 || C.done.has(e)) continue
        const p = this.ip(e, x, y), q = this.partAt(e, p), path = C.open.get(e)
        if (q && !path) { C.open.set(e, [[p[0] - (x1 - x0) * .01, p[1] - (y1 - y0) * .01], p]); if (!e.piece) this.selected = e; this.o.snd.fx(e.mat.cuttable ? 'kes' : 'ciz', .6, this.pan(x)); if (!e.mat.cuttable) this.fx.burst('kivilcim', 4, x, y, {}) }
        else if (q && path) { path.push(p); if (!e.mat.cuttable && path.length % 2 === 0) { this.fx.burst('kivilcim', 3, x, y, { dx: -Math.sign(x1 - x0), up: .4 }); if (path.length % 6 === 2) { this.o.snd.fx('ciz', .6, this.pan(x)); this.damage(e, .1, p, [0, .2], .3) } const l = path[path.length - 2]; this.decal(e, p, g => { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, 0); g.lineTo(l[0] - p[0], l[1] - p[1]); g.stroke() }, 12) } else if (e.lat && e.soft && path.length % 2 === 0) { const d = Math.hypot(x1 - x0, y1 - y0) || 1; e.lat.push(p[0], p[1], ((x1 - x0) / d) * 2.2, ((y1 - y0) / d) * 2.2, 16, 0) } }
        else if (!q && path) { C.open.delete(e); path.push(p); this.doCut(e, path) }
      }
    }
  }
  private doCut(e: Ent, path: V[], hat?: V[]) {
    if ((!e.mat.cuttable && !hat) || path.length < 3 || !this.ents.includes(e)) return; const a = path[0], b = path[path.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), bb = this.bp(e); if (!hat && L < Math.min(bb.w, bb.h) * .45) return
    const i2 = path[Math.min(3, path.length - 1)], j2 = path[Math.max(0, path.length - 4)], ext = (p: V, q: V, k: number): V => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + ((p[0] - q[0]) / d) * k, p[1] + ((p[1] - q[1]) / d) * k] }
    const line = hat ?? [ext(a, i2, 400), ...path.filter((_, i) => i % 2 === 0 || i === path.length - 1), ext(b, j2, 400)], m = e.parts[0], src = sarea(m.poly) < 0 ? m.poly.slice().reverse() : m.poly, r = cutPoly(src, line, path[path.length >> 1]); if (!r || area(r.a) < 160 || area(r.b) < 160) return
    const was = e.piece || e.broken, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + e.body.angle; e.cells = [r.a, r.b]; e.cracks = []; const nx = -Math.sin(ang), ny = Math.cos(ang), mid = path[path.length >> 1], w = this.wp(e, mid[0], mid[1])
    const main = m, rest = e.parts.slice(1).filter(q => !q.hidden), sets: Part[][] = [[{ ...main, poly: r.a, mesh: null }], [{ ...main, poly: r.b, mesh: null }]]
    for (const q of rest) { const c = centroid(q.poly), k = cutPoly(q.poly, line, c); if (k && area(k.a) > 30 && area(k.b) > 30) for (const z of [k.a, k.b]) { const cc = centroid(z); sets[this.side(r.a, r.b, cc)].push({ ...q, poly: z, mesh: null }) } else sets[this.side(r.a, r.b, c)].push({ ...q, mesh: null }) }
    this.o.snd.crack(e.mat.id, .5, this.pan(w[0]), Math.sqrt(e.area) * .8); this.o.snd.fx(hat ? 'yirt' : 'kes', 1, this.pan(w[0])); this.o.vibrate(14)
    const col = e.mat.id === 'jole' ? '#ff6aa6' : e.mat.id === 'yiyecek' ? '#ff5a3c' : (e.mat.dustCol ?? e.mat.cut); if (e.mat.dust) this.fx.burst(e.mat.dust, e.mat.id === 'kumas' ? 26 : 9, w[0], w[1], { col: [col], r: L * .3, speed: .7 }); if (e.mat.id === 'yiyecek') this.fx.stain(w[0], e.depth, 40, '#d9341f')
    for (const s of sets) { const k = this.derive(e, s), d = Math.sign((k.body.position.x - w[0]) * nx + (k.body.position.y - w[1]) * ny) || 1; Body.setVelocity(k.body, { x: nx * d * 2.6 + Body.getVelocity(e.body).x, y: ny * d * 1.8 - 1.6 }); if (k.lat) { const g = (k.soft?.give ?? 10) * .3; for (let i = 0; i < k.lat.n; i++) k.lat.v[i * 2] += nx * d * g * 22 * (1 - (k.lat.Y(i) - k.lat.b.y) / k.lat.b.h); k.lat.wake() } k.depthT = e.depth + (d > 0 ? .25 : -.2); this.cut.done.add(k); for (const kd of [...e.kids]) if (s.length && this.side(r.a, r.b, kd.at) === sets.indexOf(s)) this.free(e, kd) }
    this.kill(e, false); this.sort(); this.trim(); this.o.on({ t: was ? 'cut' : 'break', id: e.def.id, uid: e.uid })
  }
  private side(a: V[], b: V[], c: V) { if (inside(a, c[0], c[1])) return 0; if (inside(b, c[0], c[1])) return 1; const p = nearestOn(a, c[0], c[1]), q = nearestOn(b, c[0], c[1]); return Math.hypot(p[0] - c[0], p[1] - c[1]) <= Math.hypot(q[0] - c[0], q[1] - c[1]) ? 0 : 1 }

  /* ---------- davranışlar ---------- */
  isik = 0; hediye: ((id: string, x: number, y: number) => void) | null = null; private gezen: Ent | null = null
  private asma(e: Ent): V { const b = this.bp(e); return [b.x + b.w / 2, b.y + 3] }
  private layRope(e: Ent, r: Rope) { const d = r.def, w = this.wp(e, d.from[0], d.from[1]); for (let i = 0; i < r.p.length / 2; i++) { r.p[i * 2] = r.o[i * 2] = w[0] + d.dir[0] * d.seg * i * .6; r.p[i * 2 + 1] = r.o[i * 2 + 1] = w[1] + d.dir[1] * d.seg * i * .6 } }
  private kur(e: Ent) {
    const d = e.def.davranis
    if (d === 'asili' || d === 'yoyo') { const q = this.asma(e), ay = this.top - 14, L = Math.max(46, (d === 'yoyo' ? -330 : -290) - ay); e.tie = Constraint.create({ pointA: { x: e.body.position.x, y: ay }, bodyB: e.body, pointB: { x: q[0] - e.com[0], y: q[1] - e.com[1] }, length: 24, stiffness: .5, damping: .08 }); e.kar = null; (e.tie as unknown as { L: number }).L = L; Composite.add(this.engine.world, e.tie); Body.setPosition(e.body, { x: e.body.position.x, y: ay + 24 - (q[1] - e.com[1]) }); Body.setVelocity(e.body, { x: 0, y: 14 }) }
    if (d === 'kar') { e.kar = new Float32Array(46 * 4); for (let i = 0; i < 46; i++) { const a = this.rng.r(0, 6.28), r = Math.sqrt(this.rng.f()) * 40; e.kar[i * 4] = Math.cos(a) * r; e.kar[i * 4 + 1] = Math.sin(a) * r } }
    if (d === 'yuru') e.yuru = 3.4
  }
  private davran(e: Ent, low: boolean, v: { x: number; y: number }) {
    const d = e.def.davranis, b = e.body, R = this.rng, held = this.grab?.e === e, sp = Math.hypot(v.x, v.y)
    for (const p of e.parts) if (p.def.don && !p.hidden) p.rot += p.def.don * e.don * H
    if (e.akit.length) { for (const k of e.akit) { const a = k.a; k.t += H; k.k += (a.n / a.t) * H * this.fx.amount; const w = this.wp(e, a.at[0], a.at[1]), c = Math.cos(b.angle), s = Math.sin(b.angle), X = a.yon[0] * e.mx, Y = a.yon[1], u = (a.hiz ?? 300) * R.r(.7, 1.15); while (k.k >= 1) { k.k--; this.fx.yolla(a.p, w[0], w[1], (X * c - Y * s) * u + R.r(-34, 34), (X * s + Y * c) * u + R.r(-34, 34), R.pick(a.col), a.size ?? 1) } } e.akit = e.akit.filter(k => k.t < k.a.t) }
    if (e.tie && d === 'asili') { const L = (e.tie as unknown as { L: number }).L; if (e.tie.length < L) e.tie.length = Math.min(L, e.tie.length + 1500 * H) }
    if (e.jet > 0) { e.jet -= H; e.b1 += H * R.r(3, 13); e.sc = Math.max(.45, e.sc - H * .3); Body.setVelocity(b, { x: Math.cos(e.b1) * 13, y: b.position.y < this.top + 110 ? 6 : Math.sin(e.b1 * 1.3) * 11 - 1 }); Body.setAngularVelocity(b, .2); if (R.is(.25)) this.fx.yolla('toz', b.position.x, b.position.y, -v.x * 20, -v.y * 20, '#ffffff', .6); if (e.jet <= 0) { this.acts(e, [{ do: 'burus', amt: .8 }], e.com, [0, 1], 1); e.sc = .62; Body.setVelocity(b, { x: 0, y: 1 }) } return }
    if (e.piece) {
      if (e.yuru > 0 && e.parts[0].def.gez) { e.yuru -= H; e.don = Math.max(0, e.don - H * .26); if (low) Body.setVelocity(b, { x: v.x + (Math.sin(this.time * 1.7 + e.uid) * 3.4 - v.x) * .04, y: v.y }); Body.setAngularVelocity(b, Body.getAngularVelocity(b) * .92) }
      if (d === 'erir' && e.age > 3.6) { if (!e.b0) { e.b0 = 1; this.fx.stain(b.position.x, e.depth, Math.min(46, Math.sqrt(e.area) * .8), '#bfeaf6') } e.sc -= H * .16; if (e.sc < .16) this.kill(e) }
    } else if (!e.broken) switch (d) {
      case 'yuru': if (e.yuru > 0) { e.yuru -= H; e.b0 += H; if (low && !held) { Body.setAngularVelocity(b, (Math.sin(this.time * 12) * .07 - b.angle) * .2); if (e.b0 > .24) { e.b0 = 0; if (b.position.x > this.R - 90) e.mx = -1; if (b.position.x < this.L + 90) e.mx = 1; Body.setVelocity(b, { x: e.mx * 2.5, y: -2.3 }); this.o.snd.fx('cark', .7, this.pan(b.position.x), .7) } } } break
      case 'ucak': if (!low && !held && sp > 4 && e.grace <= 0) { if (Math.abs(v.x) > 1.5) e.mx = Math.sign(v.x); const t = Math.atan2(v.y, Math.abs(v.x)) * e.mx; Body.setAngularVelocity(b, clamp((t - b.angle) * .14, -.2, .2)); Body.setVelocity(b, { x: v.x * 1.0008, y: v.y - .165 * clamp(Math.abs(v.x) / 9, 0, 1) }) } break
      case 'roket': if (!low && !held && sp > 8 && !e.b0 && e.grace <= 0) { e.b0 = 1; this.o.snd.fx('hava', .9, this.pan(b.position.x), .6) } if (e.b0 > 0 && e.b1 < 1) { e.b1 += H / .85; const t = Math.atan2(v.x, -v.y); Body.setAngularVelocity(b, clamp((t - b.angle) * .16, -.2, .2)); Body.setVelocity(b, { x: v.x + Math.sin(b.angle) * .42, y: v.y - Math.cos(b.angle) * .42 }); const q = this.wp(e, 0, this.bp(e).y + this.bp(e).h); this.fx.yolla('alev', q[0], q[1], -Math.sin(b.angle) * 340, Math.cos(b.angle) * 340, R.pick(['#ffd23f', '#ff7a1a', '#ff4a1c']), 1) } if (low && sp < 1 && e.b0) e.b0 = e.b1 = 0; break
      case 'topac': if (low && !held) { Body.setAngularVelocity(b, clamp((Math.sin(this.time * 7) * e.b0 - b.angle) * .22, -.14, .14)); if (sp < 1.4) Body.setVelocity(b, { x: Math.sin(this.time * .8 + e.uid) * .8, y: v.y }) } break
      case 'saat': e.b0 += H; if (e.b0 > .5) { e.b0 = 0; this.o.snd.fx('tiktak', .32, this.pan(b.position.x), (e.b1 = 1 - e.b1) ? 1 : .86) } break
      case 'sisir': if (held && Math.hypot(this.ptr.x - e.b0, this.ptr.y - e.b1) < 9) { e.sc = Math.min(1.42, e.sc + H * .5); if (R.is(H * 7)) this.o.snd.fx('hava', .35, this.pan(b.position.x), .8 + e.sc * .7) } else { e.b0 = this.ptr.x; e.b1 = this.ptr.y; if (!held) e.sc = Math.max(1, e.sc - H * .02) } break
      case 'yoyo': if (e.tie) { e.b0 += H * 2.1; const o = e.tie.length; e.tie.length = Math.min(1, .1 + e.age * 3) * (Math.max(46, -330 - (this.top - 14)) + 175 * Math.abs(Math.sin(e.b0))); e.don = clamp((e.tie.length - o) * 1.4, -3, 3) } break
      case 'kaygan': if (held) { e.b0 += H; if (e.b0 > .4) { e.b0 = 0; this.drop(); Body.setVelocity(b, { x: R.s1() * R.r(9, 15), y: -R.r(11, 17) }); Body.setAngularVelocity(b, R.r(-.3, .3)); this.o.snd.fx('kay', 1, this.pan(b.position.x)); this.fx.burst('kopuk', 6, b.position.x, b.position.y) } } break
      case 'ters': { const a = Math.abs(Math.atan2(Math.sin(b.angle), Math.cos(b.angle))); if (a > 2 && !e.b0 && e.grace <= 0) { e.b0 = 1; this.acts(e, [{ do: 'detach', tag: 'icerik', pop: .1 }, { do: 'sound', id: 'kay' }], e.com, [0, 1], .3); this.o.on({ t: 'hit', id: e.def.id }) } break }
      case 'kar': if (e.kar) { const k = e.kar, c = Math.cos(-b.angle), s = Math.sin(-b.angle), ax = clamp(v.x - e.lava, -6, 6), ay = clamp(v.y - e.jit * 0, -30, 30); e.lava = v.x; const gx = -s * 26, gy = c * 26; void ay; for (let i = 0; i < k.length; i += 4) { k[i + 2] += (gx * 2 - k[i + 2] * 1.6 - (ax * c) * 260 + Math.sin(this.time * 2 + i) * 14) * H; k[i + 3] += (gy * 2 - k[i + 3] * 1.6 - Math.abs(ax) * 200 - (sp > 5 ? R.r(0, 900) : 0)) * H; k[i] += k[i + 2] * H; k[i + 1] += k[i + 3] * H; const L = Math.hypot(k[i], k[i + 1]); if (L > 47) { k[i] *= 47 / L; k[i + 1] *= 47 / L; k[i + 2] *= .3; k[i + 3] *= .3 } } } break
    }
    if (e.def.iz && held && this.ptr.y > -34 && Math.abs(v.x) > .6) { const x = b.position.x; if (Math.abs(x - e.b1) > 3.2) { e.b1 = x; this.fx.cizik(x, b.position.y > -10 ? 1.1 : .7, e.def.iz); if (R.is(.3)) this.o.snd.fx('ciz', .16, this.pan(x), .5) } }
  }
  private kenar(e: Ent): V { return this.rng.pick(e.parts[0].poly) }
  /** Kenardan bir lokma kopar; ana parça gerçekten eksilir. */
  private chip(e: Ent, p: V, r: number): boolean {
    const m = e.parts[0], c = centroid(m.poly), n = nearestOn(m.poly, p[0], p[1]), L = Math.hypot(c[0] - n[0], c[1] - n[1]) || 1, q: V = [n[0] + ((c[0] - n[0]) / L) * r * .55, n[1] + ((c[1] - n[1]) / L) * r * .55], th = Math.atan2(c[1] - n[1], c[0] - n[0]) + Math.PI / 2 + this.rng.r(-.6, .6), src = sarea(m.poly) < 0 ? m.poly.slice().reverse() : m.poly
    const k = cutPoly(src, chord(q, th, 300, .7, 5, this.rng), q); if (!k) return false; const [a, b] = area(k.a) < area(k.b) ? [k.a, k.b] : [k.b, k.a]; if (area(a) < 14 || area(a) > area(m.poly) * .34) return false
    const f = this.derive(e, [{ ...m, poly: a, mesh: null }]); Body.setVelocity(f.body, { x: Math.sign(n[0] - c[0]) * this.rng.r(2, 6) * e.mx, y: -this.rng.r(2, 6) }); m.poly = b; m.mesh = null; e.cells = null; e.cracks = []; e.crackF = 0; this.seedCracks(e, p); return true
  }

  /* ---------- yeni araçlar ---------- */
  private gerili: { e: Ent; x: number; y: number } | null = null; private mng: { e: Ent | null; y: number; g: number; w: number; p: number; t: number; on: boolean } = { e: null, y: 0, g: 400, w: 60, p: 0, t: 0, on: false }
  private yir: { e: Ent; p: V; x: number; y: number; k: number } | null = null; private ts = 0; private renk = 0; private ig = 9; private nam = 0
  private elAlet(x: number, y: number, touch: boolean): boolean {
    const t = this.tool, near = touch ? 40 : 24; this.ts = 9
    if (t === 'sikistirici') { const h = this.pick(x, y, 90); const e = h ? (h.e.parent ?? h.e) : null, b = e?.body.bounds; if (e && !e.piece) this.selected = e; this.mng = { e, y: b ? clamp(y, b.min.y + 14, Math.max(b.min.y + 15, b.max.y - 14)) : y, g: (b ? (b.max.x - b.min.x) / 2 : 40) + 190, w: b ? (b.max.x - b.min.x) / 2 : 14, p: 0, t: 0, on: false }; if (e) Sleeping.set(e.body, false); this.o.snd.fx('presin', .7, this.pan(x)); return true }
    if (t === 'sapan') { const h = this.pick(x, y, near + 14, true); if (h) { const e = h.e.parent ?? h.e; this.gerili = { e, x: e.body.position.x, y: e.body.position.y }; if (!e.piece) this.selected = e; e.depthT = 0; Sleeping.set(e.body, false); this.o.snd.fx('tut', .7, this.pan(x)) } return true }
    if (t === 'top') { this.ts = 9; return true }
    if (t === 'boya') { this.renk = (this.renk + 1) % BOYA.length; return true }
    if (t === 'yogur') return true
    if (t === 'yirtma') { const h = this.pick(x, y, near); if (h) { const e = h.e.parent ?? h.e; this.yir = { e, p: h.p, x, y, k: 0 }; if (!e.piece) this.selected = e; Sleeping.set(e.body, false); this.o.snd.fx('tut', .6, this.pan(x)) } return true }
    if (t === 'igne') { this.ig = 0; const h = this.pick(x, y, near), S = this.o.snd, pn = this.pan(x); if (!h) { S.fx('tik', .6, pn, 1.4); return true } const e = h.e; if (!e.piece) this.selected = e; this.freezeFor(e, 2)
      if (!e.piece && !e.broken && e.def.dokun && e.def.gez) this.acts(e, e.def.dokun, h.p, [0, 1], .5)
      else if (!e.piece && !e.broken && (e.def.hava || e.mat.id === 'yiyecek')) { this.fx.impact(x, y, 1.4, e.mat.renk ?? '#ffffff'); this.damage(e, 99, h.p, [0, .4], 1.1) }
      else if (e.piece && ['jole', 'yiyecek'].includes(e.mat.id)) this.pieceHit(e, h.p, [0, 1], 1, 'igne')
      else { S.hit(e.mat.id, .3, pn, 30); S.fx('tik', .7, pn, 1.6); this.fx.impact(x, y, .4, '#ffffff'); if (e.lat) this.softHit(e, h.p, [0, 1], .4, .5); if (!e.piece && !e.def.kirilmaz) this.damage(e, .1, h.p, [0, 1], .3) }
      return true }
    return false
  }
  private birak(): boolean {
    const t = this.tool, P = this.ptr
    if (t === 'sapan') { const g = this.gerili; this.gerili = null; if (g && this.ents.includes(g.e)) { const dx = clamp(g.x - P.x, -170, 170), dy = clamp(g.y - P.y, -170, 170), L = Math.hypot(dx, dy), k = .27 / Math.max(1, Math.sqrt(g.e.body.mass * .6)); g.e.grace = Math.min(g.e.grace, .04); Body.setVelocity(g.e.body, L < 14 ? { x: 0, y: -4 } : { x: dx * k, y: dy * k }); for (const q of g.e.kids) Body.setVelocity(q.e.body, { x: dx * k, y: dy * k }); this.o.snd.fx('sapan', clamp(L / 130, .3, 1), this.pan(P.x)); if (L > 60) this.o.snd.fx('savur', .8, this.pan(P.x)) } return true }
    if (t === 'sikistirici') { const e = this.mng.e; if (e && this.ents.includes(e) && e.lat && KALICI.has(e.mat.id)) this.refit(e); this.mng.e = null; return true }
    if (t === 'yirtma') { this.yir = null; return true }
    return t === 'top' || t === 'boya' || t === 'yogur' || t === 'igne'
  }
  private namlu(): V { const x = this.ptr.x > (this.L + this.R) / 2 ? this.L + 34 : this.R - 34; return [x, Math.max(this.top * .52, -250)] }
  private aletStep(dt: number) {
    const t = this.tool, P = this.ptr, R = this.rng, S = this.o.snd; this.ts += dt; this.ig += dt; this.nam = Math.max(0, this.nam - dt * 7)
    if (!P.down) { if (t === 'sikistirici') this.mng.g += (420 - this.mng.g) * (1 - Math.exp(-dt * 9)); return }
    if (t === 'sapan' && this.gerili) { const g = this.gerili, e = g.e; if (!this.ents.includes(e) || e.leaving) { this.gerili = null; return } const dx = clamp(P.x - g.x, -170, 170), dy = clamp(P.y - g.y, -170, 170), b = e.body; Sleeping.set(b, false); const h = b.bounds.max.y - b.position.y; Body.setPosition(b, { x: b.position.x + (clamp(g.x + dx * .55, this.L + 20, this.R - 20) - b.position.x) * .3, y: b.position.y + (Math.min(g.y + dy * .55, -h) - b.position.y) * .3 }); Body.setVelocity(b, { x: 0, y: 0 }); Body.setAngularVelocity(b, 0) }
    if (t === 'top' && this.ts > .115) { this.ts = 0; this.nam = 1; const n = this.namlu(), dx = P.x - n[0], dy = P.y - n[1], L = Math.hypot(dx, dy) || 1, v = 30, q = this.ents.filter(e => e.def.id === 'gulle' && !e.leaving); if (q.length > (this.o.phone ? 12 : 22)) this.sweep(q[0]); const e = this.spawn(GULLE, 0, { y: -200, v: 0, grace: 0 }); Body.setPosition(e.body, { x: n[0] + (dx / L) * 44, y: Math.min(-14, n[1] + (dy / L) * 44) }); Body.setVelocity(e.body, { x: (dx / L) * v + R.r(-1, 1), y: (dy / L) * v - L * .006 + R.r(-1, 1) }); e.depth = e.depthT = 0; S.fx('gulle', .8, this.pan(n[0]), R.r(.92, 1.1)); this.o.vibrate(6); this.kick(1.4) }
    if (t === 'boya') { const c = BOYA[this.renk]; if (this.ts > .085) { this.ts = 0; S.fx('sprey', .5, this.pan(P.x), R.r(.95, 1.06)); const a = R.r(0, 6.28), r = Math.sqrt(R.f()) * 17, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r, h = this.pick(x, y, 2); if (h && h.e.def.id !== 'top') { if (!h.e.piece) this.selected = h.e; this.decal(h.e, h.p, g => this.lekeCiz(g, c), 22) } else if (y > -26) this.fx.stain(x, clamp(y / DEPTH, -.6, 2), R.r(16, 26), c); else this.fx.duvarla(x, y, R.r(.22, .42), c) } if (R.is(.5)) this.fx.yolla('damla', P.x + R.r(-16, 16), P.y + R.r(-16, 16), R.r(-60, 60), R.r(-90, 20), c, .4) }
    if (t === 'yogur') { const h = P.hist, l = h[h.length - 1], o = h[Math.max(0, h.length - 3)], mx = l ? l.x - o.x : 0, my = l ? l.y - o.y : 0; for (const e of this.ents) { if (e.leaving || e.parent) continue; const b = e.body.bounds; if (P.x < b.min.x - 34 || P.x > b.max.x + 34 || P.y < b.min.y - 34 || P.y > b.max.y + 34) continue; const p = this.ip(e, P.x, P.y); if (!e.piece) this.selected = e
        if (e.lat && e.soft && e.mat.id !== 'metal' && e.mat.id !== 'plastik') { const g = Math.min(1.6, e.soft.give / 22), a = -e.body.angle, wx = clamp(mx, -14, 14) * .16, wy = 1.5 + clamp(my, -14, 14) * .13; e.lat.push(p[0], p[1], (wx * Math.cos(a) - wy * Math.sin(a)) * g, (wx * Math.sin(a) + wy * Math.cos(a)) * g, 26, KALICI.has(e.mat.id) ? .5 : .03, .5); if (KALICI.has(e.mat.id) || e.mat.id === 'yiyecek') e.lat.dent(p[0], p[1], .22, 16); if (this.ts > .2) { S.hit(e.mat.id, .3 + Math.min(.4, Math.hypot(mx, my) * .03), this.pan(P.x), 90); if (['yiyecek', 'kagit', 'kopuk'].includes(e.mat.id) && !e.piece) this.damage(e, .2, p, [0, 1], .5) } }
        else if (this.ts > .16) { S.fx('gicir', .55, this.pan(P.x), R.r(.8, 1.2)); Sleeping.set(e.body, false); Body.setVelocity(e.body, { x: clamp(mx * .35, -4, 4), y: -.6 }); e.jit = .35 } } if (this.ts > .2) this.ts = 0 }
    if (t === 'yirtma' && this.yir) { const y = this.yir, e = y.e; if (!this.ents.includes(e) || e.leaving) { this.yir = null; return } const dx = P.x - y.x, dy = P.y - y.y, L = Math.hypot(dx, dy), esik = e.mat.yirtik ?? 0, a = -e.body.angle, ux = dx / (L || 1), uy = dy / (L || 1)
      if (!esik) { if (L > 26) { y.x = P.x; y.y = P.y; S.fx('ciz', .7, this.pan(P.x)); this.fx.burst('kivilcim', 6, P.x, P.y, { dx: -ux, dy: -uy }); e.jit = .6; Sleeping.set(e.body, false); Body.setVelocity(e.body, { x: ux * 2.4, y: -1.2 }); if (++y.k > 5) this.yir = null } return }
      Body.setVelocity(e.body, { x: 0, y: Math.min(0, Body.getVelocity(e.body).y) }); Body.setAngularVelocity(e.body, 0); if (e.lat) { const s = Math.min(L, esik) / esik; e.lat.push(y.p[0], y.p[1], (ux * Math.cos(a) - uy * Math.sin(a)) * s * 1.3 * e.mx, (ux * Math.sin(a) + uy * Math.cos(a)) * s * 1.3, 30, 0, -.2) } if (this.ts > .1 && L > esik * .4) { this.ts = 0; S.fx('gerin', .25 + (L / esik) * .3, this.pan(P.x), .8 + L / esik * .5) }
      if (L > esik) this.yirt(e, y.p, Math.atan2(uy, ux) + a) }
    if (t === 'sikistirici') { const m = this.mng, e = m.e; m.on = m.g <= m.w + 2; if (!e || !this.ents.includes(e) || e.leaving) { m.g += (18 - m.g) * (1 - Math.exp(-dt * 10)); return } const b = e.body; if (!m.on) { m.g = Math.max(m.w, m.g - 1300 * dt); if (m.g <= m.w) { S.hit('presk', .7, this.pan(P.x), 90); this.fx.impact(b.position.x - m.w, m.y, .8, '#d5dbe2'); this.fx.impact(b.position.x + m.w, m.y, .8, '#d5dbe2'); this.freezeFor(e, 2); this.kick(3) } return }
      m.p = Math.min(1, m.p + dt * (e.mat.presHiz ?? 0) * .9); m.t += dt; const q = 1 - m.p * (1 - (e.soft?.squash ?? 1)) * .8; m.g = m.w * q; Sleeping.set(b, false); Body.setVelocity(b, { x: 0, y: b.bounds.max.y < -3 ? Body.getVelocity(b).y : 0 }); Body.setAngularVelocity(b, 0); this.pr.base.set(e, { top: 0 })
      if (e.lat && e.soft) { const l = e.lat, c = Math.cos(b.angle), s = Math.sin(b.angle), pl = e.soft.plastic, tk = m.t > .24; for (let i = 0; i < l.n; i++) { const lx = l.X(i) - e.com[0], ly = l.Y(i) - e.com[1], wx = lx * c - ly * s, wy = lx * s + ly * c, tx = wx * (q - 1), ty = -(b.bounds.max.y - b.position.y - wy) * (1 - q) * .32, X = tx * c + ty * s, Y = -tx * s + ty * c; l.d[i * 2] = X; l.d[i * 2 + 1] = Y; l.v[i * 2] = l.v[i * 2 + 1] = 0; if (pl > .5) { l.q[i * 2] += (X * .9 - l.q[i * 2]) * dt * 6; l.q[i * 2 + 1] += (Y * .9 - l.q[i * 2 + 1]) * dt * 6; if (tk) l.z[i] += R.r(-1.5, 1.5) } } l.wake() }
      if (m.t > .24) { m.t = 0; e.jit = .5; const side = R.s1(), p = this.ip(e, b.position.x + side * m.w * .9, m.y); S.hit(e.mat.id, .5, this.pan(P.x), Math.sqrt(e.area)); this.o.vibrate(8); if (e.piece) this.pieceHit(e, p, [-side, 0], 1, 'pres'); else if (!e.broken) this.damage(e, (e.mat.tool.pres || .5) * .5, p, [-side, .1], .8) } }
  }
  private lekeCiz(g: CanvasRenderingContext2D, c: string) { const R = this.rng; g.fillStyle = c; g.beginPath(); const n = R.r(0, 6); for (let i = 0; i <= 18; i++) { const a = (i / 18) * 6.2832, r = 11 + Math.sin(a * 3 + n) * 2.4 + Math.sin(a * 7 + n) * 1.6; g.lineTo(Math.cos(a) * r, Math.sin(a) * r) } g.fill(); for (let i = 0; i < 7; i++) { const a = R.r(0, 6.28), r = R.r(12, 20); g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, R.r(.6, 2), 0, 7); g.fill() } g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(-3.5, -4, 4, 2, -.5, 0, 7); g.fill() }
  /** Çekilen yöne dik, lifli kenarla yırt. */
  private yirt(e: Ent, p: V, th: number) {
    const X = this.pan(this.ptr.x); if (e.def.yirt === 'vur' && !e.piece && !e.broken) { this.o.snd.fx('yirt', .9, X); this.damage(e, 1.05, p, [Math.cos(th), Math.sin(th)], 1); this.yir = null; return }
    const k = .3, q: V = [p[0] + (e.com[0] - p[0]) * k, p[1] + (e.com[1] - p[1]) * k], hat = chord(q, (e.mx < 0 ? Math.PI - th : th) + Math.PI / 2, 420, .85, 5, this.rng), n = this.ents.length; this.doCut(e, hat.filter(v => this.partAt(e, v)).length > 2 ? hat.filter(v => this.partAt(e, v)) : [p, q, p], hat); this.yir = null; if (this.ents.length < n || !this.ents.includes(e)) { const h = this.pick(this.ptr.x, this.ptr.y, 60); if (h && h.e.piece) this.take(h.e, h.p, this.ptr.x, this.ptr.y) } }

  /* ---------- pres ---------- */
  /** oyun, inen kutunun yolunu açmak için presi yukarıda tutar */ presDur = false
  /** eşyayı kendi sırasında dimdik tut */
  dik(e: Ent, x: number, yer = false) { const b = bounds(e.parts.filter(p => !p.hidden).map(p => p.poly)); Body.setAngle(e.body, 0); Body.setAngularVelocity(e.body, 0); Body.setPosition(e.body, { x: x + e.com[0] - (b.x + b.w / 2), y: e.body.position.y - (yer ? Math.min(0, e.body.bounds.max.y) * .35 : 0) }); Body.setVelocity(e.body, { x: 0, y: yer ? Math.max(0, Body.getVelocity(e.body).y) : Body.getVelocity(e.body).y }) }
  /** eşyalar ve kırıklar yalnız zemine ve duvara değer, birbirini itip kaldırmaz */ yalnizYer = false
  indi(e: Ent) { return e.body.bounds.max.y > -12 }
  private pressStep(dt: number) {
    const P = this.pr, X = this.ptr.x, hw = 100
    if (this.tool !== 'pres' || !this.ptr.down || this.presDur) { const goal = this.tool === 'pres' && this.ptr.on && !this.ptr.touch && !this.presDur ? Math.max(this.top + 70, Math.min(this.ptr.y - 30, -150)) : this.top - 120; P.y += (goal - P.y) * (1 - Math.exp(-dt * 13)); P.touch = false; return }
    const under = this.ents.filter(e => !e.leaving && !e.parent && e.def.id !== 'top' && e.area > 700 && e.body.bounds.max.x > X - hw && e.body.bounds.min.x < X + hw && (e.body.bounds.max.y > -60 || P.base.has(e) || !e.piece && e.age > .3 && e.body.speed < .8 && this.visTop(e) > P.y - 30) && !(e.piece && e.lie > .5))
    // presin altında dik kalan kırıklar ezilip yana kaçar
    if (P.touch || P.y > -160) for (const e of under) if (e.piece && BRITTLE.has(e.mat.id) && e.body.bounds.min.y < P.y + 6 && e.freeze <= 0 && e.age > .1) { this.pieceHit(e, this.ip(e, e.body.position.x, e.body.position.y), [0, 1], 1, 'pres'); Sleeping.set(e.body, false); Body.setVelocity(e.body, { x: (Math.sign(e.body.position.x - X) || 1) * 5, y: 3 }) }
    let stop = 0; for (const e of under) { if (e.piece && BRITTLE.has(e.mat.id)) continue; const b = P.base.get(e), t = b ? b.top : this.visTop(e); stop = Math.min(stop, b ? t * (1 - e.press * (1 - (e.soft?.squash ?? 1))) : t) }
    P.vy = Math.min(1900, P.vy + 9000 * dt); const ny = P.y + P.vy * dt
    if (ny >= stop) {
      const fast = P.vy > 500; P.y = stop; P.vy = 120
      if (!P.touch || fast) { this.o.snd.hit(under.length ? 'presk' : 'zemin', fast ? .9 : .4, this.pan(X), 120); this.kick(fast ? 5 : 2); this.fx.impact(X, stop, 1, '#d5dbe2') } P.touch = true
      for (const e of under) if (!P.base.has(e)) { P.base.set(e, { top: this.visTop(e) }); e.press = 0; this.freezeFor(e, 2); if (!e.piece) this.selected = e }
    } else { P.y = ny; if (P.touch && !under.length) P.touch = false }
    if (P.touch) { P.tick += dt; const tk = P.tick > .24; if (tk) P.tick = 0
      for (const e of under) { const b = P.base.get(e); if (!b || (e.piece && BRITTLE.has(e.mat.id))) continue; const rate = e.mat.presHiz ?? 0; e.press = Math.min(1, e.press + dt * rate); Body.setVelocity(e.body, { x: 0, y: 0 }); Body.setAngularVelocity(e.body, 0)
        if (e.lat && e.soft) { const l = e.lat, r = 1 - e.press * (1 - e.soft.squash), B = e.body, c = Math.cos(B.angle), s = Math.sin(B.angle), pl = e.soft.plastic; for (let i = 0; i < l.n; i++) { const lx = l.X(i) - e.com[0], ly = l.Y(i) - e.com[1], wx = lx * c - ly * s, wy = B.position.y + lx * s + ly * c, hh = clamp(wy / b.top, 0, 1), tx = wx * (1 + (1 - r) * .34 * Math.sin(Math.PI * clamp(hh, .05, 1)) + (1 - r) * .08) - wx, ty = wy * r - wy, dx = tx * c + ty * s, dy = -tx * s + ty * c; l.d[i * 2] = dx; l.d[i * 2 + 1] = dy; l.v[i * 2] = l.v[i * 2 + 1] = 0; if (pl > .5) { l.q[i * 2] += (dx * .92 - l.q[i * 2]) * dt * 6; l.q[i * 2 + 1] += (dy * .92 - l.q[i * 2 + 1]) * dt * 6; if (tk) l.z[i] += this.rng.r(-1.6, 1.6) } } l.wake() }
        if (tk) { const p: V = this.ip(e, clamp(X + this.rng.r(-60, 60), e.body.bounds.min.x + 4, e.body.bounds.max.x - 4), b.top * .97); e.jit = .5; const f = e.mat.tool.pres * .55; if (e.piece) { if (BRITTLE.has(e.mat.id)) this.pieceHit(e, this.ip(e, e.body.position.x, e.body.position.y), [0, 1], 1, 'pres') } else if (!e.broken) { if (e.press < 1 || !e.lat) this.o.snd.hit(e.mat.id, .4 + e.press * .3, this.pan(X), Math.sqrt(e.area)); this.damage(e, f, p, [0, .6], .8) } this.o.vibrate(8) }
      } }
  }
  private visTop(e: Ent) { let t = 0; for (const q of e.parts) if (!q.hidden) for (let i = 0; i < q.poly.length; i += 2) t = Math.min(t, this.wp(e, q.poly[i][0], q.poly[i][1])[1]); return t }

  /* ---------- adım ---------- */
  private step() {
    this.time += H; const R = this.rng
    for (const t of this.timers) t.t -= H; const due = this.timers.filter(t => t.t <= 0); if (due.length) { this.timers = this.timers.filter(t => t.t > 0); due.forEach(t => t.f()) }
    if (this.grab) { this.grab.c.pointA = { x: this.ptr.x, y: Math.min(this.ptr.y, -4) }; const b = this.grab.e.body; Sleeping.set(b, false); Body.setAngularVelocity(b, Body.getAngularVelocity(b) * .96) }
    this.pressStep(H); this.aletStep(H)
    for (const e of this.ents) { if (e.leaving) continue; const b = e.body, v = Body.getVelocity(b), L = Math.hypot(v.x, v.y); if (L > 48) Body.setVelocity(b, { x: (v.x * 48) / L, y: (v.y * 48) / L }) }
    Engine.update(this.engine, MSH)
    for (const e of [...this.ents]) {
      if (e.leaving) { e.leaving += H; if (e.leaving > 0) { e.ly += (90 + e.leaving * 2400) * H; if (e.ly > 420 + Math.sqrt(e.area) && this.ents.includes(e)) { this.gl.free(e.tex); this.ents = this.ents.filter(x => x !== e) } } continue }
      const b = e.body, v = Body.getVelocity(b); e.age += H; if (e.grace > 0) { e.grace -= H; if (!e.piece && this.grab?.e !== e) Body.setAngularVelocity(b, clamp(-b.angle * .3, -.2, .2)) }
      if (e.freeze > 0) { e.freeze -= H; Body.setPosition(b, e.hold); Body.setAngle(b, e.hold.a); Body.setVelocity(b, { x: 0, y: 0 }); Body.setAngularVelocity(b, 0) }
      if (e.freeze <= 0 && e.pend.length) { const q = e.pend; e.pend = []; for (const f of q) f(); if (!this.ents.includes(e)) continue }
      e.depth += (e.depthT - e.depth) * (1 - Math.exp(-H * 7)); e.jit *= 1 - H * 7; if (e.fl > 0) e.fl = Math.max(0, e.fl - H * 11)
      if (e.crackF < e.crackT) e.crackF = Math.min(e.crackT, e.crackF + (e.crackEnd * 7 + 40) * H)
      const w = Body.getAngularVelocity(b), low = b.bounds.max.y > -6, sp = Math.hypot(v.x, v.y)
      if ((e.def.id === 'tabak' && !e.piece) || e.def.id === 'top' || (e.def.davranis === 'fren' && !e.piece) || (e.parts[0].def.axle && !e.parent)) if (low) Body.setAngularVelocity(b, w * (e.def.id === 'tabak' || e.def.davranis ? .97 : .992)), Body.setVelocity(b, { x: Body.getVelocity(b).x * (e.def.id === 'tabak' || e.def.davranis ? .985 : .996), y: Body.getVelocity(b).y })
      // kenarı üstünde dönen parça
      if (e.spin > 0) { if (low || e.spin > .3) e.spin += H; Body.setAngularVelocity(b, w * .9); if (e.spin > .1) { const T = 2.1, u = clamp((e.spin - .1) / T, 0, 1); e.tilt += (21 - 11 * u) * H; if (low && sp > .6) Body.setVelocity(b, { x: v.x * .98, y: v.y }); if (R.is(H * (7 + u * 16)) && low) this.o.snd.shard(e.mat.id, .14 + u * .1, this.pan(b.position.x), 40); if (u >= 1) { e.spin = 0; e.tilt = 0; e.tiltV = 0; e.still = 1; e.lieV = 5 } } }
      else if (e.piece && !e.parent) {
        // küçük kırıklar bir süre sonra yalnız zemine değer: üstüne gelen eşya titremesin
        if (e.age > .9 && b.collisionFilter.category === 8 && b.collisionFilter.mask !== 1) { b.collisionFilter = { category: 8, mask: 1, group: 0 }; if (b.bounds.max.y < -3) Sleeping.set(b, false) }
        if (e.tiltV || e.tilt) { e.tilt += e.tiltV * H; if (low) { e.tiltV *= 1 - H * 9; const g = Math.round(e.tilt / Math.PI) * Math.PI; e.tiltV += (g - e.tilt) * 160 * H; e.tiltV *= 1 - H * 12; if (Math.abs(g - e.tilt) < .02 && Math.abs(e.tiltV) < .1) { e.tilt = g % (Math.PI * 2); e.tiltV = 0 } } }
        // ince kırıklar durunca yere yatar
        if (FLAT.has(e.mat.id) && e.parts[0].def.id !== 'dip' && !e.parts[0].def.yatma && (e.area < 9000 || e.mat.id === 'kagit')) { e.still = low && sp < .7 && this.grab?.e !== e ? e.still + H : 0; const want = e.still > .16 ? 1 : 0; if (want !== e.lie || e.lieV) { e.lieV += ((want - e.lie) * 210 - e.lieV * 13) * H; const o = e.lie; e.lie += e.lieV * H; if (e.lie > 1 && e.lieV > 0) { if (o < 1 && e.lieV > 3) this.o.snd.shard(e.mat.id, .22, this.pan(b.position.x), Math.sqrt(e.area)); e.lie = 1; e.lieV *= -.42; if (Math.abs(e.lieV) < .4) e.lieV = 0 } if (e.lie < 0) { e.lie = 0; e.lieV = 0 } } }
      }
      if (e.lat && e.soft) {
        const c = Math.cos(b.angle), s = Math.sin(b.angle), ax = clamp((v.x - e.lv[0]) * 60 * 120, -9000, 9000), ay = clamp((v.y - e.lv[1]) * 60 * 120, -9000, 9000)
        if (!this.pr.base.has(e)) {
          if (this.grab?.e === e && !KALICI.has(e.mat.id) && e.mat.id !== 'plastik') { const g = this.wp(e, this.grab.l[0], this.grab.l[1]), dx = this.ptr.x - g[0], dy = this.ptr.y - g[1]; e.lat.push(this.grab.l[0], this.grab.l[1], (dx * c + dy * s) * H * 5, (-dx * s + dy * c) * H * 5, Math.sqrt(e.area) * .3, 0, 0) }
          e.lat.step(H, e.soft, ax * c + ay * s, -ax * s + ay * c, null)
          // tabandaki düğümler yere yapışır ve zeminin altına inemez
          if (low && b.bounds.max.y < 40) { const l = e.lat; if (l.awake) for (let i = 0; i < l.n; i++) { const X = l.X(i) + l.d[i * 2] - e.com[0], Y = l.Y(i) + l.d[i * 2 + 1] - e.com[1], y = b.position.y + X * s + Y * c; if (y > -1) { l.d[i * 2] -= y * s; l.d[i * 2 + 1] -= y * c; const vy = l.v[i * 2] * s + l.v[i * 2 + 1] * c; if (vy > 0) { l.v[i * 2] -= vy * s; l.v[i * 2 + 1] -= vy * c } l.v[i * 2] *= .8 } } }
        }
      }
      e.lv = [v.x, v.y]; this.davran(e, low, v)
      for (const r of e.ropes) this.ropeStep(e, r)
      if (b.position.y > 300 || Math.abs(b.position.x) > 4000) { Body.setPosition(b, { x: 0, y: -80 }); Body.setVelocity(b, { x: 0, y: 0 }) }
    }
    this.fx.step(H); if (this.shT < .25) this.shT += H; this.isik *= Math.exp(-H * (this.isik > 0 ? 9 : 3.2))
    const S = this.swing, Pn = this.ptr; S.t += H; Pn.t += H
    const goal = Pn.down ? .5 + S.charge * .62 : .55; if (S.t > (S.pow > 1.6 || this.tool === 'tokmak' ? 4 : 2) / 60) { S.thV += ((goal - S.th) * 420 - S.thV * 27) * H; S.th += S.thV * H } else { S.th = 0; S.thV = 0 }
    if (Pn.down && ['cekic', 'tokmak', 'lastik'].includes(this.tool) && !this.gezen) { S.held += H; if (S.held > .16) S.charge = Math.min(1, S.charge + H / .55) }
    for (const q of this.cut.tr) q.t += H; this.cut.tr = this.cut.tr.filter(q => q.t < .13)
  }
  private ropeStep(e: Ent, r: Rope) {
    if (r.hid) return; const { p, o, def } = r, n = r.n; if (!r.free) { const w = this.wp(e, def.from[0], def.from[1]); p[0] = w[0]; p[1] = w[1] }
    if (def.rulo && !r.free) { const w = Math.abs(Body.getAngularVelocity(e.body)) + Math.hypot(Body.getVelocity(e.body).x, Body.getVelocity(e.body).y) * .02, m = def.rulo; if (w > .05 && r.n < m && this.grab?.e !== e || this.grab?.e === e && Math.hypot(Body.getVelocity(e.body).x, Body.getVelocity(e.body).y) > 4 && r.n < m) { e.b0 += H * (w * 60 + 6); if (e.b0 > 1) { e.b0 = 0; for (let i = r.n; i >= 0; i--) { p[i * 2 + 2] = p[i * 2]; p[i * 2 + 3] = p[i * 2 + 1]; o[i * 2 + 2] = o[i * 2]; o[i * 2 + 3] = o[i * 2 + 1] } r.n++; e.sc = 1 - .42 * (r.n / m) } } }
    for (let i = r.free ? 0 : 1; i <= n; i++) { const a = i * 2, vx = (p[a] - o[a]) * .985, vy = (p[a + 1] - o[a + 1]) * .985; o[a] = p[a]; o[a + 1] = p[a + 1]; p[a] += vx; p[a + 1] += vy + 1500 * H * H; const f = e.depth * DEPTH + (r.free && def.tur ? 20 : -2); if (p[a + 1] > f) { p[a + 1] = f; p[a] = o[a] + vx * .5 } }
    for (let k = 0; k < 5; k++) for (let i = 0; i < n; i++) { const a = i * 2, dx = p[a + 2] - p[a], dy = p[a + 3] - p[a + 1], d = Math.hypot(dx, dy) || 1, m = (d - def.seg) / d, h = i === 0 && !r.free; if (!h) { p[a] += dx * m * .5; p[a + 1] += dy * m * .5 } const q = h ? 1 : .5; p[a + 2] -= dx * m * q; p[a + 3] -= dy * m * q }
  }
  /** Gerçek süreyi sabit adımlara böl. */
  /** ağır çekim: video kaydında kırılma anı uzar */
  private agirT = 0; agir(sn = .8) { if (!this.o.reduced) this.agirT = sn }
  kareSonu: ((c: HTMLCanvasElement) => void) | null = null
  advance(dt: number) { if (this.agirT > 0) { this.agirT -= dt; dt *= .4 } this.acc += Math.min(dt, .05); let n = 0; while (this.acc >= H && n++ < 7) { this.step(); this.acc -= H } if (n >= 7) this.acc = 0 }
  start() { const f = (t: number) => { this.raf = requestAnimationFrame(f); if (this.manual) return; const dt = (t - (this.last || t)) / 1000; this.last = t; if (dt > .3) return; this.watch(dt * 1000); this.advance(dt); this.draw(); this.kareSonu?.(this.cv) }; this.last = 0; this.raf = requestAnimationFrame(f) }
  stop() { cancelAnimationFrame(this.raf) }
  private watch(ms: number) { if (ms < 1) return; this.ema += (ms - this.ema) * .05; this.fps = 1000 / this.ema; if (this.ema > 21) this.slow += ms; else this.slow = Math.max(0, this.slow - ms * 2); if (this.slow > 1800 && this.q < 2) { this.q++; this.slow = 0; this.fx.amount = this.o.particles * [1, .65, .4][this.q]; this.fx.max = [420, 260, 150][this.q]; if (this.q === 2) this.resize(); this.trim() } }
  dispose() { this.stop(); Composite.clear(this.engine.world, false); Engine.clear(this.engine); this.gl.dispose(); this.ents = [] }

  /* ---------- çizim ---------- */
  draw() {
    const g = this.gl, k = 2 * this.s; if (g.lost) return; let ox = 0, oy = 0
    if (this.shT < .25) { const f = (1 - this.shT / .25) ** 2 * this.shake; ox = Math.sin(this.shT * 150) * f * .55; oy = Math.cos(this.shT * 118) * f } 
    const sx = k / this.w, sy = -k / this.h, bx = -1 - this.L * sx, by = -1 + (2 * this.band * this.s) / this.h; g.begin(sx, sy, bx + ox * sx, by + oy * sy)
    const bg = this.bg!, W = this.w / this.s, Hh = this.h / this.s, cy = this.band - Hh / 2, z = 1.03; g.use(bg); g.quad(this.L + W / 2, cy, W * z, Hh * z, 0, 0, 0, bg.w, bg.h, WHITE)
    g.use(this.fxTex); this.fx.drawDuvar(g); this.drawAlet(false); const dk = this.o.dark ? 1 : .62
    for (const e of this.ents) { if (e.leaving || e.parent || e.piece && e.area < 1500) continue; const b = e.body.bounds, w = b.max.x - b.min.x, h = b.max.y - b.min.y; spr(g, 'yumusak', (b.min.x + b.max.x) / 2 + 26, (b.min.y + b.max.y) / 2 + 6, 0, (w * 1.75) / 64, (h * 1.7) / 64, rgba(0, 0, 0, .3 * dk * Math.max(0, 1 - e.lie * 1.2))) }
    this.fx.drawStains(g)
    for (const e of this.ents) { const lv = e.leaving > 0; if (e.leaving) { if (lv) continue } const b = e.body.bounds, w = (b.max.x - b.min.x) * (e.spin > .1 ? .35 + .65 * Math.abs(Math.cos(e.tilt)) : 1), hh = Math.max(0, -b.max.y), a = clamp(1 - hh / 330, .1, 1), y = e.depth * DEPTH; if (w < 3) continue; const cx = (b.min.x + b.max.x) / 2 + hh * .2; spr(g, 'yumusak', cx + 5, y + 2, 0, (w * 1.35 + 12) / 64 * (1 + hh / 500), (9 + Math.min(26, w * .16)) / 64 * (1 + hh / 700), rgba(0, 0, 0, .62 * a * dk)); if (!e.piece) spr(g, 'yumusak', cx, y + 1, 0, (w * 1.02) / 64, .17, rgba(0, 0, 0, .75 * a * dk)) }
    this.fx.draw(g, false)
    for (const e of this.ents) this.drawEnt(e)
    g.use(this.fxTex); this.fx.draw(g, true); this.fx.drawTop(g); if (Math.abs(this.isik) > .02) { const v = Math.abs(this.isik), a = this.isik > 0 ? Math.min(.85, v) : Math.min(.8, v * 1.4), m = this.o.reduced ? .25 : 1; g.quad(this.L + W / 2, cy, W * 1.1, Hh * 1.1, 0, 1, 1, 1, 1, this.isik > 0 ? rgba(1, 1, 1, a * m) : rgba(0, 0, .02, a * m)) } this.drawAlet(true); this.drawTool(); g.flush()
  }
  private mesh(e: Ent, p: Part): Float32Array {
    if (p.mesh) return p.mesh; const o: number[] = [], tri = (q: V[]) => { if (q.length < 3) return; const f = q.flat(), ix = earcut(f); for (const i of ix) o.push(f[i * 2], f[i * 2 + 1]) }
    if (e.lat) { const l = e.lat, b = bounds([p.poly]); for (let j = 0; j < l.ny - 1; j++) for (let i = 0; i < l.nx - 1; i++) { const x = l.b.x + i * l.sx, y = l.b.y + j * l.sy; if (x > b.x + b.w || y > b.y + b.h || x + l.sx < b.x || y + l.sy < b.y) continue; tri(clipRect(p.poly, x, y, x + l.sx, y + l.sy)) } } else tri(p.poly)
    return (p.mesh = new Float32Array(o))
  }
  private drawEnt(e: Ent) {
    const g = this.gl, b = e.body, a = b.angle, ca = Math.cos(a), sa = Math.sin(a), J = e.freeze > 0 || e.jit > .05 ? e.jit * 2.4 * this.o.intensity : 0, jx = this.o.reduced ? 0 : Math.sin(this.time * 210 + e.uid) * J, px = b.position.x + jx, py = b.position.y + e.depth * DEPTH + (e.leaving > 0 ? e.ly : 0), cx = e.com[0], cy = e.com[1], l = e.lat
    const spinning = e.spin > .1, ct = Math.cos(e.tilt), tx = spinning ? 0 : Math.cos(e.tiltA), ty = spinning ? 0 : Math.sin(e.tiltA), tk = spinning ? 0 : ct - 1, back = !spinning && ct < 0, lk = 1 - .66 * e.lie, ly = b.bounds.max.y + e.depth * DEPTH + (e.leaving > 0 ? e.ly : 0), sk = spinning ? (Math.abs(ct) < .08 ? .08 : ct) : 1
    if (l && (l.awake || !(e as unknown as { sh?: number }).sh)) { l.shade(a, e.mat.id === 'metal' ? .5 : .5); (e as unknown as { sh: number }).sh = 1 }
    g.use(e.tex); const T = e.tex; this.curW = T.w; this.curH = T.h; for (const r of e.ropes) this.drawRope(r)
    let X = 0, Y = 0, S = 0
    let rc = 1, rs = 0, ox = 0, oy = 0; const sc = e.sc, scx = sc * e.mx
    const P = (x: number, y: number) => { if (rs || rc !== 1) { const X0 = x - ox, Y0 = y - oy; x = ox + X0 * rc - Y0 * rs; y = oy + X0 * rs + Y0 * rc } if (l) { l.at(x, y, out4); x += out4[0]; y += out4[1]; S = out4[2] } x = (x - cx) * scx; y = (y - cy) * sc; if (tk) { const d = (x * tx + y * ty) * tk; x += tx * d; y += ty * d } X = px + (x * ca - y * sa) * sk; Y = py + x * sa + y * ca; if (l && Y > e.depth * DEPTH + 1 && !e.leaving) Y = e.depth * DEPTH + 1; if (lk < 1) Y = ly + (Y - ly) * lk }
    const order = e.parts.length > 1 ? e.parts.slice().sort((p, q) => p.z - q.z) : e.parts, glint = e.mat.glint && e.piece ? Math.max(0, Math.cos(e.tilt * 2 + e.uid)) ** 24 * (Math.abs(e.tiltV) > 1 ? .9 : .1) : 0
    for (const p of order) {
      if (p.hidden) continue; const kf = p.def.kare; if (kf && (e.piece || e.broken ? kf[0] !== 0 : Math.floor(this.time * kf[2] * Math.max(.0001, Math.abs(e.don))) % kf[1] !== kf[0])) continue; if (p.rot) { rc = Math.cos(p.rot); rs = Math.sin(p.rot); ox = p.pc[0]; oy = p.pc[1] } else { rc = 1; rs = 0 } const R = e.reg[p.di], th = (e.piece && p === e.parts[0] ? p.def.thick ?? p.mat.thick : p.def.side ?? 0) * (e.piece && p.def.side && p !== e.parts[0] ? 1 : 1), cut = p.def.cut ?? p.mat.cut
      // yan yüz: kalınlık. Işık sol üstten geldiği için üst kenar açık, sağ kenar koyu
      if (th > 0) {
        const f = e.lie, ex = th * .42 * (1 - f), ey = -th * .48 * (1 - f) + th * .5 * f, n = p.poly.length, cw = sarea(p.poly) > 0 ? 1 : -1, al = p.mat.id === 'cam' ? .8 : p.mat.id === 'jole' ? .88 : 1, uu = 1.5 / T.w, vv = 1.5 / T.h; g.room(n * 6 + 6); P(p.poly[n - 1][0], p.poly[n - 1][1]); let x0 = X, y0 = Y
        const flip = ((spinning && ct < 0) !== back ? -1 : 1) * e.mx
        for (let i = 0; i < n; i++) { P(p.poly[i][0], p.poly[i][1]); const x1 = X, y1 = Y, nx = (y1 - y0) * cw * flip, ny = -(x1 - x0) * cw * flip, d = nx * ex + ny * ey; if (d > 0 && !(p.def.topOnly && Math.abs(nx) > Math.abs(ny))) { const L = Math.hypot(nx, ny) || 1, lit = clamp(.72 + (-nx * .5 - ny * .55) / L * .42, .3, 1.12), c = hex(cut, al, lit), c2 = hex(cut, al, lit * .86); g.v(x0, y0, uu, vv, c, 0); g.v(x1, y1, uu, vv, c, 0); g.v(x1 + ex, y1 + ey, uu, vv, c2, 0); g.v(x0, y0, uu, vv, c, 0); g.v(x1 + ex, y1 + ey, uu, vv, c2, 0); g.v(x0 + ex, y0 + ey, uu, vv, c2, 0) } x0 = x1; y0 = y1 }
      }
      const m = this.mesh(e, p), ss = e.ss, tone = back ? .78 : 1 - Math.abs(tk) * .18 - e.lie * .04, base = rgba(tone, tone, tone, 1), add = glint > .02 || e.fl > .02 ? rgba(1, 1, 1, Math.max(glint, e.fl)) : 0; g.room(m.length / 2)
      for (let i = 0; i < m.length; i += 2) { const x = m[i], y = m[i + 1]; S = 0; P(x, y); const u = (R.ax + (x - R.bx) * ss) / T.w, v = (R.ay + (y - R.by) * ss) / T.h; if (l && S && !add) { if (S < 0) { const q = Math.max(0, tone + S); g.v(X, Y, u, v, rgba(q, q, q, 1), 0) } else g.v(X, Y, u, v, base, rgba(1, 1, 1, S)) } else g.v(X, Y, u, v, base, add) }
      if (p === e.parts[0] && e.crackF > 0 && e.crit) this.drawCracks(e, P, () => [X, Y])
      if (p === e.parts[0] && e.kar && !e.broken) for (let i = 0; i < e.kar.length; i += 4) { P(e.kar[i], e.kar[i + 1] - 12); g.seg(X - 1.4, Y, X + 1.4, Y, 2.8, 2.8, WHITE) }
    }
    if (e.tie) { const q = this.asma(e), w = this.wp(e, q[0], q[1]), a0 = e.tie.pointA; g.seg(a0.x, a0.y, w[0], w[1], 2.6, 2.6, hex('#e9d9b0')) }
  }
  private drawCracks(e: Ent, P: (x: number, y: number) => void, G: () => V) {
    const g = this.gl, glass = e.mat.id === 'cam', dark = glass ? rgba(.86, 1, .98, .95) : e.mat.id === 'plastik' ? rgba(1, 1, 1, .8) : rgba(.16, .1, .06, .92), light = glass ? rgba(.1, .3, .34, .5) : rgba(1, 1, 1, .75), wd = glass ? 1.3 : e.mat.id === 'ahsap' ? 2.2 : 1.7
    for (const c of e.cracks) { let d = c.d0; for (let i = 1; i < c.path.length; i++) { const a = c.path[i - 1], b = c.path[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d >= e.crackF) break; const f = Math.min(1, (e.crackF - d) / (L || 1)); P(a[0], a[1]); const [x0, y0] = G(); P(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); const [x1, y1] = G(), w0 = wd * clamp((e.crackF - d) / 40, .35, 1.35), w1 = wd * clamp((e.crackF - d - L) / 40, .12, 1.35); g.seg(x0 + .9, y0 + 1.1, x1 + .9, y1 + 1.1, w0 * .8, w1 * .8, light); g.seg(x0, y0, x1, y1, w0, w1, dark); d += L } }
  }
  private curW = 256; private curH = 256
  private drawRope(r: Rope) { if (r.hid) return; const g = this.gl, p = r.p, n = r.n; if (r.def.tur === 'yay') { const c = hex(r.def.col), c2 = hex(r.def.col, 1, .6); for (let i = 0; i < n; i++) { const a = i * 2, dx = p[a + 2] - p[a], dy = p[a + 3] - p[a + 1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * r.def.w, ny = (dx / L) * r.def.w; g.seg(p[a] - nx, p[a + 1] - ny, p[a] + dx * .5 + nx, p[a + 1] + dy * .5 + ny, 2.4, 2.4, c); g.seg(p[a] + dx * .5 + nx, p[a + 1] + dy * .5 + ny, p[a + 2] - nx, p[a + 3] - ny, 1.8, 1.8, c2) } return } if (r.def.tur === 'serit') {
      // bağlı şerit: havadayken dik, yerdeyken yatık görünür
      const w = r.def.w / 2, wy = (k: number) => { const h = clamp(-(p[k * 2 + 1] - 24) / 46, 0, 1); return w * (.34 + .66 * h) }, u = 1.5 / this.curW, v = 1.5 / this.curH
      for (let i = 0; i < n; i++) { const a = i * 2, x0 = p[a], y0 = p[a + 1], x1 = p[a + 2], y1 = p[a + 3], L = Math.hypot(x1 - x0, y1 - y0) || 1, q = (x1 - x0) / L, c = hex(q > 0 || !r.def.col2 ? r.def.col : r.def.col2, 1, .78 + .26 * Math.abs(q)), h0 = wy(i), h1 = wy(i + 1), k = .28; g.room(6); g.v(x0 - h0 * k, y0 - h0, u, v, c, 0); g.v(x1 - h1 * k, y1 - h1, u, v, c, 0); g.v(x1 + h1 * k, y1 + h1, u, v, c, 0); g.v(x0 - h0 * k, y0 - h0, u, v, c, 0); g.v(x1 + h1 * k, y1 + h1, u, v, c, 0); g.v(x0 + h0 * k, y0 + h0, u, v, c, 0) }
      return } const c = hex(r.def.col), sh = rgba(0, 0, 0, .3), lt = hex(r.def.col, 1, 1.5); for (let i = 0; i < n; i++) { const a = i * 2; g.seg(p[a] + 2, p[a + 1] + 3, p[a + 2] + 2, p[a + 3] + 3, r.def.w, r.def.w, sh) } for (let i = 0; i < n; i++) { const a = i * 2, dx = (p[a + 2] - p[a]) * .12, dy = (p[a + 3] - p[a + 1]) * .12; g.seg(p[a] - dx, p[a + 1] - dy, p[a + 2] + dx, p[a + 3] + dy, r.def.w, r.def.w, c); g.seg(p[a] - .5, p[a + 1] - r.def.w * .22, p[a + 2] - .5, p[a + 3] - r.def.w * .22, 1.2, 1.2, lt) } const a = n * 2, dx = p[a] - p[a - 2], dy = p[a + 1] - p[a - 1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; if (r.def.plug) { g.seg(p[a], p[a + 1], p[a] + ux * 17, p[a + 1] + uy * 17, 13, 16, hex(r.def.plug)); for (const o of [-4, 4]) g.seg(p[a] + ux * 17 - uy * o, p[a + 1] + uy * 17 + ux * o, p[a] + ux * 27 - uy * o, p[a + 1] + uy * 27 + ux * o, 3, 3, hex('#c3cbd3')) } }
  private drawAlet(on: boolean) {
    const g = this.gl, P = this.ptr, t = this.tool, D = P.down, vis = P.on && (D || !P.touch)
    if (!on) { if (t === 'top' && (D || this.ts < .5)) { const n = this.namlu(), a = Math.atan2(P.y - n[1], P.x - n[0]), k = this.nam * 9; spr(g, 'namlu', n[0] - Math.cos(a) * k, n[1] - Math.sin(a) * k, a, 1, Math.cos(a) < 0 ? -1 : 1, WHITE) } if (t === 'sapan' && this.gerili) spr(g, 'catal', this.gerili.x, this.gerili.y, 0, 1, 1, WHITE); return }
    if (t === 'sapan' && this.gerili) { const q = this.gerili, b = q.e.body.position, dx = clamp(q.x - P.x, -170, 170), dy = clamp(q.y - P.y, -170, 170), L = Math.hypot(dx, dy), c = hex('#ff7a1a', 1, 1 - L / 700); g.seg(q.x - 40, q.y - 26, b.x, b.y, 7 - L * .018, 9, c); g.seg(q.x + 40, q.y - 26, b.x, b.y, 7 - L * .018, 9, c); if (L > 14) { const k = .27 / Math.max(1, Math.sqrt(q.e.body.mass * .6)); let x = b.x, y = b.y, vx = dx * k, vy = dy * k; for (let i = 0; i < 40; i++) { for (let j = 0; j < 2; j++) { x += vx; y += vy; vy += .417 } if (y > 0) break; spr(g, 'daire', x, y, 0, .34 - i * .006, .34 - i * .006, rgba(1, 1, 1, .85)) } } }
    if (t === 'sikistirici') { const m = this.mng; if (m.g < 400) { const x = m.e ? m.e.body.position.x : P.x; for (const s of [-1, 1]) { for (let v = x + s * (m.g + 60); s < 0 ? v > this.L - 40 : v < this.R + 40; v += s * 39) spr(g, 'mil', v, m.y, 0, 1, 1, WHITE); spr(g, 'cene', x + s * m.g, m.y, 0, s, 1, WHITE) } } else if (vis) for (const s of [-1, 1]) spr(g, 'cene', P.x + s * 34, P.y, 0, s * .7, .7, WHITE) }
    if (t === 'yirtma') { const y = this.yir; if (y) { const w = this.ents.includes(y.e) ? this.wp(y.e, y.e.com[0] * 1.2 - y.p[0] * .2, y.e.com[1] * 1.2 - y.p[1] * .2) : [y.x, y.y]; spr(g, 'pense', w[0], w[1], Math.atan2(w[1] - P.y, w[0] - P.x), 1, 1, WHITE); spr(g, 'pense', P.x, P.y, Math.atan2(P.y - w[1], P.x - w[0]), 1, 1, WHITE) } else if (vis) spr(g, 'pense', P.x, P.y, -.7, 1, 1, WHITE) }
    if (t === 'boya' && vis) spr(g, 'spreyk', P.x + 34, P.y + (D ? Math.sin(this.time * 80) * 1.2 : 0), 0, 1, 1, WHITE)
    if (t === 'yogur' && vis) spr(g, 'yogurucu', P.x, P.y, D ? Math.sin(this.time * 16) * .1 : 0, D ? 1.08 : 1, D ? .86 : 1, WHITE)
    if (t === 'igne' && vis) { const k = this.ig < .16 ? 1 - this.ig / .16 : 0; spr(g, 'ignes', P.x + 26 * (1 - k), P.y - 26 * (1 - k), 0, 1, 1, WHITE) }
    if (t === 'top' && vis) { spr(g, 'halka', P.x, P.y, 0, .3, .3, rgba(1, .48, .1, .9)); g.seg(P.x - 6, P.y, P.x + 6, P.y, 2.4, 2.4, hex('#ff7a1a')); g.seg(P.x, P.y - 6, P.x, P.y + 6, 2.4, 2.4, hex('#ff7a1a')) }
  }
  private drawTool() {
    const g = this.gl, P = this.ptr, S = this.swing, t = this.tool
    if (t === 'pres') { const y = this.pr.y; if (y > this.top - 100) { const x = P.x; for (let v = y - 60; v > this.top - 60; v -= 39) spr(g, 'presm', x, v, 0, 1, 1, WHITE); spr(g, 'presk', x, y, 0, 1, 1, WHITE) } return }
    if (t === 'kesici') { const q = this.cut.tr; for (let i = 1; i < q.length; i++) { const a = 1 - q[i - 1].t / .13, b = 1 - q[i].t / .13; g.seg(q[i - 1].x, q[i - 1].y, q[i].x, q[i].y, 9 * a, 9 * b, rgba(1, .48, .1, .5)); g.seg(q[i - 1].x, q[i - 1].y, q[i].x, q[i].y, 4 * a, 4 * b, WHITE) } if (P.on && (P.down || !P.touch)) spr(g, 'kesici', P.x, P.y, P.down ? -.12 : .1, 1, 1, WHITE); return }
    if (!VURUCU.has(t) && t !== 'el') return
    if (t === 'el') { if (this.grab) { const w = this.wp(this.grab.e, this.grab.l[0], this.grab.l[1]); spr(g, 'halka', w[0], w[1], 0, .17, .17, rgba(1, 1, 1, .85)) } return }
    if (!P.on || this.o.hero && !P.down && S.t > .5 || (P.touch && !P.down && S.t > .32)) return
    const lift = P.touch && !P.down && S.t > .18 ? ease((S.t - .18) / .14) * 420 : 0, dim: [number, number] = t === 'tokmak' ? [240, -76] : [176, -52], th = S.th + (S.charge > .98 ? Math.sin(this.time * 90) * .012 : 0)
    const put = (a: number, m: number, ad = 0) => { const c = Math.cos(a), s = Math.sin(a), dx = -dim[0], dy = -dim[1]; spr(g, t, P.x + dim[0] + dx * c - dy * s, P.y + dim[1] + dx * s + dy * c - lift, a, 1, 1, m, ad) }
    if (S.t < .03) for (const [a, o] of [[.62, .16], [.42, .28], [.22, .42]] as const) put(a, rgba(1, 1, 1, o * (1 - S.t / .034)))
    put(th, WHITE, S.charge > .05 ? rgba(1, .62, .25, S.charge * .35) : 0)
  }
  /** Turuncu topu yukarıdan yere çarptır. */
  dropBall(def: ItemDef) { const e = this.spawn(def, 0, { y: this.top - 40, v: 34 }); e.depthT = 1.1; e.ord = 1e6; return e }
  ballScreen(): { x: number; y: number; r: number } | null { const e = this.ents.find(q => q.def.id === 'top' && !q.leaving); if (!e) return null; const [x, y] = this.toS(e.body.position.x, e.body.position.y + e.depth * DEPTH); return { x, y, r: 27 * this.s } }
  removeSelected() { const e = this.selected && !this.selected.leaving ? this.selected : this.items().pop(); if (e) { this.sweep(e); this.o.snd.fx('supur', .6, 0); this.o.on({ t: 'remove', id: e.def.id }) } return !!e }
  /** Testler için: eşyanın gözle görülen durumunun özeti. */
  sig(e: Ent) { return [e.hp.toFixed(2), e.parts.filter(p => !p.hidden).length, e.cracks.length, e.lat ? e.lat.q.reduce((s, v) => s + Math.abs(v), 0).toFixed(0) : ''].join('|') }
}
export type { Box }
