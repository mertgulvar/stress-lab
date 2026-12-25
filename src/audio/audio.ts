import type { Snd } from '../engine/world'
import { muzikKur, type Muzik } from './muzik'
import { DONGU, render, rnd, VOICES } from './synth'
/** Web Audio: ilk dokunuşta açılır. Üç kanal: efekt, ortam ve genel. */
const VAR = 5
class Audio implements Snd {
  ctx: AudioContext | null = null; private master!: GainNode; private sfx!: GainNode; private amb!: GainNode; private muz!: GainNode; private bank = new Map<string, AudioBuffer[]>(); private lastV = new Map<string, number>(); private lastT = new Map<string, number>(); private live = 0
  vol = { on: true, genel: .8, efekt: .9, ortam: .5, muzik: .6 }; log: { n: string; t: number }[] = []; private ambOn = false
  unlock = () => {
    if (!this.ctx) { try { this.boot() } catch { return } }
    if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {}) // iPhone'da arama sonrası 'interrupted' kalır
  }
  private boot() {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext; if (!C) return
    const c = (this.ctx = new C({ latencyHint: 'interactive' })); this.master = c.createGain(); this.sfx = c.createGain(); this.amb = c.createGain(); const k = c.createDynamicsCompressor(); k.threshold.value = -15; k.ratio.value = 5; k.attack.value = .002; k.release.value = .14
    // küçük oda yansıması
    const rv = c.createConvolver(), n = Math.floor(c.sampleRate * .55), ir = c.createBuffer(2, n, c.sampleRate), r = rnd(5); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const e = Math.exp((-i / n) * 6.5); lp += ((r() * 2 - 1) - lp) * (.5 * e + .12); d[i] = lp * e } } rv.buffer = ir; const wet = c.createGain(); wet.gain.value = .3
    this.sfx.connect(k); this.sfx.connect(rv); rv.connect(wet); wet.connect(k); k.connect(this.master); this.amb.connect(this.master); this.muz = c.createGain(); this.muz.connect(this.master); this.master.connect(c.destination); this.apply()
    const names = Object.keys(VOICES); let i = 0; const warm = () => { const t = performance.now(); while (i < names.length * VAR && performance.now() - t < 7) { this.get(names[Math.floor(i / VAR)], i % VAR); i++ } if (i < names.length * VAR) setTimeout(warm, 24) }; setTimeout(warm, 120)
    if (this.ambOn) this.ambient(true); for (const k in this.kat) this.katman(k, this.kat[k].v); if (this.parca) { const p = this.parca; this.parca = ''; this.muzik(p) }
  }
  /** video kaydı için ses akışı */
  kaydet() { const c = this.ctx; if (!c) return null; const d = c.createMediaStreamDestination(); this.master.connect(d); return { akis: d.stream, dur: () => { try { this.master.disconnect(d) } catch { /* kopmuş */ } } } }
  apply() { if (!this.ctx) return; const t = this.ctx.currentTime, v = this.vol; this.master.gain.setTargetAtTime(v.on ? v.genel : 0, t, .02); this.sfx.gain.setTargetAtTime(v.efekt * 1.1, t, .02); this.amb.gain.setTargetAtTime(v.ortam, t, .1); this.muz.gain.setTargetAtTime(v.muzik, t, .15) }
  /** Oda tonu: çok hafif hava ve uzak uğultu. */
  private node: AudioNode | null = null
  ambient(on: boolean) {
    this.ambOn = on; const c = this.ctx; if (!c) return; if (!on) { this.node?.disconnect(); this.node = null; return } if (this.node) return
    const sr = c.sampleRate, n = sr * 8, bf = c.createBuffer(2, n, sr), r = rnd(77); for (let ch = 0; ch < 2; ch++) { const d = bf.getChannelData(ch); let a = 0, b = 0; for (let i = 0; i < n; i++) { const w = r() * 2 - 1; a += (w - a) * .02; b += (a - b) * .05; const t = i / sr; d[i] = b * 2.2 * (.8 + .2 * Math.sin((6.2832 * t) / 8)) + .022 * Math.sin(6.28318 * 55 * t + ch) + .014 * Math.sin(6.28318 * 82.5 * t) * (.6 + .4 * Math.sin((6.2832 * t) / 4)) } const f = 4000; for (let i = 0; i < f; i++) { const k = i / f; d[n - f + i] = d[n - f + i] * (1 - k) + d[i] * 0 * k } for (let i = 0; i < f; i++) d[i] *= i / f }
    const s = c.createBufferSource(); s.buffer = bf; s.loop = true; s.connect(this.amb); s.start(); this.node = s
  }
  private get(n: string, i: number) { let a = this.bank.get(n); if (!a) this.bank.set(n, (a = [])); if (!a[i]) { const c = this.ctx!, d = render(n, i + 1, c.sampleRate), b = c.createBuffer(1, d.length, c.sampleRate); b.getChannelData(0).set(d); a[i] = b } return a[i] }
  play(n: string, vol: number, pan: number, rate: number, bright = 1) {
    this.log.push({ n, t: performance.now() }); if (this.log.length > 400) this.log.splice(0, 200)
    const c = this.ctx; if (!c || c.state !== 'running' || !this.vol.on || vol < .012 || !VOICES[n]) return
    const now = c.currentTime, soft = n.startsWith('shard'); if (now - (this.lastT.get(n) ?? 0) < (soft ? .012 : .02) || (soft && this.live > 26) || this.live > 44) return; this.lastT.set(n, now)
    // aynı kayıt arka arkaya gelmesin, tonu da her seferinde biraz oynasın
    let i = Math.floor(Math.random() * VAR); if (i === this.lastV.get(n)) i = (i + 1) % VAR; this.lastV.set(n, i)
    const s = c.createBufferSource(); s.buffer = this.get(n, i); s.playbackRate.value = n.startsWith('fx.nota') ? rate : rate * (.94 + Math.random() * .12); const g = c.createGain(); g.gain.value = Math.min(1.3, vol); let o: AudioNode = s
    if (bright < .97) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500 + bright * bright * 13000; o.connect(f); o = f }
    o.connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan * .7; g.connect(p); p.connect(this.sfx) } else g.connect(this.sfx)
    this.live++; s.onended = () => { this.live--; g.disconnect() }; s.start()
  }
  /** hafif vuruş koyu ve kısık, sert vuruş parlak ve gür */
  hit(m: string, p: number, pan: number, size: number) { this.play('hit.' + m, .18 + p * .75, pan, Math.max(.6, Math.min(1.5, Math.pow(130 / Math.max(30, size), .3))), .35 + p * .65) }
  crack(m: string, p: number, pan: number, size: number) { this.play('crack.' + m, .35 + p * .6, pan, Math.max(.7, Math.min(1.45, Math.pow(140 / Math.max(20, size), .22))), .5 + p * .5) }
  shard(m: string, p: number, pan: number, size: number) { this.play('shard.' + m, .03 + p * p * .85, pan, Math.max(.6, Math.min(1.7, Math.pow(26 / Math.max(6, size), .32))), .4 + p * .6) }
  fx(id: string, vol: number, pan: number, rate = 1) { this.play('fx.' + id, vol * .8, pan, rate) }
  /* sürekli sesler: sürtme, gerilme, su. Yalnız hareket varken duyulur */
  private dl = new Set<{ dur: () => void }>()
  dongu(id: string) {
    let s: AudioBufferSourceNode | null = null, g: GainNode | null = null; const ac = () => { const c = this.ctx; if (!c || s) return; s = c.createBufferSource(); s.buffer = this.halka(id); s.loop = true; g = c.createGain(); g.gain.value = 0; s.connect(g); g.connect(this.sfx); s.start(0, Math.random() * 1.5) }
    const o = { ayar: (vol: number, rate = 1) => { if (!s) { if (vol < .01) return; ac() } if (!s || !g || !this.ctx) return; const t = this.ctx.currentTime; g.gain.setTargetAtTime(vol < .008 ? 0 : vol, t, .04); s.playbackRate.setTargetAtTime(Math.max(.1, Math.min(4, rate)), t, .05) }, dur: () => { try { s?.stop() } catch { /* durmuş */ } g?.disconnect(); s = null; this.dl.delete(o) } }; this.dl.add(o); return o
  }
  private hb = new Map<string, AudioBuffer>()
  private halka(id: string) { let b = this.hb.get(id); if (!b) { const c = this.ctx!, sn = DONGU[id][0], sr = c.sampleRate, k = Math.floor(sr * .25), n = Math.floor(sr * sn), kan = DONGU[id][2] ?? 1; b = c.createBuffer(kan, n, sr); for (let ch = 0; ch < kan; ch++) { const d = DONGU[id][1](sr, n + k, rnd(id.length * 97 + ch * 13 + id.charCodeAt(0))), o = b.getChannelData(ch); for (let i = 0; i < n; i++) o[i] = i < k ? d[i] * Math.sqrt(i / k) + d[n + i] * Math.sqrt(1 - i / k) : d[i] } this.hb.set(id, b) } return b }
  sus() { for (const d of [...this.dl]) d.dur() }
  /* doğa sesleri: üst üste açılır, her birinin kendi düzeyi var */
  kat: Record<string, { v: number; s?: AudioBufferSourceNode; g?: GainNode }> = {}
  katman(id: string, v: number) { const k = (this.kat[id] ??= { v }); k.v = v; const c = this.ctx; if (!c) return; if (!k.s && v > 0) { k.s = c.createBufferSource(); k.s.buffer = this.halka(id); k.s.loop = true; k.g = c.createGain(); k.g.gain.value = 0; k.s.connect(k.g); k.g.connect(this.amb); k.s.start() } if (k.g) k.g.gain.setTargetAtTime(v * 1.6, c.currentTime, .5); if (v === 0 && k.s) { const s = k.s; s.stop(c.currentTime + 2.5); k.s = undefined; delete this.kat[id] } }
  /* müzik: besteyi muzik.ts canlı yapar, aynı parça hiç birebir tekrar etmez */
  /** arka planda da sürsün mü */ get caliyor() { return !!this.parca || Object.values(this.kat).some(k => k.v > 0) }
  parca = ''; private mz: Muzik | null = null
  muzik(id: string) { if (id === this.parca && this.mz) return; this.parca = id; this.mz?.dur(); this.mz = null; if (!id || !this.ctx) return; this.mz = muzikKur(id, this.ctx, this.muz) }
  /** konuşma: gömülü ses dosyası; bir seferde tek cümle */
  private kon = new Map<string, Promise<AudioBuffer>>(); private kn: { s: AudioBufferSourceNode; g: GainNode } | null = null; sonSoz = ''
  soz(u: string, vol = .95) { const c = this.ctx; if (!c || !this.vol.on) return; let b = this.kon.get(u); if (!b) { const h = atob(u.slice(u.indexOf(',') + 1)), d = new Uint8Array(h.length); for (let i = 0; i < h.length; i++) d[i] = h.charCodeAt(i); b = c.decodeAudioData(d.buffer); this.kon.set(u, b) } b.then(x => { if (this.kn) { const k = this.kn; k.g.gain.setTargetAtTime(0, c.currentTime, .04); k.s.stop(c.currentTime + .25) } const s = c.createBufferSource(), g = c.createGain(); s.buffer = x; g.gain.value = vol; s.connect(g); g.connect(this.sfx); s.start(); this.kn = { s, g }; this.sonSoz = x.duration.toFixed(2); s.onended = () => { g.disconnect(); if (this.kn?.s === s) this.kn = null } }).catch(() => { this.kon.delete(u) }) }
  /** ezgi notası: patlatma kombosu, yay ve bant */
  nota(yari: number, vol = .5, p = 0, ses = 'nota') { this.fx(ses, vol, p, Math.pow(2, yari / 12)) }
}
export const audio = new Audio()
