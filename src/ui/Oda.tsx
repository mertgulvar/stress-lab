import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { audio } from '../audio/audio'
import { ODA, type OdaId } from '../oda/liste'
import { Tuval, type Kol, type Secenek } from '../oda/cekirdek'
import { turkceSes } from '../oda/sakin'
import { favOdaDegis, get, oyuncakAc, say, set, useSaved } from '../state/store'
import { I } from './icons'
import { Kayit } from './Kayit'
import { Doga } from './Muzik'
/** sahnenin kendi sesi: kullanıcı başka ses açtıysa üstüne binmez */
export const SAHNE: Record<string, [string, number]> = { deniz: ['dalga', .6], cam: ['yagmur', .55], yagmur: ['yagmur', .5], somine: ['somine', .7], ruzgar: ['ruzgar', .6], yildiz: ['gece', .5], zerre: ['gece', .55], dalga: ['dere', .45] }
export const ikon = (k: string) => `./ikon/${k}.webp`
/** Oyuncağın düğmeleri. Hepsi aynı kalıptan çıkar. */
export function Secenekler({ liste, v, ver }: { liste: Secenek[]; v: Record<string, unknown>; ver: (id: string, x: unknown) => void }) {
  const [yz, setYz] = useState<string | null>(null), [mt, setMt] = useState('')
  return <div className="secler">{liste.map(q => q.tip === 'dugme' ? <button key={q.id} className="sd" onClick={() => ver(q.id, 1)}>{q.ad}</button>
    : q.tip === 'ac' ? <button key={q.id} className="sd" aria-pressed={!!v[q.id]} onClick={() => ver(q.id, !v[q.id])}>{q.ad}</button>
      : q.tip === 'kaydir' ? <label key={q.id} className="sk"><span>{q.ad}</span><input type="range" min={q.min} max={q.max} step={q.adim} value={(v[q.id] ?? q.ilk ?? q.min) as number} onChange={e => ver(q.id, +e.target.value)} /></label>
        : q.tip === 'yazi' ? (yz === q.id ? <form key={q.id} className="yz" onSubmit={e => { e.preventDefault(); ver(q.id, mt); setYz(null) }}><input autoFocus maxLength={140} value={mt} placeholder="İçinden geçeni yaz" aria-label="Kağıda yazılacak metin" onChange={e => setMt(e.target.value)} /><button className="sd" aria-pressed="true">Kağıda yaz</button></form> : <button key={q.id} className="sd vurgu" onClick={() => setYz(q.id)}>{I.kalem}{q.ad}</button>)
          : <div key={q.id} className={'ss ' + q.tip} role="radiogroup" aria-label={q.ad}>{q.liste!.map(([k, ad]) => <button key={k} role="radio" aria-checked={v[q.id] === k} aria-label={q.tip === 'renk' && ad === k ? q.ad : ad} title={q.tip === 'renk' ? undefined : q.ad} onClick={() => ver(q.id, k)}>{q.tip === 'renk' && k[0] === '#' ? <i style={{ background: k }} /> : ad}</button>)}</div>)}</div>
}
export default function OdaEkrani({ id, istek, konunca }: { id: OdaId; istek: { n: number; oy?: string; soz?: string }; konunca: (f: () => void) => void }) {
  const oda = ODA.get(id)!, s = useSaved(), bas = () => (istek.oy && oda.liste.some(t => t.id === istek.oy) ? istek.oy! : get().sonOyuncak[id] && oda.liste.some(t => t.id === get().sonOyuncak[id]) && id !== 'mincik' ? get().sonOyuncak[id] : oda.ilk), [sec, setSec] = useState(bas), t = oda.liste.find(x => x.id === sec)!, kol = useRef<Kol | null>(null), [bil, setBil] = useState<Record<string, unknown>>({}), [ipu, setIpu] = useState(true), bir = useRef<Record<string, unknown>>({}), ilk = useRef(true), serit = useRef<HTMLDivElement>(null)
  const once = useMemo(() => Object.fromEntries((t.secenek ?? []).filter(q => q.ilk !== undefined).map(q => [q.id, q.ilk])), [t]), [v, setV] = useState<Record<string, unknown>>(once)
  useEffect(() => { setV(once); setBil({}); bir.current = {}; setIpu(true); oyuncakAc(id, sec); const z = setTimeout(() => setIpu(false), 5200); const r = serit.current, e = r?.querySelector<HTMLElement>('[aria-current="true"]'); if (r && e) { r.scrollLeft = e.offsetLeft - (r.clientWidth - e.offsetWidth) / 2; const y = e.offsetTop; if (y + e.offsetHeight > r.scrollTop + r.clientHeight || y < r.scrollTop) r.scrollTop = y - r.clientHeight / 2 }; return () => clearTimeout(z) }, [sec])
  const n0 = useRef(istek.n); useEffect(() => { if (istek.n !== n0.current) { n0.current = istek.n; if (istek.oy) setSec(istek.oy) } }, [istek])
  // turuncu top odaya konunca oyuncak cevap verir
  useEffect(() => { konunca(() => kol.current?.t.gelis?.()) }, [])
  // sakin sahnelerin kendi sesi
  const sk = id === 'sakin' && s.sahneSes ? SAHNE[sec] : undefined; useEffect(() => { if (!sk) return; const [k, d] = sk; audio.katman(k, Math.max(d, get().katlar[k] ?? 0)); return () => audio.katman(k, get().katlar[k] ?? 0) }, [sk?.[0], s.katlar])
  const bildir = useCallback((o: Record<string, unknown>) => { const b = bir.current; let d = false; for (const k in o) if (b[k] !== o[k]) { b[k] = o[k]; d = true } if (d) setBil({ ...b }) }, []), ver = (k: string, x: unknown) => { setV(q => ({ ...q, [k]: x })); kol.current?.t.ayar?.(k, x); audio.fx('tik', .5, 0) }
  const komb = bil.kombo as number | undefined, [kg, setKg] = useState(0); useEffect(() => { if (!komb || komb < 3) { setKg(0); return } setKg(komb); const z = setTimeout(() => setKg(0), 1400); return () => clearTimeout(z) }, [komb]); ilk.current = false
  const dk = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`, dev = bil.dev as number | undefined, fk = id + '/' + sec
  const liste = (t.secenek ?? []).map(q => q.id === 'basla' ? { ...q, ad: bil.git ? 'Duraklat' : 'Başlat' } : q)
  return <div className={'odam ' + id} style={{ '--oda': oda.renk, '--odak': oda.koyu } as React.CSSProperties}>
    <aside className="raf" ref={serit} aria-label={oda.ad + ' oyuncakları'}><h1>{oda.ad}</h1>{oda.liste.map((x, i) => <button key={x.id} className="kutucuk" aria-current={x.id === sec} onClick={() => { if (x.id !== sec) { audio.fx('tik', .7, 0); setSec(x.id) } }} style={{ animationDelay: Math.min(i, 12) * 26 + 'ms' }}><img src={ikon(id + '-' + x.id)} alt="" width={240} height={160} loading="lazy" decoding="async" /><span>{x.ad}</span></button>)}</aside>
    <div className={'masa' + (id === 'sakin' ? ' yumusak' : '')}>
      <div className="tuvalk" key={sec}><Tuval yap={t.yap} kol={kol} say={say} bildir={bildir} ad={t.ad + '. ' + t.ipucu} ayarlar={once} />{!!bil.hata && <p className="hata">Bu tarayıcıda WebGL2 kapalı, bu oyuncak çizilemiyor. Diğerlerini dene ya da donanım hızlandırmayı aç.</p>}</div>
      <div className="ustk"><div className="cam ad"><b>{t.ad}</b><button className="kalp" aria-pressed={s.favOda.includes(fk)} aria-label={t.ad + ' favori'} onClick={() => favOdaDegis(fk)}>{I.kalp}</button>{id !== 'sakin' && <Kayit key={sec} tuval={() => document.querySelector<HTMLCanvasElement>('.masa canvas.tuval')} />}</div>
        {dev !== undefined && <div className="cam olc"><b>{dev}</b><small>devir/dk · {dev < 6 ? 'duruyor' : dev < 100 ? 'ağır ağır' : dev < 220 ? 'tatlı tatlı' : dev < 380 ? 'hızlı' : 'uçuyor'}</small></div>}
        {bil.sayi !== undefined && (v.hedef ?? '') !== 'yok' && <div className="cam olc"><b>{String(bil.sayi)}</b><small>{v.hedef === 'kule' ? 'kule' : 'isabet'}{(bil.seri as number) > 1 ? ` · üst üste ${bil.seri}` : ''}</small></div>}
        {bil.metre !== undefined && <div className="cam olc"><b>{String(bil.metre)} m</b><small>en uzun {String(bil.rekor ?? bil.metre)} m</small></div>}
        {id === 'sakin' && sec === 'nefes' && bil.kalan !== undefined && <div className="cam olc"><b>{dk(bil.kalan as number)}</b><small>{bil.git ? 'kalan' : bil.bitti ? 'güzeldi, istersen bir tur daha' : 'hazır olunca başlat'}</small></div>}</div>
      {kg > 0 && <div className="kombo" key={kg} aria-hidden="true">{kg}</div>}
      <div className="dip">{istek.soz && istek.n === n0.current && istek.oy === sec && ipu ? <p className="cam ipu" role="status">{istek.soz}</p> : ipu && <p className="cam ipu">{t.ipucu}</p>}
      {(liste.length > 0 || id === 'sakin') && <div className="altk">{liste.length > 0 && <Secenekler liste={liste} v={v} ver={ver} />}{sec === 'nefes' && id === 'sakin' && <button className="sd" aria-pressed={s.nefesSes} onClick={() => { if (!turkceSes()) { bildir({ sesyok: 1 }); return } set({ nefesSes: !s.nefesSes }) }}>{bil.sesyok ? 'Cihazında Türkçe ses yok' : 'Sesli yönlendirme'}</button>}</div>}</div>
      {id === 'sakin' && <details className="cam karisim"><summary>{I.ses}<span>Sesler</span></summary><Doga /><button className="sd" aria-pressed={s.sahneSes} onClick={() => set({ sahneSes: !s.sahneSes })}>Sahnenin kendi sesi</button></details>}
    </div></div>
}
