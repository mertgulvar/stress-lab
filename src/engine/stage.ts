import { lin, rad, rnd, box, line } from './art'
/** Oyun alanının arka planı. Tema değişince ya da boyut değişince yeniden boyanır. */
export function paintStage(w: number, h: number, floorY: number, s: number, dark: boolean, hero: boolean): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = Math.max(2, Math.round(w)); cv.height = Math.max(2, Math.round(h)); const g = cv.getContext('2d')!, W = cv.width, H = cv.height, f = rnd(9), hz = floorY - 30 * s
  g.fillStyle = dark ? lin(g, 0, 0, W, hz, '#454a55', [.45, '#30343c'], '#1f2227') : lin(g, 0, 0, W, hz, '#f7f4ef', [.5, '#e4e0da'], '#c6c2bc'); g.fillRect(0, 0, W, H)
  // duvar panelleri
  const pw = 150 * s, ph = 150 * s
  for (let y = hz - ph; y > -ph; y -= ph) for (let x = (W / 2) % pw - pw; x < W; x += pw) {
    g.fillStyle = dark ? `rgba(255,255,255,${f() * .02})` : `rgba(255,255,255,${f() * .22})`; g.fillRect(x, y, pw, ph)
    g.fillStyle = dark ? 'rgba(0,0,0,.34)' : 'rgba(70,60,50,.17)'; g.fillRect(x, y, 1.6 * s, ph); g.fillRect(x, y, pw, 1.6 * s); g.fillStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.8)'; g.fillRect(x + 1.6 * s, y, 1.1 * s, ph); g.fillRect(x, y + 1.6 * s, pw, 1.1 * s)
    g.fillStyle = dark ? 'rgba(0,0,0,.4)' : 'rgba(70,60,50,.3)'; for (const [a, b] of [[.08, .08], [.92, .08], [.08, .92], [.92, .92]]) { g.beginPath(); g.arc(x + a * pw, y + b * ph, 2 * s, 0, 7); g.fill() }
  }
  // turuncu kuşak ve ölçü çizgileri: burası bir deney odası
  const by = hz - 58 * s; g.fillStyle = dark ? '#d85a08' : '#ff7a1a'; g.fillRect(0, by, W, 15 * s); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, by, W, 2 * s); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, by + 13 * s, W, 2 * s)
  if (!hero) { const rx = Math.min(W * .9, W / 2 + 330 * s); g.fillStyle = dark ? 'rgba(255,255,255,.3)' : 'rgba(40,34,28,.42)'; g.font = `700 ${11 * s}px "Anybody Variable",sans-serif`; g.textAlign = 'left'; for (let i = 1; i < 44; i++) { const y = floorY - i * 12.5 * s, L = i % 4 === 0 ? 20 : i % 2 ? 7 : 12; g.fillRect(rx, y, L * s, 1.6 * s); if (i % 8 === 0) g.fillText(String(i * 2.5), rx + 26 * s, y + 4 * s) } }
  // ışık havuzu sol üstten
  g.fillStyle = rad(g, W * .28, -H * .1, 0, Math.max(W, H) * .8, dark ? 'rgba(255,238,214,.25)' : 'rgba(255,255,255,.85)', 'rgba(255,255,255,0)'); g.fillRect(0, 0, W, hz)
  g.fillStyle = lin(g, 0, hz - 46 * s, 0, hz, 'rgba(0,0,0,0)', dark ? 'rgba(0,0,0,.42)' : 'rgba(80,66,50,.2)'); g.fillRect(0, hz - 46 * s, W, 46 * s)
  // zemin: kauçuk döşeme
  g.fillStyle = dark ? lin(g, 0, hz, 0, H, '#3a3e46', [.25, '#2c2f36'], '#17191d') : lin(g, 0, hz, 0, H, '#bdb7ae', [.25, '#a9a39a'], '#8c867d'); g.fillRect(0, hz, W, H - hz)
  line(g, dark ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.75)', 1.6 * s, 0, hz + s, W, hz + s)
  g.save(); g.beginPath(); g.rect(0, hz, W, H - hz); g.clip(); const cx = W / 2
  for (let i = -16; i <= 16; i++) line(g, dark ? 'rgba(0,0,0,.3)' : 'rgba(60,52,42,.2)', 1.6 * s, cx + i * 110 * s, hz, cx + i * 190 * s, H + 60 * s)
  g.fillStyle = dark ? 'rgba(255,255,255,.055)' : 'rgba(255,255,255,.2)'; for (let i = 0; i < 700; i++) g.fillRect(f() * W, hz + f() * (H - hz), 1.5 * s, .8 * s)
  g.fillStyle = rad(g, W * .4, hz, 0, W * .5, dark ? 'rgba(255,226,190,.15)' : 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)'); g.fillRect(0, hz, W, H - hz); g.restore()
  g.fillStyle = rad(g, W * .45, H * .45, Math.min(W, H) * .4, Math.max(W, H) * .85, 'rgba(0,0,0,0)', dark ? 'rgba(0,0,0,.45)' : 'rgba(60,48,34,.2)'); g.fillRect(0, 0, W, H); void box
  return cv
}
