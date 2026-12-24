import { reduced, get, set } from '../state/store'
/** Turuncu topun ekranlar arası uçuşu. Top hep aynı top: bir yerden kalkar, öbür yere konar. */
export interface At { x: number; y: number; r: number }
const el = () => { let e = document.getElementById('ucan'); if (!e) { e = document.createElement('div'); e.id = 'ucan'; e.className = 'topcuk'; e.setAttribute('aria-hidden', 'true'); document.body.appendChild(e) } return e }
export const rectOf = (q: string): At | null => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 } : null }
/** İkinci görüşten sonra aynı geçiş kısalır. */
export function tempo(k: string) { const n = get().gecis[k] ?? 0; set(s => ({ gecis: { ...s.gecis, [k]: n + 1 } })); return n ? .62 : 1 }
let run = 0
export function fly(a: At, b: At, ms: number, lift: number, done?: () => void, bic = '') {
  const e = el(), id = ++run; if (reduced()) { e.style.display = 'none'; done?.(); return }
  e.style.display = 'block'; e.className = 'topcuk ' + bic; const yav = bic === 'b-sakin'; const t0 = performance.now(); let px = a.x, py = a.y
  const f = (t: number) => {
    if (id !== run) return; const u0 = Math.min(1, (t - t0) / ms), u = yav ? u0 * u0 * (3 - 2 * u0) : u0, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u - lift * 4 * u * (1 - u), ru = bic ? Math.pow(u, 2.6) : u, r = a.r + (b.r - a.r) * ru, vx = x - px, vy = y - py, v = Math.min(yav ? 0 : .34, Math.hypot(vx, vy) / 130), an = Math.atan2(vy, vx); px = x; py = y
    // hız yönünde uzar
    e.style.transform = `translate(${x}px,${y}px) rotate(${an}rad) scale(${(r / 20) * (1 + v)},${(r / 20) * (1 - v * .6)}) rotate(${-an}rad)`
    if (u0 < 1) requestAnimationFrame(f); else { e.style.display = 'none'; done?.() }
  }
  f(t0); requestAnimationFrame(f)
}
export const hideFly = () => { run++; el().style.display = 'none' }
