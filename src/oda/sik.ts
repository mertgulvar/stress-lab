import { audio, clamp, ez, mix, pan, type Ortam, type Oyuncak, type Pt, type Yap } from './cekirdek'
import { vibrate } from '../state/store'
import { agYap, birim, cikar, hex, kure, m4, nokta, normal, olcek, simitAg, tasi, topla, tornaAg, Uc, yon, zin, type Ag, type Mal, type V3 } from './gl3'
/* Sıkılan her şey aynı yumuşak cisim: kabuktaki noktalar hem kendi yerine hem komşusuna bağlı, içindeki hacim
   sıkışınca başka yerden taşar. Parmaklar gerçek küreler: kabuğu iter. His, aşağıdaki sayılardan gelir. */
interface His {
  bicim: (d: V3) => V3; simit?: boolean; mal: Mal; r?: number
  /** yerine dönme sertliği, sönüm, komşu bağı, iç basınç */ k: number; c: number; kl: number; kp: number
  /** ezik izini hatırlama: dolma hızı ve kaybolma süresi (sn, 0: iz kalmaz, sonsuz: hep kalır) */ iz: number; sure: number
  zip: number; ses: string; bes: string; dip?: number; ek?: 'dugum' | 'su'; cek: number
}
const oval = (x: number, y: number, z: number) => (d: V3): V3 => [d[0] * x, d[1] * y, d[2] * z]
const kub = (x: number, y: number, z: number, p: number) => (d: V3): V3 => { const l = Math.pow(Math.abs(d[0]) ** p + Math.abs(d[1]) ** p + Math.abs(d[2]) ** p, -1 / p); return [d[0] * l * x, d[1] * l * y, d[2] * l * z] }
const cokKure = (s: [number, number, number, number][]) => (d: V3): V3 => { let a = 0; for (const [x, y, z, r] of s) { const b = d[0] * x + d[1] * y + d[2] * z, q = b * b - (x * x + y * y + z * z - r * r); if (q > 0) { const t = b + Math.sqrt(q); a += Math.pow(Math.max(0, t), 9) } } const t = Math.pow(a, 1 / 9); return [d[0] * t, d[1] * t, d[2] * t] }
const S: Record<string, His> = {
  top: { bicim: oval(1, 1, 1), mal: { renk: hex('#f25200'), pur: .55, sss: .35, tip: 1 }, k: 210, c: 5.2, kl: 900, kp: 260, iz: 0, sure: 0, zip: 2.6, ses: 'siktop', bes: 'birak', cek: .75 },
  agli: { bicim: oval(1, 1, 1), mal: { renk: hex('#38e07a'), renk2: hex('#f4f1ff'), pur: .1, sss: .9, tip: 2, a: 1 }, k: 120, c: 7, kl: 700, kp: 330, iz: 1.5, sure: .35, zip: .7, ses: 'jel', bes: 'jelbirak', cek: .6, ek: 'dugum' },
  boncuklu: { bicim: oval(1.02, .96, 1.02), mal: { renk: hex('#8ad4ff'), pur: .08, sss: .7, tip: 3, a: 0 }, k: 95, c: 6, kl: 520, kp: 300, iz: 2, sure: .5, zip: .6, ses: 'boncuk', bes: 'boncuk', cek: .55 },
  hamur: { bicim: oval(1.12, .82, 1.08), mal: { renk: hex('#ff5a93'), pur: .72, sss: .5, tip: 4 }, k: 240, c: 26, kl: 520, kp: 190, iz: 14, sure: Infinity, zip: 0, ses: 'hamur', bes: '', cek: 1.25 },
  jole: { bicim: kub(.86, .82, .86, 7), mal: { renk: hex('#ff3d7f'), renk2: hex('#c4003f'), pur: .05, sss: 1, tip: 6 }, k: 85, c: 1.7, kl: 620, kp: 170, iz: 0, sure: 0, zip: 1.4, ses: 'jel', bes: 'jole', cek: .8 },
  corek: { bicim: d => { const q = oval(1.12, .8, 1.12)(d); if (q[1] < 0) q[1] *= .72; return q }, mal: { renk: hex('#d9822b'), renk2: hex('#ffe2ab'), pur: .4, sss: .5, tip: 5 }, k: 260, c: 30, kl: 700, kp: 45, iz: 30, sure: 1.7, zip: 0, ses: 'hava1', bes: 'hava2', cek: .45 },
  mochi: { bicim: d => { const q = oval(1.08, .82, 1.08)(d); if (q[1] < 0) q[1] *= .8; return q }, mal: { renk: hex('#5fd089'), pur: .8, sss: .8, tip: 7 }, k: 120, c: 13, kl: 420, kp: 150, iz: 6, sure: .55, zip: .2, ses: 'hamur', bes: 'birak', cek: 1.3 },
  donut: { bicim: d => d, simit: true, mal: { renk: hex('#ff6fb4'), pur: .3, sss: .4, tip: 8 }, k: 260, c: 26, kl: 760, kp: 40, iz: 26, sure: 1.1, zip: 0, ses: 'hava1', bes: 'hava2', cek: .4 },
  bulut: { bicim: cokKure([[0, .05, 0, .78], [-.72, -.16, .05, .56], [.74, -.14, 0, .58], [-.3, .42, .02, .54], [.36, .36, 0, .5], [.1, -.12, .4, .56], [0, -.1, -.4, .52]]), mal: { renk: hex('#e9f1ff'), pur: .9, sss: .85, tip: 7 }, r: .96, k: 150, c: 17, kl: 620, kp: 30, iz: 20, sure: 2.6, zip: 0, ses: 'hava1', bes: 'hava2', cek: .5 },
  su: { bicim: d => { const y = d[1], w = 1.05 + .13 * Math.max(0, -y) - .12 * Math.max(0, y); return [d[0] * w, y * .92, d[2] * w] }, mal: { renk: hex('#9be8ff'), renk2: hex('#0a86d8'), pur: .03, sss: 1, tip: 12 }, k: 34, c: .9, kl: 330, kp: 210, iz: 0, sure: 0, zip: 1.1, ses: 'sulu', bes: 'sulu', cek: .9, ek: 'dugum' },
  sunger: { bicim: kub(1.12, .66, .82, 9), mal: { renk: hex('#ffd23f'), pur: .95, sss: .3, tip: 10, a: 1 }, k: 230, c: 24, kl: 800, kp: 6, iz: 22, sure: .8, zip: 0, ses: 'sunger1', bes: 'hava2', cek: .35, ek: 'su' },
  unbalon: { bicim: d => { const y = d[1]; return [d[0] * (1.02 - .1 * y), y * .98, d[2] * (1.02 - .1 * y)] }, mal: { renk: hex('#3a8bff'), pur: .22, sss: .35, tip: 0 }, k: 230, c: 24, kl: 460, kp: 240, iz: 11, sure: 40, zip: 0, ses: 'un', bes: '', cek: .8, ek: 'dugum' },
}
interface Kavra { mod: string; vur: V3; t0: number; s: number; yon: number; dx: number; dy: number; kopya?: Float32Array; hedef?: V3; top: number[]; adim: number; ilk: V3; w?: Float32Array }
export const sik = (ad: string): Yap => (cv, o) => {
  const H = S[ad], u = new Uc(cv, o, '#9a6bf0', '#3c1b86', 2.6), R = H.r ?? 1
  // benzetim ağı
  let P0: Float32Array, F: Uint32Array
  if (H.simit) { const t = simitAg(.78, .42, 56, 26), w = new Map<string, number>(), ps: number[] = [], yeni: number[] = []; for (let i = 0; i < t.pos.length; i += 3) { const k = [t.pos[i], t.pos[i + 1], t.pos[i + 2]].map(v => Math.round(v * 5000)).join(); let q = w.get(k); if (q === undefined) { q = ps.length / 3; w.set(k, q); ps.push(t.pos[i], t.pos[i + 1] * 1.02, t.pos[i + 2]) } yeni.push(q) } P0 = new Float32Array(ps); F = new Uint32Array([...t.idx].map(i => yeni[i])).slice(); const f: number[] = []; for (let i = 0; i < F.length; i += 3) if (F[i] !== F[i + 1] && F[i + 1] !== F[i + 2] && F[i] !== F[i + 2]) f.push(F[i], F[i + 1], F[i + 2]); F = new Uint32Array(f) }
  else { const k = kure(4); P0 = new Float32Array(k.pos.length); for (let i = 0; i < k.pos.length; i += 3) { const q = H.bicim([k.pos[i], k.pos[i + 1], k.pos[i + 2]]); P0[i] = q[0] * R; P0[i + 1] = q[1] * R; P0[i + 2] = q[2] * R } F = new Uint32Array(k.idx) }
  const N = P0.length / 3; let dip = 9; for (let i = 1; i < P0.length; i += 3) dip = Math.min(dip, P0[i]); const alt = -dip; for (let i = 1; i < P0.length; i += 3) P0[i] += alt
  const x = P0.slice(), v = new Float32Array(N * 3), mem = new Float32Array(N * 3), dd = new Float32Array(N * 3), baski = new Float32Array(N), nor = new Float32Array(N * 3)
  const ks: Set<number>[] = Array.from({ length: N }, () => new Set()); for (let i = 0; i < F.length; i += 3) { const [a, b, c] = [F[i], F[i + 1], F[i + 2]]; ks[a].add(b).add(c); ks[b].add(a).add(c); ks[c].add(a).add(b) } const M = 8, kom = new Int32Array(N * M).fill(-1), ksay = new Float32Array(N); ks.forEach((s, i) => { let j = 0; for (const n of s) if (j < M) kom[i * M + j++] = n; ksay[i] = 1 / j })
  // çizim ağı: her kenarın ortasına bir nokta
  const em = new Map<number, number>(), eb: number[] = [], RF: number[] = [], orta = (a: number, b: number) => { const k = a < b ? a * N + b : b * N + a; let i = em.get(k); if (i === undefined) { i = N + eb.length / 2; em.set(k, i); eb.push(a, b) } return i }; for (let i = 0; i < F.length; i += 3) { const [a, b, c] = [F[i], F[i + 1], F[i + 2]], p = orta(a, b), q = orta(b, c), r = orta(c, a); RF.push(a, p, r, b, q, p, c, r, q, p, q, r) } const EB = new Int32Array(eb), NN = N + eb.length / 2
  const res0 = new Float32Array(NN * 3); for (let i = 0; i < N; i++) { res0[i * 3] = P0[i * 3]; res0[i * 3 + 1] = P0[i * 3 + 1] - alt; res0[i * 3 + 2] = P0[i * 3 + 2] } for (let e = 0; e < EB.length; e += 2) for (let k = 0; k < 3; k++) res0[(N + e / 2) * 3 + k] = (res0[EB[e] * 3 + k] + res0[EB[e + 1] * 3 + k]) / 2
  const ag: Ag = { pos: new Float32Array(NN * 3), nor: new Float32Array(NN * 3), res: res0, aux: new Float32Array(NN * 2), idx: new Uint32Array(RF), dinamik: true }
  const hacim = () => { let s = 0; for (let i = 0; i < F.length; i += 3) { const a = F[i] * 3, b = F[i + 1] * 3, c = F[i + 2] * 3; s += x[a] * (x[b + 1] * x[c + 2] - x[b + 2] * x[c + 1]) + x[a + 1] * (x[b + 2] * x[c] - x[b] * x[c + 2]) + x[a + 2] * (x[b] * x[c + 1] - x[b + 1] * x[c]) } return s / 6 }, nrm = () => { const g = { pos: x, nor, idx: F } as Ag; normal(g) }
  nrm(); const V0 = hacim(), kav = new Map<number, Kavra>(), B: V3 = [0, 0, 0], Bv: V3 = [0, 0, 0], egim: V3 = [0, 0, 0]
  // bütün gövdenin yassılması: G ekseni, miktarı ve hızı
  const T0 = P0.slice(); let gs = 0, gv = 0, gx: V3 = [1, 0, 0]
  let mod = 'sik', yaw = 0, yv = 0, cevir = -1, topla1 = 0, toplam = 0, sonSes = 0, hareket = 0, renk = H.mal, ilkSik = 0, damla: { p: V3; v: V3; t: number }[] = [], sulu = 0, golge = 1
  const loop = audio.dongu(ad === 'agli' || ad === 'jole' || ad === 'su' ? 'yas' : ad === 'boncuklu' ? 'boncuk' : ad === 'un' || ad === 'unbalon' ? 'un' : 'surtme')
  const damlaAg = ad === 'sunger' ? agYap(kure(1).pos, kure(1).idx) : null, dugum = H.ek === 'dugum' ? tornaAg([[.02, -.05], [.1, -.02], [.075, .05], [.07, .08], [.15, .16], [.17, .2], [.12, .19], [.02, .1]], 24, false) : null
  const kamera = () => { const dar = clamp(o.h / o.w, .5, 2.2), uz = 5.7 + Math.max(0, dar - 1) * 3.1; u.kam([Math.sin(yaw) * uz * .93, 1.15 + uz * .36, Math.cos(yaw) * uz * .93], [0, alt * .95, 0], 33) }
  const tut = (px: number, py: number): { p: V3; t: number; i: number } | null => { const r = u.isin(px, py); let en = 99, id = -1; for (let i = 0; i < N; i++) { const a = x[i * 3] - r.o[0], b = x[i * 3 + 1] - r.o[1], c = x[i * 3 + 2] - r.o[2], t = a * r.d[0] + b * r.d[1] + c * r.d[2], q = a * a + b * b + c * c - t * t; if (q < .012 && t < en) { en = t; id = i } } return id < 0 ? null : { p: topla(r.o, r.d, en), t: en, i: id } }
  /** parmak küresi kabuğu hep n yönünde iter: nokta kürenin arkasında kalıp dışarı fırlamaz */
  const pr = (c: V3, r: number, n: V3, sert = 1) => { const r2 = r * r; for (let i = 0; i < N; i++) { const j = i * 3, a = x[j] - c[0], b = x[j + 1] - c[1], d = x[j + 2] - c[2], q = a * a + b * b + d * d; if (q > r2 * 6) continue; const al = a * n[0] + b * n[1] + d * n[2], e2 = q - al * al; if (e2 >= r2 || al < -r * 1.9) continue; const h = Math.sqrt(r2 - e2), g = h - al; if (g > -.05) baski[i] = Math.min(1, baski[i] + .09 * (h / r)); if (g > 0) { const k = g * sert * (.35 + .65 * (h / r)); x[j] += n[0] * k; x[j + 1] += n[1] * k; x[j + 2] += n[2] * k; const vn = v[j] * n[0] + v[j + 1] * n[1] + v[j + 2] * n[2]; if (vn < 0) { v[j] -= vn * n[0]; v[j + 1] -= vn * n[1]; v[j + 2] -= vn * n[2] } v[j] *= .9; v[j + 1] *= .9; v[j + 2] *= .9 } } }
  const t: Oyuncak = {
    hz: 120,
    step(dt) {
      const g = o.azalt ? .6 : 1; toplam += dt; let en = 0; ilkSik += dt
      for (let i = 0; i < N; i++) baski[i] *= 1 - dt * 7
      { let hd = 0, en2 = 0; for (const k of kav.values()) if (k.mod !== 'cek') { const m = k.mod === 'sik' ? k.s * .43 : k.s * .15; if (m > hd) { hd = m; en2 = k.mod === 'sik' ? 1 : 2 } } if (en2) { const q: V3 = en2 === 1 ? [u.V[0], 0, u.V[8]] : [u.V[2], 0, u.V[10]]; gx = birim([mix(gx[0], q[0], .2), 0, mix(gx[2], q[2], .2)]) } const yum = H.simit ? .7 : 1, K = kav.size ? 900 : Math.min(520, H.k * 2.1), C = kav.size ? 46 : Math.max(3.4, Math.min(H.c * .8, 40)); gv += ((hd * yum - gs) * K - gv * C) * dt; if (!kav.size && H.sure > .4) gv += (0 - gv) * Math.min(1, dt * (H.sure === Infinity ? 60 : 34 * Math.min(1.6, H.sure))); gs += gv * dt; gs = clamp(gs, -.25, .62)
        const a = 1 - gs, g1 = Math.max(.3, 1 - gs * .9), by = Math.pow(g1, -.36), b = Math.pow(g1, -.64); for (let i = 0; i < N * 3; i += 3) { const X = P0[i], Y = P0[i + 1], Z = P0[i + 2], e = X * gx[0] + Z * gx[2], px = X - e * gx[0], pz = Z - e * gx[2]; T0[i] = px * b + e * a * gx[0]; T0[i + 1] = Y * by; T0[i + 2] = pz * b + e * a * gx[2] } }
      // yaylar
      for (let i = 0; i < N * 3; i++) dd[i] = x[i] - T0[i] - mem[i] - B[i % 3]
      const V1 = hacim(), pb = clamp(V0 / Math.max(.1, V1) - 1, -.6, 1.6) * H.kp, izg = H.iz * dt, izc = H.sure === Infinity ? 0 : dt / Math.max(.01, H.sure), kd = Math.exp(-H.c * dt), yumI = H.iz ? dt * (kav.size ? 13 : H.sure === Infinity ? .5 : 5) : 0
      for (let i = 0; i < N; i++) { const j = i * 3; let a = 0, b = 0, c = 0; for (let q = i * M; q < i * M + M; q++) { const n = kom[q]; if (n < 0) break; const m = n * 3; a += dd[m]; b += dd[m + 1]; c += dd[m + 2] } const w = ksay[i]; if (yumI) { let e = 0, f = 0, g2 = 0; for (let q = i * M; q < i * M + M; q++) { const n = kom[q]; if (n < 0) break; const m = n * 3; e += mem[m]; f += mem[m + 1]; g2 += mem[m + 2] } mem[j] += (e * w - mem[j]) * yumI; mem[j + 1] += (f * w - mem[j + 1]) * yumI; mem[j + 2] += (g2 * w - mem[j + 2]) * yumI } const K = H.k, L = H.kl * 6; v[j] = (v[j] + (-K * dd[j] + L * (a * w - dd[j]) + pb * nor[j]) * dt) * kd; v[j + 1] = (v[j + 1] + (-K * dd[j + 1] + L * (b * w - dd[j + 1]) + pb * nor[j + 1] ) * dt) * kd; v[j + 2] = (v[j + 2] + (-K * dd[j + 2] + L * (c * w - dd[j + 2]) + pb * nor[j + 2]) * dt) * kd }
      for (let i = 0; i < N * 3; i++) x[i] += v[i] * dt
      let cekK = .04; for (const k of kav.values()) if (k.mod === 'cek') cekK = .7
      // iz: ezilen yer hatırlar, yavaşça unutur
      if (H.iz) for (let i = 0; i < N * 3; i++) { const d = x[i] - T0[i] - B[i % 3] - mem[i]; mem[i] += d * Math.min(1, izg * Math.min(1, baski[(i / 3) | 0] * 5 + cekK)); mem[i] -= mem[i] * Math.min(1, izc + (topla1 > 0 ? dt * 7 : 0)) } if (topla1 > 0) topla1 -= dt
      // gövde: bırakınca hafifçe zıplar
      Bv[1] -= 17 * dt; Bv[0] += (egim[0] - B[0]) * 130 * dt - Bv[0] * 13 * dt; Bv[2] += (egim[2] - B[2]) * 130 * dt - Bv[2] * 13 * dt; for (let k = 0; k < 3; k++) B[k] += Bv[k] * dt; if (B[1] < 0) { if (Bv[1] < -1.2) { audio.fx(H.bes || H.ses, .35, 0, 1.1); for (let i = 0; i < N; i++) v[i * 3 + 1] += Bv[1] * .5 * (P0[i * 3 + 1] / alt) } B[1] = 0; Bv[1] = Bv[1] < -1.6 ? -Bv[1] * .32 : 0 }
      egim[0] *= 1 - dt * 6; egim[2] *= 1 - dt * 6
      // parmaklar
      const sag: V3 = [u.V[0], u.V[4], u.V[8]], on: V3 = [u.V[2], u.V[6], u.V[10]], cokP = [...kav.values()].filter(k => k.mod !== 'cek').length > 1
      for (const [id, k] of kav) { const p = o.pts.get(id); if (!p) continue; const yas = toplam - k.t0
        if (k.mod === 'cek') { const r = u.isin(p.x, p.y), T = nokta(cikar(k.vur, r.o), on) / nokta(r.d, on), h = topla(r.o, r.d, T); let dl = cikar(h, k.ilk); const l = Math.hypot(...dl), mx = H.cek * 1.5, nl = mx * Math.tanh(l / mx); if (l > .001) dl = dl.map(q => (q / l) * nl) as V3; k.s = nl / mx; const w = k.w!, ko = k.kopya!; for (let i = 0; i < N; i++) if (w[i] > .02) { const j = i * 3, m = w[i] * .22; for (let q = 0; q < 3; q++) { const hd = ko[j + q] + dl[q] * w[i]; x[j + q] += (hd - x[j + q]) * m; v[j + q] *= 1 - m * .7 } } en = Math.max(en, k.s) }
        else if (k.mod === 'parmak' || cokP) { const r = u.isin(p.x, p.y), h = tut0(p.x, p.y), T = h === null ? k.top[0] : h + k.top[1]; k.top[0] += (T - k.top[0]) * .2; const der = (.3 * ez(Math.min(1, yas / .12)) + .32 * (1 - Math.exp(-yas * 1.6))) * R; k.s = der / R; const c = topla(r.o, r.d, k.top[0] + der - .34); c[1] = Math.max(.3, c[1]); pr(c, .36, r.d, .5); en = Math.max(en, k.s) }
        else { // avuç: dört parmak bir yanda, başparmak öbür yanda
          const hd = mix(.72, 1, 1 - Math.exp(-Math.max(0, yas - .12) * 1.1)) * ez(Math.min(1, yas / .15)); k.s += (hd - k.s) * Math.min(1, dt * 26); const tt = yas > .5 ? Math.sin(toplam * 31) * .006 : 0, ge = (H.simit ? 1.16 : 1.0) * (1 - Math.max(0, gs)), a = (ge + .36 - ez(k.s) * (H.simit ? .1 : .2) * (1 + .5 * k.s) + tt) * R; k.dx += ((p.x - p.x0) * .0032 - k.dx) * dt * 14; k.dy += ((p.y - p.y0) * .0032 - k.dy) * dt * 14; egim[0] = sag[0] * clamp(k.dx, -.5, .5); egim[2] = sag[2] * clamp(k.dx, -.5, .5); const m: V3 = [B[0], alt * (1 + gs * .3) + B[1] - clamp(k.dy, -.2, .35), B[2]], ya = k.yon, dn = clamp(k.dy * 1.2, -.6, .6)
          for (let i = 0; i < 4; i++) { const y = (i - 1.5) * .42 * R * (H.bicim === S.sunger.bicim ? .6 : .95), ax = (a - Math.abs(i - 1.5) * .045) * ya, c = topla(topla(m, sag, ax), on, .12 + .06 * i); c[1] = Math.max(.24, c[1] + y + dn * ya * .3); pr(c, .36 * R, topla([0, 0, 0], sag, -ya), .4) } const c = topla(topla(m, sag, -(a - .04) * ya), on, .3); c[1] = Math.max(.34, c[1] + .1 * R - dn * ya * .3); pr(c, .46 * R, topla([0, 0, 0], sag, ya), .4); en = Math.max(en, k.s)
        }
        const ad1 = Math.floor(k.s * 6); if (ad1 > k.adim) { k.adim = ad1; vibrate(5 + ad1) } }
      for (let i = 0; i < N; i++) { const j = i * 3 + 1; if (x[j] < .004) { x[j] = .004; if (v[j] < 0) v[j] = 0; v[j - 1] *= .93; v[j + 1] *= .93 } }
      let h2 = 0; for (let i = 0; i < N * 3; i += 21) h2 += Math.abs(v[i]); hareket += (h2 / (N / 7) - hareket) * .1; if (toplam - sonSes > .05) { sonSes = toplam; loop.ayar(clamp((hareket - .08) * (kav.size ? 1.1 : .35), 0, .55), .75 + clamp(hareket, 0, 1.4) * .4 + en * .25) }
      if (ad === 'sunger') { sulu += ((en > .45 ? 1 : 0) - sulu) * dt * 4; if (en > .5 && damla.length < 70 && o.rng.is(.4)) { const i = o.rng.i(0, N - 1), q: V3 = [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]]; damla.push({ p: q, v: [nor[i * 3] * 1.1, .3, nor[i * 3 + 2] * 1.1], t: 0 }); if (o.rng.is(.2)) audio.fx('damla', .25, 0, o.rng.r(.8, 1.3)) } for (const d of damla) { d.t += dt; d.v[1] -= 9 * dt; d.p = topla(d.p, d.v, dt); if (d.p[1] < .02) { d.p[1] = .02; d.v = [0, 0, 0] } } damla = damla.filter(d => d.t < 1.5) }
      yaw += yv * dt; yv *= Math.exp(-dt * 2.4); void g
    },
    ciz(_, dt) {
      nrm(); kamera(); const A = ag.pos, C = ag.nor, X = ag.aux; A.set(x); C.set(nor); for (let i = 0; i < N; i++) X[i * 2] = baski[i]
      for (let e = 0, q = N; e < EB.length; e += 2, q++) { const a = EB[e] * 3, b = EB[e + 1] * 3, c = q * 3; const mx = (x[a] + x[b]) / 2, my = (x[a + 1] + x[b + 1]) / 2, mz = (x[a + 2] + x[b + 2]) / 2, da = (mx - x[a]) * nor[a] + (my - x[a + 1]) * nor[a + 1] + (mz - x[a + 2]) * nor[a + 2], db = (mx - x[b]) * nor[b] + (my - x[b + 1]) * nor[b + 1] + (mz - x[b + 2]) * nor[b + 2]; for (let k = 0; k < 3; k++) { const m = k === 0 ? mx : k === 1 ? my : mz; A[c + k] = m - (da * nor[a + k] + db * nor[b + k]) * .37; C[c + k] = nor[a + k] + nor[b + k] } X[q * 2] = (baski[EB[e]] + baski[EB[e + 1]]) / 2 }
      if (ad === 'agli') renk = { ...H.mal, b: Math.max(0, gs) }
      if (ad === 'sunger') renk = { ...H.mal, a: .35 + .65 * sulu }
      u.ciz(ag, m4(), renk); if (dugum) { let en = 0; for (let i = 0; i < N; i++) if (P0[i * 3 + 1] > P0[en * 3 + 1]) en = i; const j = en * 3; u.ciz(dugum, zin(tasi(x[j], x[j + 1] + .03, x[j + 2]), olcek(.85)), { ...renk, tip: 0, pur: .3, sss: .4, renk: ad === 'su' ? hex('#48b9f2') : ad === 'agli' ? hex('#f4f1ff') : renk.renk }) } if (damlaAg) for (const d of damla) u.ciz(damlaAg, zin(tasi(...d.p), olcek(.04, d.v[1] ? .055 : .012, .04)), { renk: hex('#a8d8ff'), pur: .05, sss: 1 })
      let ya = 0; for (let i = 0; i < N; i += 5) if (x[i * 3 + 1] < .25) ya = Math.max(ya, Math.hypot(x[i * 3], x[i * 3 + 2])); golge += (Math.max(.5, ya) - golge) * .3; u.lekeler = [[B[0], B[2], golge * 1.12, .85 * Math.max(.2, 1 - B[1] * 1.4)]]; u.bitir(dt)
    },
    bas(p) { const h = tut(p.x, p.y); if (!h) { cevir = p.id; return } const k: Kavra = { mod, vur: h.p, ilk: h.p, t0: toplam, s: 0, yon: p.x < o.w / 2 ? 1 : -1, dx: 0, dy: 0, top: [h.t, h.t - (tut0(p.x, p.y) ?? h.t)], adim: 0 }; if (mod === 'cek') { k.kopya = x.slice(); const w = (k.w = new Float32Array(N)); for (let i = 0; i < N; i++) { const a = x[i * 3] - h.p[0], b = x[i * 3 + 1] - h.p[1], c = x[i * 3 + 2] - h.p[2]; w[i] = Math.exp(-(a * a + b * b + c * c) / .34) } } kav.set(p.id, k); ilkSik = 0; audio.fx(H.ses, .8, pan(o, p.x), o.rng.r(.92, 1.08)); vibrate(8); o.say('sikma') },
    gez(p) { if (p.id === cevir) { yaw -= (p.x - p.px) * .007; yv = -p.vx * .007 } },
    birak(p) { if (p.id === cevir) cevir = -1; const k = kav.get(p.id); if (!k) return; kav.delete(p.id); if (H.bes) audio.fx(H.bes, .3 + k.s * .6, pan(o, p.x), o.rng.r(.94, 1.08)); if (H.sure === Infinity && k.mod !== 'cek') { for (let i = 0; i < N * 3; i++) mem[i] += T0[i] - P0[i]; gs = 0; gv = 0 } if (!o.azalt && H.zip && k.mod !== 'cek') Bv[1] += H.zip * k.s; vibrate(6) },
    ayar(id, d) { if (id === 'mod') mod = d as string; if (id === 'topla') { topla1 = .8; audio.fx('savur', .3, 0) } if (id === 'renk') { const c = d as string; renk = { ...H.mal, renk: hex(c) }; H.mal = renk } if (id === 'ton') { renk = { ...H.mal, a: +(d as number) }; H.mal = renk } },
    gelis() { Bv[1] = 0; for (let i = 0; i < N; i++) v[i * 3 + 1] -= 5.5 * (P0[i * 3 + 1] / alt); audio.fx(H.ses, .7, 0) },
    kapat() { loop.dur() },
  }
  const tut0 = (px: number, py: number): number | null => { const r = u.isin(px, py); let en = 99; for (let i = 0; i < N; i++) { const a = T0[i * 3] + B[0] - r.o[0], b = T0[i * 3 + 1] + B[1] - r.o[1], c = T0[i * 3 + 2] + B[2] - r.o[2], q = a * r.d[0] + b * r.d[1] + c * r.d[2]; if (a * a + b * b + c * c - q * q < .012 && q < en) en = q } return en > 90 ? null : en }
  void yon; void birim; kamera(); return t
}
export type { Ortam, Pt }
