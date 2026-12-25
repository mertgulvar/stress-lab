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
  'hit.kagit': [.25, .6, b => { b.noise(0, .02, 1500, .8, 1); b.grains(0, .09, 22, 1.3, t => b.noise(t, .003, v(b, 2200, 5600), 1.1, .4)) }],
  'hit.kopuk': [.25, .6, b => { b.noise(0, .014, 900, 1, 1.1); b.modes(0, v(b, 260, 330), [1], [.018], .6); b.grains(.01, .06, 8, 1, t => b.noise(t, .003, v(b, 1800, 3600), 2, .4)) }],
  'hit.tas': [.35, .9, b => { b.modes(0, v(b, 300, 380), [1, 2.3, 4.4], [.03, .02, .012], 1, .05); b.noise(0, .012, 1600, .7, 1.1); b.modes(0, 82, [1], [.045], 1.1, .03, .5) }],
  'hit.buz': [.4, .7, b => { b.modes(0, v(b, 1500, 1900), [1, 2.1, 3.9], [.04, .025, .014], .9, .05); b.noise(0, .006, 5000, .9, .8); b.modes(0, 240, [1], [.02], .5) }],
  'hit.sabun': [.25, .75, b => { b.modes(0, v(b, 230, 280), [1, 2.1], [.024, .014], 1, .04); b.noise(0, .012, 700, .9, .8) }],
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
  'crack.kagit': [.6, .75, b => b.grains(0, .3, 120, 1.05, (t, u) => b.noise(t, .0022, 2000 + u * 2400 + b.r() * 900, 1.1, .5 + b.r() * .5))],
  'crack.kopuk': [.6, .8, b => { b.noise(0, .02, 1300, .8, 1.3); b.grains(0, .24, 40, 1.3, (t, u) => b.noise(t, .003, v(b, 1400, 4200), 2.4, (1 - u * .6) * .7)) }],
  'crack.tas': [.9, .95, b => { b.noise(0, .035, 1100, .6, 1.6, 600); b.modes(0, v(b, 210, 260), [1, 2.4, 4], [.05, .03, .02], 1); b.grains(.01, .3, 26, 1.6, (t, u) => b.noise(t, .006, v(b, 700, 2600), 1.1, (1 - u * .7) * .8)); b.modes(0, 64, [1], [.07], 1.1, .03, .6) }],
  'crack.buz': [1, .92, b => { b.noise(0, .02, 3400, .7, 1.4); b.grains(0, .26, 26, 1.8, (t, u) => b.modes(t, v(b, 1300, 4600), [1, 1.9], [v(b, .014, .04), .015], (1 - u * .7) * .5, .08)); b.modes(0, 420, [1, 2.3], [.05, .03], .8) }],
  'crack.sabun': [.5, .8, b => { b.noise(0, .025, 900, .8, 1.3); b.modes(0, 300, [1, 1.9], [.03, .02], .9); b.grains(.01, .12, 9, 1.4, t => b.noise(t, .004, v(b, 900, 2200), 1.2, .5)) }],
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
  'shard.kagit': [.2, .3, b => b.noise(0, .02, v(b, 1500, 2800), .8, 1, 1200, .004)],
  'shard.kopuk': [.14, .4, b => { b.modes(0, v(b, 420, 760), [1], [.012], 1); b.noise(0, .004, 2200, 1.4, .6) }],
  'shard.tas': [.24, .75, b => { b.modes(0, v(b, 520, 980), [1, 2.4], [.022, .012], 1, .08); b.noise(0, .006, 1700, .9, .9) }],
  'shard.buz': [.24, .6, b => b.modes(0, v(b, 1700, 3200), [1, 1.8, 2.9], [.03, .02, .012], 1, .08)],
  'shard.sabun': [.16, .55, b => b.modes(0, v(b, 330, 520), [1, 2], [.018, .01], 1, .06)],
  /* özel */
  'fx.vik': [.5, .7, b => { const n = b.d.length; let ph = 0; for (let i = 0; i < n * .8; i++) { const t = i / b.sr, f = 900 + 650 * Math.sin(Math.min(1, t / .2) * 3.1) + 60 * Math.sin(t * 90); ph += (6.283 * f) / b.sr; b.d[i] += (Math.sin(ph) + .5 * Math.sin(ph * 2) + .25 * Math.sin(ph * 3)) * Math.min(1, t / .012) * Math.exp(-Math.max(0, t - .14) * 16) * (.8 + .2 * b.r()) } }],
  'fx.tiktak': [.1, .6, b => { b.modes(0, 2300, [1, 1.7, 2.6], [.009, .006, .004], 1, .01); b.modes(0, 520, [1], [.01], .5) }],
  'fx.radyo': [.6, .5, b => { b.noise(0, .3, 1900, .5, .8, v(b, 900, 3600), .01, 3); const f = v(b, 380, 900); b.grains(0, .4, 14, 1, t => b.modes(t, f * v(b, .7, 1.5), [1, 2], [.03, .02], .35)); b.grains(0, .4, 30, 1, t => b.noise(t, .003, v(b, 1500, 6000), 1, .7)) }],
  'fx.cetvel': [.9, .75, b => { const f = v(b, 82, 104); for (let i = 0; i < 17; i++) { const t = i * (.021 + i * .0009) * 1.6; b.modes(t, f * 2.4 * (1 + i * .02), [1, 2.2], [.016, .009], Math.exp(-i * .16), .01) } b.modes(0, f, [1, 2], [.2, .1], .8, .01) }],
  'fx.hava': [1, .5, b => { b.noise(0, .42, 2600, 1.1, 1, 1100, .02, 2); b.noise(0, .4, 700, 1.6, .5, 300, .03, 2) }],
  'fx.sprey': [.16, .35, b => b.noise(0, .07, 5200, .7, 1, 4600, .012, 2)],
  'fx.gulle': [.3, .75, b => { b.modes(0, 150, [1], [.035], 1.2, .02, 1.3); b.noise(0, .016, 1100, .8, .9, 500) }],
  'fx.sapan': [.5, .75, b => { b.modes(0, 235, [1, 2, 3.1], [.08, .05, .03], 1, .01, .35); b.noise(0, .008, 1800, .9, .9) }],
  'fx.gerin': [.16, .3, b => b.grains(0, .08, 9, 1, t => b.modes(t, v(b, 380, 520), [1, 2.4], [.01, .006], .7, .04, .2))],
  'fx.gicir': [.3, .4, b => { let ph = 0; const f0 = v(b, 1500, 2100); for (let i = 0; i < b.sr * .16; i++) { const t = i / b.sr; ph += (6.283 * f0 * (1 + .16 * Math.sin(t * 150) + t * .8)) / b.sr; const p = ph % 6.283; b.d[i] += (p / 3.1416 - 1) * .6 * Math.min(1, t / .01) * Math.max(0, 1 - t / .16) } }],
  'fx.kay': [.4, .5, b => { b.noise(0, .1, 900, 2.4, 1, 2600, .02); b.modes(.02, 420, [1], [.06], .6, .02, -.5) }],
  'fx.karpuz': [.5, .9, b => { b.modes(0, v(b, 118, 138), [1, 2.2], [.085, .03], 1.2, .02, .35); b.noise(0, .012, 520, .9, .7) }],
  'fx.kirt': [.3, .9, b => { b.noise(0, .012, 3000, .7, 1.7); b.modes(0, 720, [1, 2.1, 3.3], [.014, .01, .007], 1, .06); b.grains(.006, .06, 9, 1.4, t => b.noise(t, .003, v(b, 1800, 5000), 1, .8)) }],
  'fx.halka': [.4, .8, b => { b.noise(0, .005, 4200, .8, 1.2); b.modes(0, 1250, [1, 1.7, 2.9], [.05, .03, .02], .9, .02); b.modes(.012, 980, [1, 1.9], [.05, .03], .7, .02) }],
  'fx.davul': [.7, .95, b => { b.modes(0, 108, [1, 1.59, 2.14, 2.65], [.15, .09, .06, .04], 1.3, .01, .7); b.noise(0, .02, 900, .7, .8) }],
  'fx.davulbogu': [.3, .7, b => { b.modes(0, 84, [1, 1.4], [.03, .02], 1.2, .04, .4); b.noise(0, .05, 380, .7, .8); b.grains(0, .08, 10, 1, t => b.noise(t, .004, 1500, 1, .3)) }],
  'fx.tarak': [.5, .6, b => { for (let i = 0; i < 13; i++) b.modes(i * .021, 900 + i * 95, [1, 2.6], [.02, .01], .8, .01) }],
  'fx.su': [.8, .75, b => { b.noise(0, .12, 1300, .6, 1.2, 500, .006); b.grains(.03, .45, 24, 1.3, (t, u) => b.modes(t, v(b, 500, 1700), [1], [v(b, .008, .02)], (1 - u * .7) * .5, .05, -.45)) }],
  'fx.kopur': [.7, .45, b => { b.noise(0, .22, 5200, .7, .5, 6200, .02, 2); b.grains(0, .5, 60, 1, t => b.noise(t, .0016, v(b, 2600, 7000), 1.6, .8)) }],
  'fx.bip': [.3, .5, b => { b.modes(0, v(b, 700, 1500), [1, 3], [.05, .03], 1, .001); b.modes(.07, v(b, 300, 900), [1, 3], [.05, .03], .8, .001) }],
  'fx.zurna': [.3, .5, b => b.modes(0, 1700, [1, 1.5, 2.76], [.12, .09, .05], 1, .01)],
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
  /* oyuncak odaları */
  'fx.siktop': [.35, .6, b => { b.noise(0, .07, 420, .9, 1, 240, .012); b.modes(0, v(b, 96, 112), [1, 2], [.07, .03], .8, .02, -.35); b.grains(.01, .12, 9, 1, t => b.modes(t, v(b, 300, 460), [1], [.008], .25, .05, .2)) }],
  'fx.birak': [.4, .6, b => { b.modes(0, v(b, 120, 140), [1, 2.05], [.07, .03], 1, .02, -.3); b.noise(0, .05, 700, .8, .5, 1300, .01) }],
  'fx.jel': [.5, .7, b => { b.noise(0, .06, 700, 1.7, 1, 330, .008); for (let i = 0; i < 6; i++) b.modes(.01 + i * v(b, .018, .034), v(b, 170, 420), [1, 1.9], [v(b, .016, .034), .01], .8, .05, i % 2 ? -.5 : .5) }],
  'fx.jelbirak': [.5, .65, b => { b.modes(0, 190, [1], [.05], .9, .03, -.55); b.modes(.06, 260, [1], [.03], .6, .05, -.5); b.noise(0, .05, 950, 1.8, .7, 1500, .01) }],
  'fx.jole': [.8, .7, b => { for (let i = 0; i < 5; i++) b.modes(i * .085, 150 - i * 7, [1, 2.02], [.07, .03], 1 / (1 + i * .75), .02, i ? .3 : .7) }],
  'fx.boncuk': [.4, .6, b => { b.grains(0, .24, 34, 1.1, t => b.modes(t, v(b, 900, 2300), [1, 2.1], [v(b, .004, .009), .004], .6, .08)); b.noise(0, .06, 500, .9, .5, 300, .01) }],
  'fx.hamur': [.4, .6, b => { b.noise(0, .06, 260, .8, 1.2, 150, .014); b.modes(0, 78, [1], [.05], .8, .03, .3); b.grains(.02, .14, 12, 1, t => b.noise(t, .004, v(b, 700, 1500), 1.4, .22)) }],
  'fx.hava1': [.5, .4, b => { b.noise(0, .13, 900, .7, 1, 420, .03, 2); b.noise(0, .1, 2600, .6, .3, 1500, .03, 2) }],
  'fx.hava2': [1.2, .3, b => { b.noise(0, .4, 480, .7, .9, 1100, .12, 2); b.noise(.05, .35, 2200, .6, .22, 3200, .12, 2) }],
  'fx.sulu': [.6, .7, b => { b.modes(0, 92, [1, 1.6], [.09, .05], 1, .03, .4); b.grains(0, .32, 16, 1.2, (t, u) => b.modes(t, v(b, 260, 820), [1], [v(b, .012, .03)], (1 - u * .6) * .55, .05, -.45)); b.noise(0, .07, 600, 1, .6, 300, .01) }],
  'fx.sunger1': [.5, .55, b => { b.noise(0, .1, 600, .8, 1, 300, .02); b.grains(.02, .3, 40, 1, t => b.noise(t, .003, v(b, 1500, 4200), 1.6, .4)) }],
  'fx.un': [.4, .55, b => { b.noise(0, .08, 520, .8, 1, 300, .012); b.grains(0, .2, 70, 1, t => b.noise(t, .0018, v(b, 1200, 3000), 1.2, .5)) }],
  'fx.damla': [.3, .5, b => b.modes(0, v(b, 700, 1300), [1], [.028], 1, .03, -.5)],
  'fx.nota': [1.6, .55, b => { b.modes(0, 523.25, [1, 2.001, 3.01, 4.1], [.32, .2, .1, .06], 1, .0005); b.modes(0, 1046.5 * 2.76, [1], [.05], .18, .0005); b.noise(0, .003, 3000, 1, .2) }],
  'fx.notapat': [.9, .8, b => { b.modes(0, 523.25, [1, 2, 3], [.16, .08, .04], .9, .0005); b.noise(0, .012, 1500, .6, 1.4, 600); b.modes(0, 130, [1], [.05], 1, .02, 1.2) }],
  'fx.notatel': [1.2, .6, b => { b.modes(0, 261.63, [1, 2.003, 3.009, 4.02, 5.04, 6.07], [.3, .22, .15, .1, .07, .05], 1, .0006); b.noise(0, .004, 2200, 1, .5) }],
  'fx.pop1': [.18, .75, b => { b.modes(0, v(b, 250, 330), [1, 2.2], [.018, .01], 1.1, .04, .9); b.noise(0, .006, 1500, .8, .9) }],
  'fx.pop2': [.18, .65, b => { b.modes(0, v(b, 330, 420), [1, 2.4], [.016, .009], 1, .04, -.5); b.noise(0, .004, 2300, .8, .7) }],
  'fx.kopukp': [.12, .22, b => { b.noise(0, .012, 5200, .8, 1, 8000, .001); b.modes(0, v(b, 1500, 2300), [1], [.006], .5, .04, -.4) }],
  'fx.balon': [.7, .98, b => { b.noise(0, .012, 2100, .5, 2.2, 700); b.noise(0, .05, 620, .6, 1.3, 240); b.modes(0, v(b, 118, 150), [1, 1.7], [.07, .03], 1.4, .02, 1.3); b.grains(.03, .2, 8, 1.4, t => b.noise(t, .004, v(b, 900, 2400), 1, .3)) }],
  'fx.balonb': [1.4, 1, b => { b.noise(0, .02, 1500, .45, 2.6, 400); b.noise(.004, .16, 360, .55, 1.5, 110); b.modes(0, 66, [1, 1.6], [.16, .07], 1.7, .02, 1.6); b.grains(.05, .5, 24, 1.5, (t, u) => b.noise(t, .005, v(b, 700, 2600), 1, .4 * (1 - u))) }],
  'fx.suP': [.9, .85, b => { b.noise(0, .02, 1700, .6, 1.2, 600); b.noise(.09, .13, 900, .6, 1.5, 380, .01); b.grains(.09, .5, 30, 1.4, (t, u) => b.modes(t, v(b, 420, 1500), [1], [v(b, .01, .022)], (1 - u * .7) * .5, .05, -.45)) }],
  'fx.tik1': [.1, .6, b => { b.modes(0, 1900, [1, 1.62, 2.7], [.006, .005, .003], 1, .03); b.modes(0, 310, [1], [.01], .7) }],
  'fx.tik2': [.1, .5, b => { b.modes(0, 2500, [1, 1.7], [.004, .003], 1, .03); b.modes(0, 420, [1], [.007], .5) }],
  /* Sana Özel: eldiven, canavarın homurtusu, zincir */
  'fx.yumruk': [.42, .95, b => { b.modes(0, v(b, 74, 92), [1, 1.9], [.07, .035], 1.5, .04, 1.1); b.noise(0, .028, 420, .7, 1.5, 160, .001); b.noise(.002, .012, 1900, .8, .55); b.noise(.03, .07, 210, .7, .4, 120, .006) }],
  'fx.homur': [.3, .7, b => { const n = b.d.length, f0 = v(b, 104, 138), F1 = v(b, 380, 720), F2 = v(b, 950, 1600); let ph = b.r(), a1 = 0, a2 = 0, c1 = 0, c2 = 0; const rs = (x: number, y1: number, y2: number, f: number, q: number) => { const r = Math.exp(-3.1416 * q / b.sr); return x * (1 - r) + 2 * r * Math.cos(6.2832 * f / b.sr) * y1 - r * r * y2 }; for (let i = 0; i < n; i++) { const t = i / b.sr, u = t / .2; if (u > 1.3) break; ph += f0 * (1 + .22 * Math.sin(u * 2.6) + .03 * Math.sin(t * 190)) / b.sr; const x = (2 * (ph % 1) - 1) + (b.r() - .5) * .35, e = Math.min(1, t / .014) * Math.exp(-Math.pow(u / .82, 4)), y = rs(x, a1, a2, F1, 90), z = rs(x, c1, c2, F2, 130); a2 = a1; a1 = y; c2 = c1; c1 = z; b.d[i] += (y * 2.4 + z * 1.5) * e } }],
  'fx.zincir': [.5, .5, b => b.grains(0, .2, 9, 1.4, t => b.modes(t, v(b, 1900, 4300), [1, 1.47, 2.3], [.035, .022, .012], v(b, .3, 1), .03))],
  'fx.tok1': [.16, .75, b => { b.modes(0, 170, [1, 2.7], [.022, .01], 1.1, .03, .5); b.noise(0, .006, 1100, .8, .7) }],
  'fx.tok2': [.12, .5, b => { b.modes(0, 260, [1, 2.4], [.013, .008], 1, .03); b.noise(0, .004, 1800, .8, .5) }],
  'fx.klik': [.12, .65, b => { b.modes(0, 1250, [1, 2.3, 3.1], [.007, .005, .003], 1, .03); b.modes(.006, 2100, [1], [.004], .7, .03); b.modes(0, 210, [1], [.014], .8) }],
  'fx.salter': [.2, .75, b => { b.modes(0, 900, [1, 1.9, 3.2], [.01, .007, .004], 1, .03); b.modes(0, 150, [1], [.022], 1.1, .03, .4); b.modes(.018, 1300, [1], [.005], .5) }],
  'fx.tahta': [.3, .75, b => { b.modes(0, v(b, 420, 520), [1, 2.6, 4.7], [.034, .02, .012], 1, .02); b.noise(0, .004, 1700, .9, .5) }],
  'fx.file': [.5, .55, b => { b.noise(0, .1, 2600, .6, 1, 1300, .02, 1.6); b.grains(0, .14, 20, 1, t => b.noise(t, .003, v(b, 1800, 4200), 1.2, .35)) }],
  'fx.cember': [.7, .6, b => { b.modes(0, 520, [1, 1.52, 2.31, 3.4], [.12, .09, .06, .04], .9, .015); b.modes(0, 140, [1], [.03], .7) }],
  'fx.pota': [.4, .75, b => { b.modes(0, 205, [1, 1.8, 2.9], [.05, .03, .02], 1.1, .02); b.noise(0, .012, 900, .8, .8) }],
  'fx.kova': [.5, .65, b => { b.modes(0, 240, [1, 1.6, 2.45, 3.6], [.07, .05, .035, .02], .9, .03); b.noise(0, .012, 1200, .7, .6) }],
  'fx.sevin': [1.5, .5, b => [0, 4, 7, 12].forEach((n, i) => b.modes(i * .09, 523.25 * Math.pow(2, n / 12), [1, 2, 3.01], [.24, .12, .06], .7, .0005))],
  'fx.can': [3.2, .5, b => { b.modes(0, 392, [1, 2.01, 2.76, 5.4], [.6, .4, .24, .1], .9, .0005); b.modes(0, 196, [1], [.7], .5, .0005) }],
  'fx.bant': [.4, .55, b => b.noise(0, .1, 2600, 1.2, 1, 3600, .02, 1.6)],
  'fx.tel': [.35, .5, b => { b.modes(0, 330, [1, 2, 3.1], [.07, .04, .02], 1, .01, .15); b.noise(0, .004, 1800, .9, .5) }],
  'fx.sik': [.2, .5, b => b.modes(0, 880, [1, 2], [.03, .015], 1, .001)],
  'fx.uf': [.6, .4, b => b.noise(0, .2, 700, .8, 1, 1700, .06, 2)],
}
export function render(name: string, seed: number, sr: number): Float32Array { const [sec, peak, fn] = VOICES[name], b = new Buf(sr, sec, rnd(seed * 7919 + name.length * 31 + name.charCodeAt(name.length - 1))); fn(b); return b.done(peak) }

/* sürekli sesler: [saniye, üretici, kanal]. Baş ve son birbirine karışır, dikiş duyulmaz */
type D = (sr: number, n: number, r: R) => Float32Array
const norm = (d: Float32Array, h: number) => { let s = 0; for (const x of d) s += x * x; const k = h / (Math.sqrt(s / d.length) || 1); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k); return d }
/** tek kutuplu süzgeçlerle bant: alt ve üst kesim */
function bant(r: R, n: number, sr: number, lo: number, hi: number, mod: (t: number) => number = () => 1) { const d = new Float32Array(n), a = 1 - Math.exp((-6.283 * hi) / sr), b = 1 - Math.exp((-6.283 * lo) / sr); let x = 0, x2 = 0, y = 0; for (let i = 0; i < n; i++) { const w = r() * 2 - 1; x += (w - x) * a; x2 += (x - x2) * a; y += (x2 - y) * b; d[i] = (x2 - y) * mod(i / sr) } return d }
const serp = (d: Float32Array, sr: number, r: R, adet: number, f: (g: number) => [number, number, number], kay = 0) => { const n = d.length; for (let k = 0; k < adet; k++) { const s = Math.floor(r() * n), [fr, sn, g] = f(r()), m = Math.min(n - s, Math.ceil(sn * 6 * sr)); let ph = 0; for (let i = 0; i < m; i++) { const t = i / sr; ph += (6.283 * fr * (1 + kay * Math.exp(-t * 60))) / sr; d[s + i] += Math.sin(ph) * g * Math.exp(-t / sn) * Math.min(1, i / 12) } } return d }
export const DONGU: Record<string, [number, D, number?]> = {
  surtme: [2, (sr, n, r) => norm(bant(r, n, sr, 180, 900, t => .7 + .3 * Math.sin(t * 47) * Math.sin(t * 13)), .22)],
  yas: [2, (sr, n, r) => norm(serp(bant(r, n, sr, 200, 1100, t => .4 + .3 * Math.sin(t * 31)), sr, r, 190, g => [240 + g * 700, .012 + r() * .02, .05 + r() * .06], -.4), .22)],
  boncuk: [2, (sr, n, r) => norm(serp(new Float32Array(n), sr, r, 900, g => [900 + g * 2200, .002 + r() * .003, .1 + r() * .3]), .16)],
  un: [2, (sr, n, r) => { const d = bant(r, n, sr, 700, 3200, () => .25); for (let i = 0; i < n; i++) if (r() < .02) { const g = r() * .5; for (let k = 0; k < 60 && i + k < n; k++) d[i + k] += (r() - .5) * g * Math.exp(-k / 14) } return norm(d, .18) }],
  kum: [2, (sr, n, r) => norm(bant(r, n, sr, 1800, 6500, () => .7 + .3 * r()), .16)],
  gerilme: [1, (sr, n) => { const d = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr; for (let k = 1; k < 7; k++) d[i] += Math.sin(6.283 * 110 * k * t + Math.sin(6.283 * 6 * t) * .15 * k) / (k * k * .7 + .3) } return norm(d, .2) }],
  sisme: [1, (sr, n, r) => { const d = bant(r, n, sr, 500, 1900); for (let i = 0; i < n; i++) d[i] += .012 * Math.sin((6.283 * 220 * i) / sr); return norm(d, .2) }],
  tekerlek: [1, (sr, n, r) => { const d = bant(r, n, sr, 90, 500, () => .5); for (let i = 0; i < n; i++) { const t = i / sr; d[i] += .05 * Math.sin(6.283 * 90 * t) + .03 * Math.sin(6.283 * 180 * t + 1) + .016 * Math.sin(6.283 * 270 * t) } return norm(d, .2) }],
  yirtik: [2, (sr, n, r) => { const d = new Float32Array(n); for (let i = 0; i < n; i++) if (r() < .012) { const g = .2 + r() * .8; for (let k = 0; k < 90 && i + k < n; k++) d[i + k] += (r() * 2 - 1) * g * Math.exp(-k / 18) } return norm(d, .2) }],
  sprey: [1, (sr, n, r) => norm(bant(r, n, sr, 2500, 8000), .16)],
  /* doğa */
  yagmur: [11, (sr, n, r) => norm(serp(bant(r, n, sr, 500, 5200, t => .82 + .18 * Math.sin((6.283 * t) / 11)), sr, r, 1500, g => [1200 + g * 3800, .002 + r() * .005, .04 + r() * .2]), .13), 2],
  dalga: [20, (sr, n, r) => { const e = (t: number) => { const u = ((((t + .6 * Math.sin(t * .4)) % 10) + 10) % 10) / 10; return .12 + Math.pow(u < .38 ? u / .38 : Math.max(0, 1 - (u - .38) / .62), u < .38 ? 2.2 : 1.7) }, a = bant(r, n, sr, 60, 900, e), b = bant(r, n, sr, 1200, 5000, t => Math.pow(e(t - .35), 2) * .8); for (let i = 0; i < n; i++) a[i] += b[i]; return norm(a, .15) }, 2],
  ruzgar: [16, (sr, n, r) => { const d = new Float32Array(n); let x = 0, y = 0, z = 0; for (let i = 0; i < n; i++) { const t = i / sr, g = .5 + .28 * Math.sin((6.283 * t) / 16) + .22 * Math.sin((6.283 * t) / 5.333 + 1), f = 220 + 520 * g, w = 2 * Math.sin((3.1416 * f) / sr), k = r() * 2 - 1; const hp = k - y - z * .35; z += w * hp; y += w * z; x += (k - x) * .012; d[i] = z * g * .5 + x * .5 * g } return norm(d, .13) }, 2],
  somine: [9, (sr, n, r) => { const d = bant(r, n, sr, 40, 320, t => .7 + .3 * Math.sin(t * 2.1) * Math.sin(t * .9)); for (let k = 0; k < 130; k++) { const s = Math.floor(r() * n), g = Math.pow(r(), 3) * .9 + .05, c = 20 + r() * 90; for (let i = 0; i < c * 7 && s + i < n; i++) d[s + i] += (r() * 2 - 1) * g * Math.exp(-i / c) * .3 } return norm(d, .13) }, 2],
  dere: [9, (sr, n, r) => norm(serp(bant(r, n, sr, 350, 2600, t => .8 + .2 * Math.sin(t * 5.1)), sr, r, 1700, g => [380 + g * g * 1700, .008 + r() * .024, .03 + r() * .09], -.35), .13), 2],
  gece: [12, (sr, n, r) => { const d = bant(r, n, sr, 100, 700, () => .25); for (let c = 0; c < 3; c++) { const f = 3900 + c * 420 + r() * 90, p = 1.05 + c * .31, g = [.05, .03, .022][c]; for (let i = 0; i < n; i++) { const t = i / sr, u = (t + c * .4) % p; if (u < .42) d[i] += Math.sin(6.283 * f * t) * g * Math.pow(Math.max(0, Math.sin(6.283 * 27 * u)), 2) * Math.sin((3.1416 * u) / .42) } } return norm(d, .07) }, 2],
}
