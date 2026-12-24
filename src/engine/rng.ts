/** Tohumlu rastgelelik: aynı tohum aynı kırılmayı verir. */
export class Rng {
  private s: number
  constructor(public seed: number) { this.s = seed >>> 0 }
  f() { let t = (this.s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  r(a: number, b: number) { return a + (b - a) * this.f() }
  i(a: number, b: number) { return Math.floor(this.r(a, b + 1)) }
  s1() { return this.f() < .5 ? -1 : 1 }
  is(p: number) { return this.f() < p }
  pick<T>(a: T[]) { return a[Math.floor(this.f() * a.length)] }
  shuffle<T>(a: T[]) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(this.f() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
}
