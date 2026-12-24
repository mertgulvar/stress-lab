/** Bütün sesler burada hesapla üretilir. Dosya yok, telif yok. Saf fonksiyon: test edilebilir. */
type R = () => number
export const rnd = (s: number): R => { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
class Buf {
  d: Float32Array
  constructor(public sr: number, sec: number, public r: R) { this.d = new Float32Array(Math.ceil(sr * sec)) }
  /** sönen sinüs kipleri */
  modes(t0: number, f0: number, ratio: number[], dec: number[], g: number, jit = .03, bend = 0) {
    ratio.forEach((q, k) => { const f = f0 * q * (1 + (this.r() - .5) * jit * 2), D = dec[Math.min(k, dec.length - 1)], a = (g * (1 - k * .13)) / (1 + k * .55) * (.7 + this.r() * .6), s = Math.floor(t0 * this.sr), n = Math.min(this.d.length - s, Math.ceil(D * 6.5 * this.sr)); if (f > this.sr * .45) return; let ph = this.r() * 6.28; for (let i = 0; i < n; i++) { const t = i / this.sr; ph += (6.28318 * f * (1 + bend * Math.exp(-t * 26))) / this.sr; this.d[s + i] += Math.sin(ph) * a * Math.exp(-t / D) * Math.min(1, i / 22) } })
  }
  /** bant geçiren gürültü patlaması */
  noise(t0: number, dur: number, f: number, q: number, g: number, f1 = f, att = .0008, shape = 1) {
    const s = Math.floor(t0 * this.sr), n = Math.min(this.d.length - s, Math.ceil(dur * 5.5 * this.sr)); let lo = 0, bp = 0; for (let i = 0; i < n; i++) { const t = i / this.sr, u = Math.min(1, t / (dur * 2.5)), fc = f * Math.pow(f1 / f, u), w = Math.min(2 * Math.sin(Math.PI * Math.min(.16, fc / this.sr)), .82 * q + .22) /* kararlılık sınırı */, x = this.r() * 2 - 1, hp = x - lo - bp / q; bp += w * hp; lo += w * bp; this.d[s + i] += (bp / Math.sqrt(q)) * g * Math.exp(-Math.pow(t / dur, shape)) * Math.min(1, t / att) }
  }
  grains(t0: number, span: number, n: number, pow: number, fn: (t: number, u: number) => void) { for (let i = 0; i < n; i++) { const u = Math.pow(this.r(), pow); fn(t0 + u * span, u) } }
  done(peak: number) { let m = 0, dc = 0; const d = this.d; for (let i = 0; i < d.length; i++) { const x = d[i]; dc += (x - dc) * .004; d[i] = x - dc; m = Math.max(m, Math.abs(d[i])) } const k = peak / (m || 1), f = Math.min(d.length, 500); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k * 1.15) * .92; for (let i = 0; i < f; i++) d[d.length - 1 - i] *= i / f; return d }
}
type Fn = (b: Buf) => void
const v = (b: Buf, a: number, c: number) => a + (c - a) * b.r()
/** [süre, tepe, üretici] */
export const VOICES: Record<string, [number, number, Fn]> = {
  /* temas */
  'hit.cam': [1.1, .62, b => { b.modes(0, v(b, 1850, 2250), [1, 2.32, 4.25, 5.9], [.34, .2, .11, .06], .8, .012); b.noise(0, .006, 6500, .8, .7) }],
  'hit.seramik': [.5, .75, b => { b.modes(0, v(b, 820, 1000), [1, 2.71, 4.3, 6.9], [.085, .055, .035, .02], .9); b.noise(0, .008, 3600, .9, .9); b.modes(0, 190, [1], [.03], .5) }],
  'hit.plastik': [.35, .8, b => { b.modes(0, v(b, 240, 330), [1, 1.83, 2.9, 4.4], [.05, .034, .022, .014], 1, .05, .25); b.noise(0, .012, 1500, 1, .9) }],
  'hit.ahsap': [.4, .85, b => { b.modes(0, v(b, 185, 250), [1, 2.57, 4.9, 7.3], [.06, .036, .02, .012], 1.1, .04); b.noise(0, .009, 1100, 1, .9) }],
  'hit.karton': [.35, .8, b => { b.modes(0, v(b, 92, 125), [1, 1.7], [.05, .03], 1.2, .05, .4); b.noise(0, .035, 620, .8, 1.1); b.grains(0, .09, 16, 1.4, t => b.noise(t, .003, v(b, 1500, 3800), 1.2, .28)) }],
  'hit.metal': [1.1, .72, b => { b.modes(0, v(b, 330, 440), [1, 1.51, 2.36, 3.17, 4.23, 5.41, 6.8], [.2, .17, .13, .1, .07, .05, .03], .7, .03); b.noise(0, .01, 2600, .8, .9); b.modes(0, 105, [1], [.05], .9, .05, .5) }],
  'hit.kumas': [.4, .75, b => { b.noise(0, .055, 230, .7, 1.4, 120, .004); b.modes(0, v(b, 62, 80), [1], [.055], 1, .05, .5); b.noise(.012, .06, 1600, .6, .16) }],
  'hit.sunger': [.42, .6, b => { b.noise(0, .07, 340, .7, 1.2, 180, .01); b.noise(.03, .09, 1500, .5, .22, 700, .02) }],
  'hit.yiyecek': [.4, .8, b => { b.noise(0, .035, 480, 1.4, 1.3, 260, .002); b.modes(0, v(b, 120, 160), [1], [.04], .9, .05, .8); b.grains(.01, .1, 6, 1.2, t => b.modes(t, v(b, 500, 1100), [1], [.008], .25, .1, -.4)) }],
  'hit.jole': [.7, .8, b => { const f = v(b, 118, 150); b.modes(0, f, [1, 2.02], [.13, .06], 1, .03, .8); b.modes(.09, f * .86, [1], [.1], .6, .03, .5); b.modes(.2, f * .78, [1], [.09], .32, .03, .4); b.noise(0, .02, 800, 1.5, .55, 400) }],
  'hit.lastik': [.4, .8, b => { b.modes(0, v(b, 150, 175), [1, 1.9], [.07, .03], 1, .03, .6); b.noise(0, .01, 900, 1, .4) }],
  'hit.zemin': [.4, .85, b => { b.modes(0, v(b, 66, 78), [1, 1.9], [.07, .035], 1.2, .04, .8); b.noise(0, .02, 420, .8, 1) }],
  'hit.duvar': [.35, .8, b => { b.modes(0, v(b, 130, 160), [1, 2.4], [.05, .02], 1, .04, .4); b.noise(0, .014, 900, .8, .9) }],
  'hit.presk': [.8, .85, b => { b.modes(0, v(b, 128, 142), [1, 2.76, 5.4, 8.9], [.16, .11, .07, .04], .9, .02); b.noise(0, .02, 900, .7, 1); b.modes(0, 55, [1], [.08], 1, .03, .7) }],
  /* kırılma */
  'crack.cam': [1.5, .95, b => { b.noise(0, .035, 5200, .6, 1.5, 7000); b.noise(0, .012, 1700, .8, 1.2); b.grains(0, .34, 46, 2.3, (t, u) => b.modes(t, v(b, 2600, 7800), [1, 1.63, 2.4], [v(b, .02, .09), .03, .02], (1 - u * .75) * .4, .06)); b.modes(0, v(b, 1500, 2000), [1, 2.3], [.1, .06], .5) }],
  'crack.seramik': [1, .95, b => { b.noise(0, .028, 2300, .7, 1.7); b.modes(0, v(b, 520, 640), [1, 2.4, 4.1], [.05, .035, .02], 1); b.grains(.004, .2, 20, 1.9, (t, u) => b.modes(t, v(b, 1200, 3900), [1, 2.2], [v(b, .012, .034), .014], (1 - u * .7) * .55, .08)); b.modes(0, 150, [1], [.04], .8, .02, .6) }],
  'crack.plastik': [.6, .92, b => { b.noise(0, .009, 2600, .7, 1.8); b.modes(0, v(b, 420, 560), [1, 2.1, 3.7], [.03, .02, .012], 1, .06, .3); b.grains(.012, .12, 9, 1.5, t => b.noise(t, .004, v(b, 1800, 4200), 1, .7)) }],
  'crack.ahsap': [.9, .95, b => { b.noise(0, .022, 1300, .8, 1.7); b.modes(0, v(b, 240, 300), [1, 2.4, 4.6], [.045, .028, .016], 1); b.grains(.01, .3, 20, 1.6, (t, u) => { b.noise(t, .0035, v(b, 900, 3200), 1.3, 1 - u * .6); b.modes(t, v(b, 500, 1500), [1], [.009], .4 * (1 - u * .5)) }) }],
  'crack.karton': [.8, .85, b => { b.modes(0, 100, [1], [.05], 1, .05, .5); b.grains(0, .36, 80, 1.3, (t, u) => b.noise(t, v(b, .002, .007), v(b, 900, 4200), 1, (1 - u * .7) * .6)); b.noise(0, .1, 700, .7, .9, 400) }],
  'crack.metal': [1.2, .9, b => { b.modes(0, v(b, 210, 260), [1, 1.6, 2.7, 3.9, 5.7], [.18, .14, .1, .07, .04], .8, .06); b.grains(0, .2, 12, 1.3, (t, u) => b.modes(t, v(b, 500, 2400), [1, 1.7], [.035, .02], (1 - u) * .45, .1)); b.noise(0, .05, 1500, .6, 1.2, 700) }],
  'crack.kumas': [.7, .8, b => { b.grains(0, .3, 90, 1, (t, u) => b.noise(t, .0025, 1500 + u * 2200 + b.r() * 500, 1.3, .7)); b.noise(0, .1, 260, .7, .9) }],
  'crack.sunger': [.6, .7, b => { b.grains(0, .26, 46, 1, t => b.noise(t, .004, v(b, 600, 1700), 1, .6)); b.noise(0, .08, 300, .7, .8, 200, .006) }],
  'crack.yiyecek': [.8, .92, b => { b.noise(0, .06, 900, 1.2, 1.5, 260, .002); b.modes(0, 105, [1], [.06], 1.1, .03, 1.1); b.grains(.02, .28, 22, 1.4, (t, u) => b.modes(t, v(b, 380, 1500), [1], [v(b, .006, .016)], (1 - u) * .5, .1, -.5)); b.noise(.05, .12, 2300, .7, .3, 900, .01) }],
  'crack.jole': [.7, .8, b => { b.modes(0, v(b, 210, 260), [1], [.05], .8, .03, -.45); b.modes(.05, v(b, 120, 140), [1, 2], [.13, .05], 1, .03, .7); b.noise(0, .03, 1100, 1.6, .7, 420) }],
  'crack.lastik': [.3, .7, b => b.modes(0, 160, [1], [.06], 1, .03, .6)],
  /* yere düşen parçalar: fizikteki çarpışma çalar */
  'shard.cam': [.4, .55, b => b.modes(0, v(b, 2900, 6600), [1, 1.71, 2.6], [v(b, .035, .09), .035, .02], 1, .08)],
  'shard.seramik': [.22, .7, b => { b.modes(0, v(b, 1250, 2700), [1, 2.3, 3.8], [.024, .015, .009], 1, .08); b.noise(0, .003, 4000, 1, .7) }],
  'shard.plastik': [.16, .7, b => { b.modes(0, v(b, 700, 1500), [1, 2.2], [.016, .009], 1, .08); b.noise(0, .003, 2600, 1, .8) }],
  'shard.ahsap': [.2, .75, b => { b.modes(0, v(b, 420, 900), [1, 2.6], [.026, .013], 1, .08); b.noise(0, .003, 1500, 1, .6) }],
  'shard.karton': [.2, .5, b => b.noise(0, .018, v(b, 700, 1500), .8, 1)],
  'shard.metal': [.5, .6, b => b.modes(0, v(b, 900, 1900), [1, 1.58, 2.76, 4.1], [.09, .07, .04, .02], 1, .06)],
  'shard.kumas': [.2, .35, b => b.noise(0, .03, 300, .7, 1, 200, .004)],
  'shard.sunger': [.2, .35, b => b.noise(0, .03, 420, .7, 1, 260, .005)],
  'shard.yiyecek': [.2, .6, b => { b.noise(0, .02, 520, 1.3, 1, 280); b.modes(0, 170, [1], [.02], .6, .05, .7) }],
  'shard.jole': [.4, .55, b => { b.modes(0, v(b, 170, 260), [1], [.06], 1, .03, .7); b.modes(.07, v(b, 150, 210), [1], [.05], .5, .03, .5) }],
  'shard.lastik': [.25, .7, b => { b.modes(0, v(b, 190, 260), [1, 2.1], [.04, .02], 1, .04, .5) }],
  /* özel */
  'fx.top': [.45, .85, b => { b.modes(0, v(b, 118, 134), [1, 2.02, 3.1], [.085, .04, .02], 1, .02, .9); b.noise(0, .01, 700, 1, .5) }],
  'fx.boing': [.7, .6, b => { b.modes(0, 190, [1, 2.4], [.12, .06], 1, .02, .9); for (let i = 1; i < 5; i++) b.modes(i * .07, 190 - i * 6, [1], [.05], .4 / i, .02, .4) }],
  'fx.yay': [.7, .7, b => { b.noise(0, .006, 3000, 1, 1); for (let i = 0; i < 9; i++) b.modes(i * .034, 520 + (i % 2) * 90, [1, 2.7], [.03, .015], .7 * (1 - i / 10), .02) }],
  'fx.yirt': [.7, .8, b => b.grains(0, .36, 150, .9, (t, u) => b.noise(t, .002, 1300 + u * 2600 + b.r() * 900, 1.1, .5 + b.r() * .5))],
  'fx.patla': [.5, .95, b => { b.noise(0, .018, 1400, .6, 1.6, 500); b.modes(0, 135, [1], [.05], 1.2, .02, 1.4) }],
  'fx.kes': [.3, .45, b => b.noise(0, .055, 3200, .9, 1, 6200, .02)],
  'fx.ciz': [.3, .4, b => { b.noise(0, .06, 4300, 3, 1, 5200, .008); b.modes(0, v(b, 2500, 3300), [1, 1.3], [.04, .03], .25) }],
  'fx.savur': [.35, .5, b => b.noise(0, .08, 700, 1.2, 1, 1700, .05)],
  'fx.tut': [.12, .4, b => b.modes(0, 420, [1, 2], [.014, .008], 1, .03, .3)],
  'fx.presin': [.5, .45, b => b.noise(0, .12, 380, 1.4, 1, 900, .05)],
  'fx.supur': [.8, .55, b => { b.noise(0, .16, 1500, .6, 1, 3400, .09); b.noise(.22, .1, 2200, .7, .6, 1200, .05) }],
  'fx.tik': [.1, .45, b => { b.modes(0, 780, [1, 2.4], [.012, .006], 1, .01, .3) }],
  'fx.pat': [.2, .7, b => { b.modes(0, v(b, 420, 700), [1], [.022], 1, .03, -.45); b.noise(0, .004, 2600, 1, .8) }],
  'fx.cark': [.08, .4, b => { b.modes(0, 1500, [1, 1.9], [.006, .004], 1, .02); b.noise(0, .002, 4000, 1, .6) }],
  'fx.kagit': [.3, .6, b => b.grains(0, .14, 40, 1.2, (t, u) => b.noise(t, .003, v(b, 1500, 5200), 1, (1 - u * .6) * .8))],
}
export function render(name: string, seed: number, sr: number): Float32Array { const [sec, peak, fn] = VOICES[name], b = new Buf(sr, sec, rnd(seed * 7919 + name.length * 31 + name.charCodeAt(name.length - 1))); fn(b); return b.done(peak) }
