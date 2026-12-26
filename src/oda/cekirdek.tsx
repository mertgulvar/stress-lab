import { kare as kaydet } from '../kayit'
import { useEffect, useRef, type MutableRefObject } from 'react'
import { audio } from '../audio/audio'
import { Rng } from '../engine/rng'
import { get, isDark, reduced, useSaved } from '../state/store'
/* Bütün odaların ortak zemini. Bir oyuncak: çizer, sabit adımla ilerler, parmağa cevap verir. */
export interface Pt { id: number; x: number; y: number; px: number; py: number; x0: number; y0: number; vx: number; vy: number; t: number; fare: boolean; d?: unknown }
export interface Ortam { w: number; h: number; dpr: number; dark: boolean; azalt: boolean; tel: boolean; rng: Rng; pts: Map<number, Pt>; kalite: number; fps: number; say: (ad: string, n?: number) => void; bildir: (o: Record<string, unknown>) => void }
export interface Oyuncak {
  step?(dt: number): void; ciz(t: number, dt: number): void
  bas?(p: Pt): void; gez?(p: Pt): void; birak?(p: Pt): void; uzeri?(x: number, y: number): void
  tus?(k: string, asagi: boolean): boolean | void; boyut?(): void; ayar?(id: string, v: unknown): void
  /** turuncu top odaya konunca */ gelis?(): void
  kapat?(): void; hz?: number
}
export type Yap = (cv: HTMLCanvasElement, o: Ortam) => Oyuncak
export interface Secenek { id: string; ad: string; tip: 'sec' | 'dugme' | 'kaydir' | 'renk' | 'ac' | 'yazi'; /** yazı kutusu: örnek, düğme, uzunluk, çok satır */ yer?: string; dug?: string; en?: number; uzun?: boolean; liste?: [string, string][]; ilk?: string | number | boolean; min?: number; max?: number; adim?: number }
export interface Tanim { id: string; ad: string; ipucu: string; yap: () => Promise<Yap>; secenek?: Secenek[]; grup?: string; /** kuralı, bölümü ve sonu olan oyun */ oyun?: boolean; /** sayılı hakkın adı */ hakAd?: string; /** sayacın adı */ birim?: string; /** ayarların saklandığı ortak ad */ kayit?: string }
export interface Kol { o: Ortam; t: Oyuncak }
export function Tuval({ yap, kol, say, bildir, ad, ayarlar }: { yap: () => Promise<Yap>; kol: MutableRefObject<Kol | null>; say: (ad: string, n?: number) => void; bildir?: (o: Record<string, unknown>) => void; ad: string; ayarlar?: Record<string, unknown> }) {
  const r = useRef<HTMLCanvasElement>(null), im = useRef<HTMLDivElement>(null), s = useSaved(), sy = useRef(say), bl = useRef(bildir), ay = useRef(ayarlar); sy.current = say; bl.current = bildir; ay.current = ayarlar
  useEffect(() => {
    const c = r.current!; let raf = 0, olu = false, son = 0, acc = 0, T = 0, ema = 1 / 60, kotu = 0; const off: (() => void)[] = []
    const o: Ortam = { w: 0, h: 0, dpr: 1, dark: isDark(), azalt: reduced(), tel: matchMedia('(pointer:coarse)').matches || innerWidth < 760, rng: new Rng((Date.now() ^ (Math.random() * 1e9)) >>> 0), pts: new Map(), kalite: 0, fps: 60, say: (a, n) => sy.current(a, n), bildir: x => bl.current?.(x) }
    const olc = () => { const b = c.getBoundingClientRect(); o.w = Math.max(40, b.width); o.h = Math.max(40, b.height); o.dpr = Math.min(o.tel ? 2 : 1.75, devicePixelRatio || 1) * [1, .75, .55][o.kalite]; c.width = Math.round(o.w * o.dpr); c.height = Math.round(o.h * o.dpr) }
    olc()
    yap().then(f => {
      if (olu) return; const t = f(c, o); kol.current = { o, t }; (window as unknown as { __oda: Kol }).__oda = kol.current; if (ay.current) for (const k in ay.current) t.ayar?.(k, ay.current[k])
      const hz = t.hz ?? 120, kare = (n: number) => {
        if (olu) return; raf = requestAnimationFrame(kare); const g = son ? (n - son) / 1000 : 1 / 60; son = n; const dt = Math.min(.05, g); T += dt
        if (g < .2) { ema += (g - ema) * .05; o.fps = 1 / ema; if (T > 2 && !document.hidden) { kotu = ema > 1 / 47 ? kotu + 1 : 0; if (kotu > 150 && o.kalite < 2) { o.kalite++; kotu = -200; olc(); t.boyut?.() } } }
        if (t.step) { acc += dt; let i = 0; while (acc >= 1 / hz && i++ < 9) { t.step(1 / hz); acc -= 1 / hz } if (i >= 9) acc = 0 }
        t.ciz(T, dt); kaydet(c)
      }
      const ro = new ResizeObserver(() => { const b = c.getBoundingClientRect(); if (Math.abs(b.width - o.w) > .5 || Math.abs(b.height - o.h) > .5) { olc(); t.boyut?.() } }); ro.observe(c); off.push(() => ro.disconnect())
      const xy = (e: PointerEvent): [number, number] => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top] }, L = <K extends keyof HTMLElementEventMap>(k: K, h: (e: HTMLElementEventMap[K]) => void) => { c.addEventListener(k, h, { passive: false }); off.push(() => c.removeEventListener(k, h)) }
      const mk = (id: number, x: number, y: number, fare: boolean): Pt => ({ id, x, y, px: x, py: y, x0: x, y0: y, vx: 0, vy: 0, t: performance.now(), fare })
      const git = (p: Pt, x: number, y: number) => { const n = performance.now(), d = Math.max(4, n - p.t) / 1000; p.px = p.x; p.py = p.y; p.x = x; p.y = y; p.vx = p.vx * .55 + ((x - p.px) / d) * .45; p.vy = p.vy * .55 + ((y - p.py) / d) * .45; p.t = n; t.gez?.(p) }
      L('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); c.focus({ preventScroll: true }); try { c.setPointerCapture(e.pointerId) } catch { /* sentetik */ } const p = mk(e.pointerId, ...xy(e), e.pointerType === 'mouse'); o.pts.set(p.id, p); t.bas?.(p) })
      L('pointermove', e => { const p = o.pts.get(e.pointerId); if (!p) { t.uzeri?.(...xy(e)); return } const q = e.getCoalescedEvents?.() ?? []; if (q.length > 1) { const st = Math.max(1, Math.floor(q.length / 4)); for (let i = st - 1; i < q.length - 1; i += st) git(p, ...xy(q[i])) } git(p, ...xy(e)) })
      const son1 = (e: PointerEvent) => { const p = o.pts.get(e.pointerId); if (!p) return; if (performance.now() - p.t > 90) p.vx = p.vy = 0; t.birak?.(p); o.pts.delete(p.id) }
      L('pointerup', son1); L('pointercancel', son1); L('lostpointercapture', son1); L('contextmenu', e => e.preventDefault())
      // klavye: oklar imleci gezdirir, boşluk basılı tutar
      let kx = -1, ky = -1, kp: Pt | null = null; const goster = () => { const d = im.current; if (d) { d.style.display = 'block'; d.style.transform = `translate(${kx}px,${ky}px) scale(${kp ? .7 : 1})` } }
      L('keydown', e => { if (t.tus?.(e.key, true)) { e.preventDefault(); return } const m: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }, v = m[e.key]; if (kx < 0) { kx = o.w / 2; ky = o.h / 2 } if (v) { e.preventDefault(); const st = e.shiftKey ? 50 : 18; kx = Math.max(4, Math.min(o.w - 4, kx + v[0] * st)); ky = Math.max(4, Math.min(o.h - 4, ky + v[1] * st)); if (kp) git(kp, kx, ky); else t.uzeri?.(kx, ky); goster() } else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); if (!kp) { kp = mk(-7, kx, ky, true); o.pts.set(-7, kp); t.bas?.(kp); goster() } } })
      L('keyup', e => { if (t.tus?.(e.key, false)) return; if ((e.key === ' ' || e.key === 'Enter') && kp) { const p = kp; kp = null; t.birak?.(p); o.pts.delete(-7); goster() } }); L('blur', () => { if (kp) { const p = kp; kp = null; t.birak?.(p); o.pts.delete(-7) } if (im.current) im.current.style.display = 'none' })
      off.push(() => { try { t.kapat?.() } catch { /* kapanıyor */ } const g = c.getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext() })
      raf = requestAnimationFrame(kare)
    }).catch(e => { console.error(e); if (!olu) bl.current?.({ hata: true }) })
    return () => { olu = true; cancelAnimationFrame(raf); off.forEach(f => f()); audio.sus(); kol.current = null }
  }, [])
  useEffect(() => { const k = kol.current; if (!k) return; k.o.dark = isDark(); k.o.azalt = reduced() }, [s])
  return <><canvas ref={r} className="tuval" tabIndex={0} role="application" aria-label={ad} /><div ref={im} className="imlec" aria-hidden="true" /></>
}
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const ez = (u: number) => u * u * (3 - 2 * u)
export const pan = (o: Ortam, x: number) => clamp((x / o.w - .5) * 1.6, -1, 1)
export const parc = () => get().parcacik
export { audio }
