import type { Box } from './geom'
/** Eşyanın üstüne gerilen ağ. Esneme, göçme, kabarma, buruşma hepsi buradan çıkar. */
export interface Soft {
  /** geri dönüş sertliği, sönüm, komşu bağı */
  k: number; c: number; cp: number
  /** gövde hızlanınca ağın geride kalması */
  lag: number
  /** kalıcı ezilme payı 0..1 */
  plastic: number
  /** tek vuruşta itme miktarı */
  give: number
  /** preste kalan en küçük yükseklik oranı */
  squash: number
}
export class Lattice {
  nx: number; ny: number; sx: number; sy: number; n: number
  d: Float32Array; v: Float32Array; q: Float32Array; z: Float32Array; sh: Float32Array
  awake = 1
  constructor(public b: Box, public cell: number) {
    this.nx = Math.max(2, Math.min(18, Math.round(b.w / cell))) + 1; this.ny = Math.max(2, Math.min(18, Math.round(b.h / cell))) + 1
    this.sx = b.w / (this.nx - 1); this.sy = b.h / (this.ny - 1); this.n = this.nx * this.ny
    this.d = new Float32Array(this.n * 2); this.v = new Float32Array(this.n * 2); this.q = new Float32Array(this.n * 2); this.z = new Float32Array(this.n); this.sh = new Float32Array(this.n)
  }
  X(i: number) { return this.b.x + (i % this.nx) * this.sx }
  Y(i: number) { return this.b.y + ((i / this.nx) | 0) * this.sy }
  /** px,py'ye gauss ağırlıklı itme; yanlara taşma da eklenir. */
  push(px: number, py: number, dx: number, dy: number, sig: number, plastic: number, bulge = .35) {
    const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s2 = 1 / (2 * sig * sig)
    for (let i = 0; i < this.n; i++) {
      const rx = this.X(i) - px, ry = this.Y(i) - py, g = Math.exp(-(rx * rx + ry * ry) * s2), side = rx * -uy + ry * ux
      const b = bulge * L * g * Math.max(-1, Math.min(1, side / sig)), ox = dx * g - uy * b, oy = dy * g + ux * b
      this.d[i * 2] += ox; this.d[i * 2 + 1] += oy; this.q[i * 2] += ox * plastic; this.q[i * 2 + 1] += oy * plastic
    }
    this.limit(); this.awake = 1
  }
  /** Yüzeyde derinlik (yalnız ışık değişir): göçük, iz. */
  dent(px: number, py: number, dep: number, sig: number) {
    const s2 = 1 / (2 * sig * sig)
    for (let i = 0; i < this.n; i++) { const rx = this.X(i) - px, ry = this.Y(i) - py, r2 = rx * rx + ry * ry; this.z[i] += dep * (Math.exp(-r2 * s2) - .35 * Math.exp(-r2 * s2 * .3)) }
    this.awake = 1
  }
  limit() {
    const mx = this.b.w * .46, my = this.b.h * .8, q = this.q, d = this.d
    for (let i = 0; i < this.n; i++) { const a = i * 2; q[a] = Math.max(-mx, Math.min(mx, q[a])); q[a + 1] = Math.max(-my, Math.min(my, q[a + 1])); d[a] = Math.max(-mx, Math.min(mx, d[a])); d[a + 1] = Math.max(-my, Math.min(my, d[a + 1])) }
  }
  step(dt: number, s: Soft, ax: number, ay: number, hold: Float32Array | null) {
    if (!this.awake && Math.abs(ax) + Math.abs(ay) < 60) return
    const { nx, ny, n, d, v, q } = this; let e = 0
    for (let i = 0; i < n; i++) {
      const cx = i % nx, cy = (i / nx) | 0, w = hold ? hold[i] : 1
      for (let c = 0; c < 2; c++) {
        const a = i * 2 + c, u = d[a] - q[a]; let l = 0
        if (cx) l += d[a - 2] - q[a - 2] - u; if (cx < nx - 1) l += d[a + 2] - q[a + 2] - u
        if (cy) l += d[a - nx * 2] - q[a - nx * 2] - u; if (cy < ny - 1) l += d[a + nx * 2] - q[a + nx * 2] - u
        v[a] += (-s.k * u + s.cp * l - (c ? ay : ax) * s.lag) * dt; v[a] *= Math.max(0, 1 - s.c * dt); v[a] *= w
      }
    }
    for (let a = 0; a < n * 2; a++) { d[a] += v[a] * dt; e += Math.abs(v[a]) + Math.abs(d[a] - q[a]) }
    this.awake = e / n > .06 ? 1 : 0
  }
  /** Yerel noktanın sapması. */
  at(x: number, y: number, o: Float32Array, src = this.d) {
    const fx = Math.max(0, Math.min(this.nx - 1.001, (x - this.b.x) / this.sx)), fy = Math.max(0, Math.min(this.ny - 1.001, (y - this.b.y) / this.sy)), ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy, i = iy * this.nx + ix, j = i + this.nx
    const a = (1 - tx) * (1 - ty), b = tx * (1 - ty), c = (1 - tx) * ty, e = tx * ty
    o[0] = src[i * 2] * a + src[i * 2 + 2] * b + src[j * 2] * c + src[j * 2 + 2] * e
    o[1] = src[i * 2 + 1] * a + src[i * 2 + 3] * b + src[j * 2 + 1] * c + src[j * 2 + 3] * e
    o[2] = this.sh[i] * a + this.sh[i + 1] * b + this.sh[j] * c + this.sh[j + 1] * e
    o[3] = this.z[i] * a + this.z[i + 1] * b + this.z[j] * c + this.z[j + 1] * e
  }
  /** Işık sol üstten. Eğim ve sıkışmadan gölge hesapla. */
  shade(ang: number, str: number) {
    const { nx, ny, n, z, d, sh } = this, lx = Math.cos(-ang) * -.6 - Math.sin(-ang) * -.8, ly = Math.sin(-ang) * -.6 + Math.cos(-ang) * -.8
    for (let i = 0; i < n; i++) {
      const cx = i % nx, cy = (i / nx) | 0, l = cx ? i - 1 : i, r = cx < nx - 1 ? i + 1 : i, u = cy ? i - nx : i, b = cy < ny - 1 ? i + nx : i
      const gx = (z[r] - z[l]) / ((r - l || 1) * this.sx), gy = (z[b] - z[u]) / (((b - u) / nx || 1) * this.sy)
      const fold = (d[b * 2] - d[u * 2]) / (((b - u) / nx || 1) * this.sy)
      sh[i] = Math.max(-.46, Math.min(.42, (gx * lx + gy * ly) * str + fold * -.32))
    }
  }
  wake() { this.awake = 1 }
}
