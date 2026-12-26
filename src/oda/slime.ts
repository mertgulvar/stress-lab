import { clamp } from './cekirdek'
import { type V3 } from './gl3'
/* Lav lambası: yüzlerce damla birbirini çeker, çok yaklaşınca iter. Çekince incelir, kopar; değince kendiliğinden birleşir. */
export interface Akar { h: number; k: number; kn: number; r0: number; visk: number; surt: number }
export class Damlalar {
  x: Float32Array; y: Float32Array; vx: Float32Array; vy: Float32Array; ox: Float32Array; oy: Float32Array; ro: Float32Array; ren: Float32Array; n = 0; private bas = new Int32Array(4096); private son: Int32Array; A = new Int32Array(40000); B = new Int32Array(40000); Q = new Float32Array(40000); cift = 0
  constructor(public max: number, public a: Akar) { const f = () => new Float32Array(max); this.x = f(); this.y = f(); this.vx = f(); this.vy = f(); this.ox = f(); this.oy = f(); this.ro = f(); this.ren = new Float32Array(max * 3); this.son = new Int32Array(max) }
  ekle(x: number, y: number, c: V3) { if (this.n >= this.max) return; const i = this.n++; this.x[i] = this.ox[i] = x; this.y[i] = this.oy[i] = y; this.vx[i] = this.vy[i] = 0; this.ren.set(c, i * 3) }
  /** kuvvet: hıza eklenir. carp: konumu sınırlar */
  step(dt: number, kuvvet: (i: number, dt: number) => void, carp: (i: number) => void) {
    const { x, y, vx, vy, ox, oy, ro, ren, A, B, Q, n } = this, { h, k, kn, r0, visk, surt } = this.a, ih = 1 / h
    const cift = () => { const b = this.bas; b.fill(-1); let c = 0; for (let i = 0; i < n; i++) { const gx = Math.floor(x[i] * ih) + 512, gy = Math.floor(y[i] * ih) + 512; for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { let j = b[((gx + q) * 73 + (gy + w) * 1511) & 4095]; while (j >= 0) { const dx = x[j] - x[i], dy = y[j] - y[i], d = dx * dx + dy * dy; if (d < h * h && c < 40000) { A[c] = i; B[c] = j; Q[c++] = Math.sqrt(d) * ih } j = this.son[j] } } const g = (gx * 73 + gy * 1511) & 4095; this.son[i] = b[g]; b[g] = i } this.cift = c }
    cift(); const C = this.cift
    for (let c = 0; c < C; c++) { const i = A[c], j = B[c], q = Q[c], w = Math.min(.48, visk * (1 - q) * dt), dx = (vx[j] - vx[i]) * w, dy = (vy[j] - vy[i]) * w; vx[i] += dx; vy[i] += dy; vx[j] -= dx; vy[j] -= dy; const m = .16 * dt * (1 - q); for (let e = 0; e < 3; e++) { const d = (ren[j * 3 + e] - ren[i * 3 + e]) * m; ren[i * 3 + e] += d; ren[j * 3 + e] -= d } }
    const ks = Math.exp(-surt * dt); for (let i = 0; i < n; i++) { kuvvet(i, dt); vx[i] *= ks; vy[i] *= ks; ox[i] = x[i]; oy[i] = y[i]; x[i] += vx[i] * dt; y[i] += vy[i] * dt; ro[i] = 0 }
    const nr = this.ox2; nr.fill(0, 0, n); for (let c = 0; c < C; c++) { const i = A[c], j = B[c], q = Math.min(1, Math.hypot(x[j] - x[i], y[j] - y[i]) * ih); Q[c] = q; const w = 1 - q; ro[i] += w * w; ro[j] += w * w; nr[i] += w * w * w; nr[j] += w * w * w }
    for (let c = 0; c < C; c++) { const i = A[c], j = B[c], q = Q[c]; if (q >= 1) continue; const w = 1 - q, P = k * (ro[i] + ro[j] - 2 * r0) * .5, Pn = kn * (nr[i] + nr[j]) * .5; let D = dt * dt * (P * w + Pn * w * w); D = clamp(D, -.1 * h, .12 * h); const dx = x[j] - x[i], dy = y[j] - y[i], l = Math.hypot(dx, dy) || 1e-4, X = (dx / l) * D * .5, Y = (dy / l) * D * .5; x[i] -= X; y[i] -= Y; x[j] += X; y[j] += Y }
    for (let i = 0; i < n; i++) { carp(i); const mv = h * .55 / dt; vx[i] = clamp((x[i] - ox[i]) / dt, -mv, mv); vy[i] = clamp((y[i] - oy[i]) / dt, -mv, mv) }
  }
  private ox2 = new Float32Array(2000)
}
export const LEKE_FS = `in vec2 Q;in vec4 C;in vec4 A;void main(){float d=dot(Q,Q);if(d>1.)discard;float w=(1.-d);w=w*w*w;o=vec4(C.rgb*w,w);}`
