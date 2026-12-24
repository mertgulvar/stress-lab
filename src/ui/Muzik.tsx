import { PARCALAR } from '../audio/muzik'
import { set, useSaved } from '../state/store'
import { I } from './icons'
export const DOGA: [string, string][] = [['yagmur', 'Yağmur'], ['dalga', 'Dalga'], ['ruzgar', 'Rüzgar'], ['somine', 'Şömine'], ['dere', 'Dere'], ['gece', 'Gece']]
/** Doğa sesleri üst üste açılır; her birinin kendi düzeyi var. */
export function Doga() {
  const s = useSaved(), ayar = (k: string, v: number) => set(q => { const n = { ...q.katlar }; if (v <= 0) delete n[k]; else n[k] = v; return { katlar: n } })
  return <div className="doga" role="group" aria-label="Doğa sesleri">{DOGA.map(([k, ad]) => { const v = s.katlar[k] ?? 0; return <div key={k} className={'dg' + (v ? ' ac' : '')}><button aria-pressed={v > 0} onClick={() => ayar(k, v ? 0 : .6)}>{I[k as 'dalga']}<span>{ad}</span></button><input type="range" min={0} max={1} step={.05} value={v} aria-label={ad + ' düzeyi'} onChange={e => ayar(k, +e.target.value)} /></div> })}</div>
}
export function Muzik({ kapat }: { kapat: () => void }) {
  const s = useSaved(), cal = (id: string) => set({ parca: s.parca === id ? '' : id, ...(s.ses ? {} : { ses: true }) })
  return <div className="muzik" role="dialog" aria-label="Müzik ve doğa sesleri"><div className="mz-b"><h2>Müzik</h2><button className="yuvar" aria-label="Kapat" onClick={kapat}>{I.eksi}</button></div>
    <ul className="parcalar">{PARCALAR.map(p => <li key={p.id}><button aria-pressed={s.parca === p.id} onClick={() => cal(p.id)}><i>{s.parca === p.id ? I.dur : I.cal}</i><span><b>{p.ad}</b><small>{p.alt}</small></span></button></li>)}</ul>
    <label className="satir"><span>Müzik düzeyi</span><input type="range" min={0} max={1} step={.05} value={s.muzik} onChange={e => set({ muzik: +e.target.value })} /></label>
    <h2>Doğa sesleri</h2><Doga /></div>
}
