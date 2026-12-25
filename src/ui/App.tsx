import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { audio } from '../audio/audio'
import { PARCALAR } from '../audio/muzik'
import type { OdaId } from '../oda/liste'
import { get, odaGir, reduced, set, useSaved } from '../state/store'
import type { ToolId } from '../engine/types'
import { fly, hideFly, rectOf, tempo, type At } from './ball'
import { DIGER, dilSec } from '../dil/dil'
import { Home } from './Home'
import { I } from './icons'
import { Muzik } from './Muzik'
import { sesTuru } from '../yerel'
import { sec, TURLAR, type Oneri } from './oneri'
const load = () => import('./Yikim'); const Yikim = lazy(load), Favori = lazy(() => import('./Favori')), Ayar = lazy(() => import('./Ayar')), odaYukle = () => import('./Oda'), OdaE = lazy(odaYukle), Mini = lazy(() => import('./Mini')), Ozet = lazy(() => import('./Ozet'))
export type Yol = 'ana' | 'yikim' | 'ozel' | 'mincik' | 'cark' | 'patlat' | 'kagit' | 'sakin' | 'mini' | 'favoriler' | 'ozet' | 'ayarlar'
export interface Istek { n: number; esya?: string[]; arac?: ToolId; soz?: string; oy?: string }
const YOL: [Yol, string, string, keyof typeof I][] = [['ana', 'Ana Sayfa', 'Ana', 'ev'], ['yikim', 'Yıkım Odası', 'Yıkım', 'cekic'], ['ozel', 'Sana Özel', 'Özel', 'ozel'], ['mincik', 'Mıncıklama', 'Mıncık', 'mincik'], ['cark', 'Çark', 'Çark', 'cark'], ['patlat', 'Patlatma', 'Patlat', 'patlat'], ['kagit', 'Kağıt Odası', 'Kağıt', 'kagit'], ['sakin', 'Sakinleşme', 'Sakin', 'sakin'], ['mini', 'Mini Oyunlar', 'Oyunlar', 'mini'], ['favoriler', 'Favoriler', 'Favoriler', 'kalp'], ['ozet', 'Özetin', 'Özet', 'ozet'], ['ayarlar', 'Ayarlar', 'Ayarlar', 'ayar']]
const ALT: Yol[] = ['ana', 'yikim', 'mincik', 'sakin'], ODALI = new Set<Yol>(['ozel', 'mincik', 'cark', 'patlat', 'kagit', 'sakin'])
/** turuncu top her odada başka bir şeye dönüşür */
const INIS: Record<string, { r: number; ms: number; h: number; b: string }> = { ozel: { r: 78, ms: 480, h: 100, b: 'b-ozel' }, mincik: { r: 88, ms: 460, h: 90, b: 'b-mincik' }, cark: { r: 26, ms: 420, h: 110, b: 'b-cark' }, patlat: { r: 74, ms: 560, h: 60, b: 'b-patlat' }, kagit: { r: 40, ms: 480, h: 130, b: 'b-kagit' }, sakin: { r: 96, ms: 950, h: 0, b: 'b-sakin' } }
const fromHash = (): Yol => { const h = location.hash.slice(1); return (YOL.find(y => y[0] === h)?.[0] ?? 'ana') }
export function App() {
  const s = useSaved(), [yol, setYol] = useState<Yol>(fromHash), [cik, setCik] = useState(false), [istek, setIstek] = useState<Istek>({ n: 0 }), [mz, setMz] = useState(false), [dh, setDh] = useState(false), [tur, setTur] = useState<{ id: string; i: number } | null>(null), topAt = useRef<() => At | null>(() => null), cur = useRef(yol), konan = useRef<() => void>(() => {}); cur.current = yol
  useEffect(() => { const t = setTimeout(() => { load(); setTimeout(odaYukle, 1500) }, 900); return () => clearTimeout(t) }, [])
  useEffect(() => { audio.ambient(yol === 'yikim' || yol === 'ana'); if (yol !== 'ana' && !['favoriler', 'ozet', 'ayarlar'].includes(yol)) odaGir(yol); setDh(false); setMz(false) }, [yol])
  // müzik ve doğa sesleri kayıttan
  useEffect(() => { audio.muzik(s.parca) }, [s.parca]); const calar = !!s.parca || Object.values(s.katlar).some(v => v > 0) || yol === 'sakin'; useEffect(() => sesTuru(s.ses, calar), [s.ses, calar]); const kt = useRef<Record<string, number>>({}); useEffect(() => { for (const k of new Set([...Object.keys(kt.current), ...Object.keys(s.katlar)])) if (kt.current[k] !== s.katlar[k]) audio.katman(k, s.katlar[k] ?? 0); kt.current = s.katlar }, [s.katlar])
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMz(false); setDh(false) } }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f) }, [])
  const go = useCallback((y: Yol, i?: Omit<Istek, 'n'>) => {
    setDh(false); setMz(false); if (i || y !== cur.current) setIstek(o => ({ n: o.n + 1, ...i })); if (y === cur.current) return
    const from = (cur.current === 'yikim' ? topAt.current() : null) ?? rectOf('#nokta') ?? rectOf('#marka-top') ?? { x: innerWidth / 2, y: 40, r: 10 }, k = tempo(cur.current + y), sw = () => { setCik(false); setYol(y); if (location.hash.slice(1) !== y) history.pushState(null, '', '#' + y); window.scrollTo(0, 0) }
    if (reduced()) { hideFly(); sw(); return }
    audio.fx('savur', y === 'sakin' ? .15 : .5, 0)
    if (y === 'yikim') { setCik(true); fly(from, { x: innerWidth / 2, y: -60, r: 24 }, 300 * k, 30); setTimeout(sw, 210 * k) }
    else if (ODALI.has(y)) { const n = INIS[y]; sw(); requestAnimationFrame(() => requestAnimationFrame(() => { const m = rectOf('.masa'), dar = innerWidth < 761, x = m ? m.x : innerWidth / 2, yy = m ? m.y : innerHeight / 2; fly(from, { x, y: yy, r: n.r * (dar ? .8 : 1) }, n.ms * (y === 'sakin' ? 1 : k), n.h, () => konan.current(), n.b) })) }
    else { sw(); requestAnimationFrame(() => requestAnimationFrame(() => { const q = document.querySelector<HTMLElement>(y === 'ana' ? '#nokta' : y === 'mini' && document.querySelector('#mini-top') ? '#mini-top' : '#marka-top'), to = q && rectOf('#' + q.id); if (!q || !to) return; q.style.visibility = 'hidden'; fly(from, to, 420 * k, 90, () => { q.style.visibility = ''; q.animate([{ transform: 'scale(1.35,.62)' }, { transform: 'scale(.9,1.12)', offset: .45 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); audio.fx('top', .5, 0) }) })) }
  }, [])
  useEffect(() => { const f = () => { hideFly(); setCik(false); setIstek(o => ({ n: o.n + 1 })); setYol(fromHash()) }; window.addEventListener('popstate', f); window.addEventListener('hashchange', f); return () => { window.removeEventListener('popstate', f); window.removeEventListener('hashchange', f) } }, [])
  const oner = useCallback(() => { const o: Oneri = sec(); audio.fx('tik', 1, 0); setTur(null); if (o.oda) go(o.oda as Yol, { oy: o.oy, soz: o.soz }); else go('yikim', { esya: o.esya, arac: o.arac, soz: o.soz }) }, [go])
  const durak = (id: string, i: number) => { const t = TURLAR.find(q => q.id === id)!, d = t.durak[i]; if (!d) { setTur(null); go('ana'); return } setTur({ id, i }); if (i === 0 && !get().parca) set({ parca: t.muzik }); go(d.oda as Yol, { oy: d.oy, esya: d.esya, arac: d.arac, soz: d.soz }) }
  const t = tur && TURLAR.find(q => q.id === tur.id), par = PARCALAR.find(p => p.id === s.parca), dug = (y: Yol) => { const [, ad, kisa, ic] = YOL.find(q => q[0] === y)!; return <button key={y} aria-current={yol === y ? 'page' : undefined} aria-label={ad} title={ad} onClick={() => go(y)}>{I[ic]}<span>{kisa}</span></button> }
  return <div className={'app y-' + yol + (cik ? ' cikis' : '') + (tur ? ' turda' : '')}>
    <header className="ust">
      <button className="marka" onClick={() => go('ana')} aria-label="Stress Lab, ana sayfa"><span>STRESS LAB</span><i id="marka-top" className="topcuk sabit" /></button>
      <nav aria-label="Bölümler">{YOL.map(([y]) => <div key={y} className={(ALT.includes(y) ? 'alt4' : 'gizli') + (YOL.findIndex(q => q[0] === y) > 8 ? ' ikonlu' : '')}>{dug(y)}</div>)}<div className="dahad"><button aria-expanded={dh} aria-current={!ALT.includes(yol) ? 'page' : undefined} onClick={() => { setDh(!dh); setMz(false) }}>{I.daha}<span>Daha fazla</span></button></div></nav>
      <div className="sag"><button className="yuvar dild" lang={DIGER.kisa.toLowerCase()} aria-label={DIGER.ad} title={DIGER.ad} onClick={() => dilSec(DIGER.kisa === 'EN' ? 'en' : 'tr')}>{DIGER.kisa}</button><button className={'yuvar mzk' + (s.parca ? ' calan' : '')} aria-label={par ? `Müzik: ${par.ad}` : 'Müzik ve doğa sesleri'} aria-expanded={mz} onClick={() => { setMz(!mz); setDh(false) }}>{I.nota}</button><button className="yuvar" aria-label={s.ses ? 'Sesi kapat' : 'Sesi aç'} aria-pressed={!s.ses} onClick={() => set({ ses: !get().ses })}>{s.ses ? I.ses : I.sessiz}</button></div>
    </header>
    {mz && <><button className="perde" aria-label="Kapat" onClick={() => setMz(false)} /><Muzik kapat={() => setMz(false)} /></>}
    {dh && <><button className="perde" aria-label="Kapat" onClick={() => setDh(false)} /><div className="dahas" role="menu">{YOL.filter(([y]) => !ALT.includes(y)).map(([y, ad, , ic]) => <button key={y} role="menuitem" aria-current={yol === y ? 'page' : undefined} onClick={() => go(y)}>{I[ic]}<span>{ad}</span></button>)}</div></>}
    {t && tur && <div className="turb"><span><b>{t.ad}</b> {tur.i + 1}/{t.durak.length}</span><p>{t.durak[tur.i].soz}</p><button className="sd" aria-pressed="true" onClick={() => durak(t.id, tur.i + 1)}>{tur.i + 1 < t.durak.length ? 'Sıradaki' : 'Bitir'}</button><button className="yuvar" aria-label="Turdan çık" onClick={() => setTur(null)}>{I.eksi}</button></div>}
    <main key={yol}><Suspense fallback={<div className="bekle" />}>{yol === 'ana' ? <Home go={go} oner={oner} tur={id => durak(id, 0)} /> : yol === 'yikim' ? <Yikim istek={istek} oner={oner} top={topAt} /> : yol === 'favoriler' ? <Favori go={go} /> : yol === 'ozet' ? <Ozet go={(y, i) => go(y as Yol, i)} /> : yol === 'ayarlar' ? <Ayar /> : yol === 'mini' ? <Mini istek={istek} /> : <OdaE id={yol as OdaId} istek={istek} konunca={f => { konan.current = f }} />}</Suspense></main>
  </div>
}
