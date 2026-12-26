import { audio, clamp, ez, pan, type Oyuncak, type Pt, type Yap } from './cekirdek'
import { hex } from './gl3'
import { Gpu, ORT } from './gpu'
/* Kinetik kum: yükseklik haritası. Parmak kazar, kazılan kum kenara yığılır, dik kalan yer yavaşça akar. */
/* Taneli kum: renkli katmanlar ve kum saati. Her tane bir hücre, altı boşsa düşer, değilse yana kayar. */
export const tane = (tur: string): Yap => (cv, o) => {
  const c = cv.getContext('2d')!, saat = tur === 'saat', NX = saat ? 150 : 190, NY = saat ? 230 : 230, G = new Uint32Array(NX * NY), M = new Uint8Array(NX * NY), im = new ImageData(NX, NY), px = new Uint32Array(im.data.buffer), tmp = document.createElement('canvas'); tmp.width = NX; tmp.height = NY; const tg = tmp.getContext('2d')!, loop = audio.dongu('kum')
  const RN = saat ? ['#1ec8c0'] : ['#ff5c7a', '#ffb02e', '#ffe45c', '#2fd08a', '#2f9bff', '#8f5cff', '#fff3dc']; let ri = 0, oto = true, ak = 0, akis = 0, aci = 0, hed = 0, fr = 0, dolu = 0, S = 1, X0 = 0, Y0 = 0, hazir = false
  const yar = (y: number): number => { if (saat) { const u = Math.abs(y / NY - .5) * 2; return Math.max(.017, .045 * 0 + (u > .97 ? 0 : .455 * Math.pow(Math.sin(Math.min(1, u / .9) * 1.5708), 1.15) + .013)) * NX } const u = y / NY; return NX * (u < .12 ? .16 : u < .3 ? .16 + .31 * ez((u - .12) / .18) : u > .95 ? .47 - .12 * Math.pow((u - .95) / .05, 2) : .47) }
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) M[y * NX + x] = Math.abs(x + .5 - NX / 2) < yar(y) && y < NY - 2 && (!saat || y > 1) ? 1 : 0
  const rgb = (h: string) => { const n = parseInt(h.slice(1), 16), s = o.rng.r(.8, 1.1), f = (v: number) => Math.min(255, v * s) | 0; return (255 << 24) | (f(n & 255) << 16) | (f((n >> 8) & 255) << 8) | f(n >> 16) }
  const doldur = () => { G.fill(0); if (saat) for (let y = Math.floor(NY * .2); y < NY / 2; y++) for (let x = 0; x < NX; x++) if (M[y * NX + x]) G[y * NX + x] = rgb(o.rng.is(.12) ? '#d9fffb' : '#1ec8c0') }; doldur(); hazir = true
  const boyut = () => { S = Math.min((o.h * .9) / NY, (o.w * .86) / NX); X0 = (o.w - NX * S) / 2; Y0 = (o.h - NY * S) / 2 }; boyut()
  const yol = (g: CanvasRenderingContext2D, b: number) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const y = (i / 60) * NY; g.lineTo((NX / 2 - yar(y) - b) * S, y * S) } for (let i = 60; i >= 0; i--) { const y = (i / 60) * NY; g.lineTo((NX / 2 + yar(y) + b) * S, y * S) } g.closePath() }
  const t: Oyuncak = {
    hz: 60,
    step(dt) {
      if (Math.abs(aci - hed) > .001) { aci += (hed - aci) * (1 - Math.exp(-dt * 5)); if (Math.abs(aci - hed) < .02) { aci = hed = 0; const k = G.slice().reverse(); G.set(k) } }
      if (!saat) for (const p of o.pts.values()) { const x = (p.x - X0) / S, y = Math.max(1, Math.min(NY * .1, (p.y - Y0) / S)); ak += dt; if (oto && ak > 1.15) { ak = 0; ri = (ri + 1) % RN.length } const cx = clamp(x, NX / 2 - yar(2) + 3, NX / 2 + yar(2) - 3); for (let q = 0; q < 9; q++) { const X = Math.round(cx + o.rng.r(-3.4, 3.4)), Y = Math.round(y + o.rng.r(-3, 3)), k = Y * NX + X; if (M[k] && !G[k]) { G[k] = rgb(RN[ri]); dolu++ } } }
      fr++; let h = 0; const don = aci !== 0; if (!don) for (let tur2 = 0; tur2 < (saat ? 1 : 3); tur2++) for (let y = NY - 2; y >= 0; y--) { const sol = (fr + y) & 1; for (let i = 0; i < NX; i++) { const x = sol ? i : NX - 1 - i, k = y * NX + x, v = G[k]; if (!v) continue; const a = k + NX; if (M[a] && !G[a]) { if (saat && y > NY * .485 && y < NY * .505 && o.rng.is(.45)) continue; G[a] = v; G[k] = 0; h++; continue } const s = o.rng.is(.5) ? 1 : -1; if (o.rng.is(.8)) { if (M[a + s] && !G[a + s] && !G[k + s]) { G[a + s] = v; G[k] = 0; h++ } else if (M[a - s] && !G[a - s] && !G[k - s]) { G[a - s] = v; G[k] = 0; h++ } } } }
      akis += (Math.min(1, h / (saat ? 60 : 500)) - akis) * .12; loop.ayar(akis * (saat ? .16 : .34), saat ? 1.5 : 1.1)
    },
    ciz() {
      const g = c; g.setTransform(o.dpr, 0, 0, o.dpr, 0, 0); const b = g.createRadialGradient(o.w * .4, o.h * .35, 10, o.w * .5, o.h * .5, Math.max(o.w, o.h) * .75); b.addColorStop(0, saat ? '#14696a' : '#8a5ae0'); b.addColorStop(1, saat ? '#062b30' : '#33176f'); g.fillStyle = b; g.fillRect(0, 0, o.w, o.h); if (!hazir) return
      px.set(G); tg.putImageData(im, 0, 0); g.save(); g.translate(o.w / 2, o.h / 2); g.rotate(aci); g.translate(-NX * S / 2, -NY * S / 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(NX * S * .5 + 14, NY * S + 6, NX * S * .42, 13, 0, 0, 7); g.fill(); yol(g, 2); g.fillStyle = 'rgba(255,255,255,.1)'; g.fill(); g.imageSmoothingEnabled = S < 2.2; g.drawImage(tmp, 0, 0, NX * S, NY * S)
      g.save(); yol(g, 2); g.clip(); const q = g.createLinearGradient(0, 0, NX * S, 0); q.addColorStop(0, 'rgba(255,255,255,.3)'); q.addColorStop(.12, 'rgba(255,255,255,.02)'); q.addColorStop(.2, 'rgba(255,255,255,.22)'); q.addColorStop(.26, 'rgba(255,255,255,0)'); q.addColorStop(.82, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.34)'); g.fillStyle = q; g.fillRect(-10, 0, NX * S + 20, NY * S); g.restore(); yol(g, 3); g.strokeStyle = 'rgba(255,255,255,.62)'; g.lineWidth = 3; g.stroke()
      const kap = (y: number, w: number, r: string) => { g.fillStyle = r; g.beginPath(); g.roundRect((NX * S - w) / 2, y, w, 16, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.roundRect((NX * S - w) / 2 + 6, y + 3, w - 12, 4, 2); g.fill() }; if (saat) { kap(-12, NX * S * 1.02, '#d8893c'); kap(NY * S - 4, NX * S * 1.02, '#b86d27') } else { g.fillStyle = '#c98d4e'; g.beginPath(); g.roundRect(NX * S * .5 - yar(0) * S - 7, -4, yar(0) * 2 * S + 14, 9, 4); g.fill() } g.restore()
      if (!saat) for (const p of o.pts.values()) { g.fillStyle = RN[ri]; g.beginPath(); g.arc(clamp(p.x, X0 + NX * S * .36, X0 + NX * S * .64), Math.max(14, Y0 - 16), 13, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke() }
    },
    bas(p) { if (saat) { if (hed === 0) { hed = Math.PI; audio.fx('savur', .3, 0, .7) } return } if (oto) { ri = (ri + 1) % RN.length; ak = 0 } o.say('dokunus'); void p }, boyut,
    ayar(id, v) { if (id === 'renk') { oto = v === 'oto'; if (!oto) { const i = RN.indexOf(v as string); if (i < 0) RN.push(v as string); ri = RN.indexOf(v as string) } } if (id === 'sil') { doldur(); dolu = 0; audio.fx('supur', .6, 0) } if (id === 'cevir') t.bas!({ x: 0 } as Pt) }, kapat() { loop.dur() },
  }; void dolu; return t
}
