import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { audio } from '../audio/audio'
import { get, reduced, set, useSaved } from '../state/store'
import type { ToolId } from '../engine/types'
import { fly, hideFly, rectOf, tempo, type At } from './ball'
import { Home } from './Home'
import { I } from './icons'
import { sec, type Oneri } from './oneri'
const load = () => import('./Yikim'); const Yikim = lazy(load); const Favori = lazy(() => import('./Favori')); const Ayar = lazy(() => import('./Ayar'))
export type Yol = 'ana' | 'yikim' | 'favoriler' | 'ayarlar'
export interface Istek { n: number; esya?: string[]; arac?: ToolId; soz?: string }
const YOL: [Yol, string, keyof typeof I][] = [['ana', 'Ana Sayfa', 'ev'], ['yikim', 'Yıkım Odası', 'cekic'], ['favoriler', 'Favoriler', 'kalp'], ['ayarlar', 'Ayarlar', 'ayar']]
const fromHash = (): Yol => { const h = location.hash.slice(1); return (YOL.find(y => y[0] === h)?.[0] ?? 'ana') }
export function App() {
  const s = useSaved(), [yol, setYol] = useState<Yol>(fromHash), [cik, setCik] = useState(false), [istek, setIstek] = useState<Istek>({ n: 0 }), [odak, setOdak] = useState<{ k: string; soz: string; n: number } | null>(null), topAt = useRef<() => At | null>(() => null), cur = useRef(yol); cur.current = yol
  useEffect(() => { const t = setTimeout(load, 900); return () => clearTimeout(t) }, [])
  useEffect(() => { audio.ambient(yol === 'yikim' || yol === 'ana') }, [yol])
  const go = useCallback((y: Yol, i?: Omit<Istek, 'n'>) => {
    if (i || y === 'yikim') setIstek(o => ({ n: o.n + 1, ...i })); if (y === cur.current) return
    const from = (cur.current === 'yikim' ? topAt.current() : null) ?? rectOf('#nokta') ?? rectOf('#marka-top') ?? { x: innerWidth / 2, y: 40, r: 10 }, k = tempo(cur.current + y), sw = () => { setCik(false); setYol(y); if (location.hash.slice(1) !== y) history.pushState(null, '', '#' + y); window.scrollTo(0, 0) }
    if (reduced()) { hideFly(); sw(); return }
    audio.fx('savur', .5, 0)
    if (y === 'yikim') { setCik(true); fly(from, { x: innerWidth / 2, y: -60, r: 24 }, 300 * k, 30); setTimeout(sw, 210 * k) }
    else { sw(); requestAnimationFrame(() => requestAnimationFrame(() => { const to = rectOf(y === 'ana' ? '#nokta' : '#marka-top'); if (!to) return; const q = document.querySelector<HTMLElement>(y === 'ana' ? '#nokta' : '#marka-top')!; q.style.visibility = 'hidden'; fly(from, to, 420 * k, 90, () => { q.style.visibility = ''; q.animate([{ transform: 'scale(1.35,.62)' }, { transform: 'scale(.9,1.12)', offset: .45 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); audio.fx('top', .5, 0) }) })) }
  }, [])
  useEffect(() => { const f = () => { hideFly(); setCik(false); setYol(fromHash()) }; window.addEventListener('popstate', f); window.addEventListener('hashchange', f); return () => { window.removeEventListener('popstate', f); window.removeEventListener('hashchange', f) } }, [])
  const oner = useCallback(() => { const o: Oneri = sec(); audio.fx('tik', 1, 0); if (o.kart) { go('ana'); setOdak(q => ({ k: o.kart!, soz: o.soz, n: (q?.n ?? 0) + 1 })) } else go('yikim', { esya: o.esya, arac: o.arac, soz: o.soz }) }, [go])
  return <div className={'app y-' + yol + (cik ? ' cikis' : '')}>
    <header className="ust">
      <button className="marka" onClick={() => go('ana')} aria-label="Stress Lab, ana sayfa"><span>STRESS LAB</span><i id="marka-top" className="topcuk sabit" /></button>
      <nav aria-label="Bölümler">{YOL.map(([y, ad, ic]) => <button key={y} aria-current={yol === y ? 'page' : undefined} onClick={() => go(y)}>{I[ic]}<span>{ad}</span></button>)}</nav>
      <button className="yuvar" aria-label={s.ses ? 'Sesi kapat' : 'Sesi aç'} aria-pressed={!s.ses} onClick={() => set({ ses: !get().ses })}>{s.ses ? I.ses : I.sessiz}</button>
    </header>
    <main key={yol}><Suspense fallback={<div className="bekle" />}>{yol === 'ana' ? <Home go={go} oner={oner} odak={odak} /> : yol === 'yikim' ? <Yikim istek={istek} oner={oner} top={topAt} /> : yol === 'favoriler' ? <Favori go={go} /> : <Ayar />}</Suspense></main>
  </div>
}
