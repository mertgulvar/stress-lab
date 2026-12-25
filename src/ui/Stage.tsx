import { useEffect, useRef, useState, type MutableRefObject } from 'react'
import { audio } from '../audio/audio'
import { BYID } from '../catalog/items'
import type { World, WorldEvent, WorldOpts } from '../engine/world'
import { kare } from '../kayit'
import { get, isDark, reduced, useSaved, vibrate } from '../state/store'
/** World ile React arasındaki köprü: boyut, dokunma, klavye, ayarlar. */
export function Stage({ W, hero, cxAt, bandPx, on, ready, label }: { W: MutableRefObject<World | null>; hero?: boolean; cxAt?: number; bandPx?: number; on: (e: WorldEvent) => void; ready: (w: World) => void; label: string }) {
  const cv = useRef<HTMLCanvasElement>(null), cb = useRef(on), s = useSaved(), [hata, setHata] = useState(false); cb.current = on
  useEffect(() => {
    let w: World | null = null, dead = false; const c = cv.current!, off: (() => void)[] = []
    Promise.all([import('../engine/world'), document.fonts.load('700 9px "Onest Variable"', 'QĞŞ').catch(() => 0), document.fonts.load('800 12px "Anybody Variable"', '20').catch(() => 0)]).then(([m]) => {
      if (dead) return; const o: WorldOpts = { snd: audio, hero, cxAt, bandPx, dark: isDark(), reduced: reduced(), intensity: get().animasyon, particles: get().parcacik, vibrate, on: e => cb.current(e), phone: matchMedia('(pointer:coarse)').matches || innerWidth < 760 }
      const sd = new URLSearchParams(location.search).get('tohum'); if (sd) o.seed = +sd
      try { w = new m.World(c, o) } catch { setHata(true); return }
      W.current = w; if (!hero) w.kareSonu = kare; w.hediye = (id, x, y) => { const d = BYID.get(id); if (d && w) w.spawn(d, x, { y, v: -10, grace: 1 }) }; (window as unknown as { __lab: World }).__lab = w
      const ro = new ResizeObserver(() => w && w.resize()); ro.observe(c); off.push(() => ro.disconnect())
      const xy = (e: PointerEvent): [number, number] => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }, L = <K extends keyof HTMLElementEventMap>(k: K, f: (e: HTMLElementEventMap[K]) => void) => { c.addEventListener(k, f, { passive: false }); off.push(() => c.removeEventListener(k, f)) }
      let id = -1
      L('pointerdown', e => { if (id !== -1 || e.button > 0) return; id = e.pointerId; try { c.setPointerCapture(id) } catch { /* sentetik olay */ } w!.down(...xy(e), e.pointerType !== 'mouse') })
      L('pointermove', e => { if (id !== -1 && e.pointerId !== id) return; const q = e.getCoalescedEvents?.() ?? []; for (const p of q.length > 1 ? q : [e]) w!.move(...xy(p), e.pointerType !== 'mouse') })
      const end = (e: PointerEvent) => { if (e.pointerId === id) { id = -1; w!.up(); if (e.pointerType !== 'mouse') w!.leave() } }; L('pointerup', end); L('pointercancel', end); L('lostpointercapture', end); L('pointerleave', () => w!.leave()); L('contextmenu', e => e.preventDefault())
      let kd = false; const st = 26
      L('keydown', e => { const p = w!.ptr, [px, py] = w!.toS(p.x, p.y), mv: Record<string, [number, number]> = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }; if (mv[e.key]) { e.preventDefault(); const k = e.shiftKey ? 2.6 : 1; w!.move(Math.max(4, Math.min(w!.w - 4, px + mv[e.key][0] * k)), Math.max(4, Math.min(w!.h - 4, py + mv[e.key][1] * k))) } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!kd && !e.repeat) { kd = true; w!.down(px, py) } } })
      L('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { kd = false; w!.up() } }); L('blur', () => { if (kd) { kd = false; w!.up() } }); L('focus', () => { if (c.matches(':focus-visible')) { const it = w!.items()[0]; if (it) { const q = w!.toS(it.body.position.x, it.body.bounds.min.y + 30); w!.move(...q) } } })
      w.start(); ready(w)
    }).catch(() => setHata(true))
    return () => { dead = true; off.forEach(f => f()); w?.dispose(); if (W.current === w) W.current = null }
  }, [])
  useEffect(() => { const w = W.current; if (!w) return; w.setDark(isDark()); w.o.reduced = reduced(); w.o.intensity = s.animasyon; w.o.particles = s.parcacik; w.fx.amount = s.parcacik * [1, .65, .4][w.q] }, [s])
  return <><canvas ref={cv} className={'sahne' + (hero ? ' hero' : '')} tabIndex={0} role="application" aria-label={label} />{hata && <p className="hata">Bu tarayıcıda WebGL2 kapalı olduğu için sahne çizilemiyor. Tarayıcını güncelle ya da donanım hızlandırmayı aç.</p>}</>
}
