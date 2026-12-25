import { audio } from './audio/audio'
/** Sahneyi video olarak kaydeder. Kareler çizim döngüsünden gelir (WebGL tuvali ancak o an okunabilir). */
export const SURE = 15
const TUR = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
export const kayitVar = typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement.prototype.captureStream === 'function' && TUR.some(t => MediaRecorder.isTypeSupported(t))
interface K { c: HTMLCanvasElement; v: HTMLCanvasElement; g: CanvasRenderingContext2D; r: MediaRecorder; ses: (() => void) | null; t0: number; son: number; z: number; p: Blob[]; bit: boolean }
let k: K | null = null
export const kayitta = () => !!k
/** her çizimin sonunda çağrılır; kayıt yoksa tek karşılaştırma */
export function kare(c: HTMLCanvasElement) {
  if (!k || k.c !== c) return; const n = performance.now(); if (n - k.son < 30) return; k.son = n
  const { v, g } = k, s = Math.max(v.width / c.width, v.height / c.height), w = c.width * s, h = c.height * s
  g.drawImage(c, (v.width - w) / 2, (v.height - h) / 2, w, h)
  const f = v.height > v.width ? 34 : 28, x = f, y = v.height - f; g.font = `900 ${f}px "Anybody Variable",Impact,sans-serif`; g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 8; g.fillStyle = 'rgba(255,255,255,.92)'; g.fillText('STRESS LAB', x, y); g.fillStyle = '#ff7a1a'; g.beginPath(); g.arc(x + g.measureText('STRESS LAB').width + f * .3, y - f * .16, f * .18, 0, 7); g.fill(); g.shadowBlur = 0; g.shadowColor = 'transparent'
}
export function basla(c: HTMLCanvasElement, bitti: (b: Blob | null, neden?: string) => void) {
  if (k) return; const v = document.createElement('canvas'), dik = c.height >= c.width * .95; v.width = dik ? 720 : 1280; v.height = dik ? 1280 : 720
  const g = v.getContext('2d', { alpha: false })!, st = v.captureStream(30), a = audio.kaydet(), tur = TUR.find(t => MediaRecorder.isTypeSupported(t))!
  if (a) for (const t of a.akis.getAudioTracks()) st.addTrack(t)
  const r = new MediaRecorder(st, { mimeType: tur, videoBitsPerSecond: 6e6, audioBitsPerSecond: 128e3 }), p: Blob[] = []
  const son = (b: Blob | null, n?: string) => { a?.dur(); for (const t of st.getTracks()) t.stop(); bitti(b, n) }
  r.ondataavailable = e => { if (e.data.size) p.push(e.data) }; r.onstop = () => son(p.length ? new Blob(p, { type: r.mimeType || tur }) : null, 'veri gelmedi'); r.onerror = e => { k = null; son(null, String((e as unknown as { error?: unknown }).error ?? 'hata')) }
  k = { c, v, g, r, ses: a?.dur ?? null, t0: performance.now(), son: 0, z: window.setTimeout(dur, SURE * 1000), p, bit: false }; g.fillStyle = '#17191d'; g.fillRect(0, 0, v.width, v.height); r.start(1000)
}
/** Kaydı bitir. iPhone'da kodlayıcı ilk kayıtta geç uyanabiliyor: ilk veri gelene kadar (en çok 5 sn) kısa bir süre daha çeker. */
export function dur(hemen?: unknown) {
  if (!k) return; const q = k, bitir = () => { if (k !== q) return; k = null; clearTimeout(q.z); if (q.r.state !== 'inactive') { try { q.r.requestData() } catch { /* bazı tarayıcılarda yok */ } q.r.stop() } }
  if (q.p.length || hemen === true) { bitir(); return } if (q.bit) return; q.bit = true; const t = performance.now(), z = setInterval(() => { if (k !== q || q.p.length || performance.now() - t > 5000) { clearInterval(z); bitir() } }, 120)
}
document.addEventListener('visibilitychange', () => { if (document.hidden) dur(true) })
