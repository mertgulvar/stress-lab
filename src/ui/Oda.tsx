import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { audio } from '../audio/audio'
import { ODA, type OdaId } from '../oda/liste'
import { Tuval, type Kol, type Secenek } from '../oda/cekirdek'
import { fotoVar } from '../oda/foto'
import { EN } from '../dil/dil'
import type { Skor } from '../oda/mac'
import { favOdaDegis, get, oyuncakAc, say, set, useSaved } from '../state/store'
import { I } from './icons'
import { Kayit } from './Kayit'
import { Doga } from './Muzik'
/** sahnenin kendi sesi: kullanıcı başka ses açtıysa üstüne binmez */
export const SAHNE: Record<string, [string, number]> = { deniz: ['dalga', .6], cam: ['yagmur', .55], yagmur: ['yagmur', .5], somine: ['somine', .7], ruzgar: ['ruzgar', .6], yildiz: ['gece', .5], zerre: ['gece', .55], dalga: ['dere', .45] }
/* üstünde yazı olan resimlerin İngilizcesi ayrı durur */
export const ikon = (k: string) => `./ikon/${EN && /^(ozel|kagit)-/.test(k) ? 'en/' : ''}${k}.webp`
/** seçilen fotoğraf: küçültülür, yalnız bellekte durur, hiçbir yere gönderilmez */
const fotoAc = async (f: File): Promise<HTMLCanvasElement> => { const url = URL.createObjectURL(f); try { const im = new Image(); im.src = url; await im.decode(); const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k)); c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height); return c } finally { URL.revokeObjectURL(url) } }
/** Oyuncağın düğmeleri. Hepsi aynı kalıptan çıkar. */
export function Secenekler({ liste, v, ver }: { liste: Secenek[]; v: Record<string, unknown>; ver: (id: string, x: unknown) => void }) {
  const [yz, setYz] = useState<string | null>(null), [mt, setMt] = useState(''), [fh, setFh] = useState(false), [fv, setFv] = useState(fotoVar)
  return <div className="secler">{liste.map(q => q.tip === 'dugme' ? <button key={q.id} className="sd" onClick={() => ver(q.id, 1)}>{q.ad}</button>
    : q.tip === 'ac' ? <button key={q.id} className="sd" aria-pressed={!!v[q.id]} onClick={() => ver(q.id, !v[q.id])}>{q.ad}</button>
      : q.tip === 'kaydir' ? <label key={q.id} className="sk"><span>{q.ad}</span><input type="range" min={q.min} max={q.max} step={q.adim} value={(v[q.id] ?? q.ilk ?? q.min) as number} onChange={e => ver(q.id, +e.target.value)} /></label>
        : q.tip === 'yazi' ? (yz === q.id ? <form key={q.id} className="yz" onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setYz(null) } }} onSubmit={e => { e.preventDefault(); ver(q.id, mt.trim()); setYz(null) }}>{q.uzun ? <textarea autoFocus rows={4} maxLength={q.en} value={mt} placeholder={q.yer} aria-label={q.ad} onChange={e => setMt(e.target.value)} /> : <input autoFocus maxLength={q.en ?? 140} value={mt} placeholder={q.yer ?? 'İçinden geçeni yaz'} aria-label={q.ad} onChange={e => setMt(e.target.value)} />}<button className="sd" aria-pressed="true">{q.dug ?? 'Kağıda yaz'}</button></form> : <button key={q.id} className="sd vurgu" onClick={() => { setMt(String(v[q.id] ?? '')); setYz(q.id) }}>{I.kalem}{q.ad}</button>)
          : q.tip === 'dosya' ? <label key={q.id} className="sd vurgu dosya">{I.resim}{fh ? 'Açılamadı, JPG ya da PNG seç' : fv ? 'Fotoğrafı değiştir' : q.ad}<input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) fotoAc(f).then(c => { setFh(false); setFv(true); ver(q.id, c) }, () => setFh(true)) }} /></label>
          : <div key={q.id} className={'ss ' + q.tip} role="radiogroup" aria-label={q.ad}>{q.liste!.map(([k, ad]) => <button key={k} role="radio" aria-checked={v[q.id] === k} aria-label={q.tip === 'renk' && ad === k ? q.ad : ad} title={q.tip === 'renk' ? undefined : q.ad} onClick={() => ver(q.id, k)}>{q.tip === 'renk' && k[0] === '#' ? <i style={{ background: k }} /> : ad}</button>)}</div>)}</div>
}
/** Sana Özel'de saklanmayanlar: o anki hal */
const GECICI = new Set(['bant', 'mod', 'foto'])
export default function OdaEkrani({ id, istek, konunca }: { id: OdaId; istek: { n: number; oy?: string; soz?: string }; konunca: (f: () => void) => void }) {
  const oda = ODA.get(id)!, s = useSaved(), bas = () => (istek.oy && oda.liste.some(t => t.id === istek.oy) ? istek.oy! : get().sonOyuncak[id] && oda.liste.some(t => t.id === get().sonOyuncak[id]) && id !== 'mincik' ? get().sonOyuncak[id] : oda.ilk), [sec, setSec] = useState(bas), t = oda.liste.find(x => x.id === sec)!, kol = useRef<Kol | null>(null), [bil, setBil] = useState<Record<string, unknown>>({}), [ipu, setIpu] = useState(true), bir = useRef<Record<string, unknown>>({}), ilk = useRef(true), serit = useRef<HTMLDivElement>(null)
  const once = useMemo(() => ({ ...Object.fromEntries((t.secenek ?? []).filter(q => q.ilk !== undefined).map(q => [q.id, q.ilk])), ...(id === 'ozel' ? get().ozel[t.kayit ?? t.id] : {}) }) as Record<string, unknown>, [t]), [v, setV] = useState<Record<string, unknown>>(once)
  useEffect(() => { setV(once); setBil({}); bir.current = {}; setIpu(true); oyuncakAc(id, sec); const z = setTimeout(() => setIpu(false), 5200); const r = serit.current, e = r?.querySelector<HTMLElement>('[aria-current="true"]'); if (r && e) { r.scrollLeft = e.offsetLeft - (r.clientWidth - e.offsetWidth) / 2; const y = e.offsetTop; if (y + e.offsetHeight > r.scrollTop + r.clientHeight || y < r.scrollTop) r.scrollTop = y - r.clientHeight / 2 }; return () => clearTimeout(z) }, [sec])
  const n0 = useRef(istek.n); useEffect(() => { if (istek.n !== n0.current) { n0.current = istek.n; if (istek.oy && oda.liste.some(q => q.id === istek.oy)) setSec(istek.oy) } }, [istek])
  // turuncu top odaya konunca oyuncak cevap verir
  useEffect(() => { konunca(() => kol.current?.t.gelis?.()) }, [])
  // sakin sahnelerin kendi sesi
  const sk = id === 'sakin' && s.sahneSes ? SAHNE[sec] : undefined; useEffect(() => { if (!sk) return; const [k, d] = sk; audio.katman(k, Math.max(d, get().katlar[k] ?? 0)); return () => audio.katman(k, get().katlar[k] ?? 0) }, [sk?.[0], s.katlar])
  const sakR = useRef<(k: string, x: unknown) => void>(() => {})
  const bildir = useCallback((o: Record<string, unknown>) => { if (o.deger) { setV(q => ({ ...q, ...(o.deger as object) })); for (const k in o.deger as object) sakR.current(k, (o.deger as Record<string, unknown>)[k]); return } const b = bir.current; let d = false; for (const k in o) if (b[k] !== o[k]) { b[k] = o[k]; d = true } if (d) setBil({ ...b }) }, []), sakla = (k: string, x: unknown) => { if (id === 'ozel' && !GECICI.has(k) && !((sec === 'mektup' || sec === 'sansur') && k === 'yazi') && ['string', 'number', 'boolean'].includes(typeof x) && (t.secenek ?? []).some(q => q.id === k && q.tip !== 'dugme')) { const yer = t.kayit ?? sec; set(s => ({ ozel: { ...s.ozel, [yer]: { ...s.ozel[yer], [k]: x as string } } })) } }, ver = (k: string, x: unknown) => { setV(q => ({ ...q, [k]: x })); sakla(k, x); kol.current?.t.ayar?.(k, x); audio.fx('tik', .5, 0) }
  sakR.current = sakla
  const iki = bil.iki as Skor | undefined, komb = bil.kombo as number | undefined, [kg, setKg] = useState(0); useEffect(() => { if (!komb || komb < 3) { setKg(0); return } setKg(komb); const z = setTimeout(() => setKg(0), 1400); return () => clearTimeout(z) }, [komb]); ilk.current = false
  const dk = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`, dev = bil.dev as number | undefined, fk = id + '/' + sec
  const liste = (t.secenek ?? []).map(q => q.id === 'basla' ? { ...q, ad: bil.git ? 'Duraklat' : 'Başlat' } : q)
  return <div className={'odam ' + id} style={{ '--oda': oda.renk, '--odak': oda.koyu } as React.CSSProperties}>
    <aside className="raf" ref={serit} aria-label={oda.ad + ' oyuncakları'}><h1>{oda.ad}</h1>{oda.liste.map((x, i) => <Fragment key={x.id}>{id === 'ozel' && x.grup !== oda.liste[i - 1]?.grup && <h2 className="grb">{x.grup}</h2>}<button className="kutucuk" aria-current={x.id === sec} onClick={() => { if (x.id !== sec) { audio.fx('tik', .7, 0); setSec(x.id) } }} style={{ animationDelay: Math.min(i, 12) * 26 + 'ms' }}><img src={ikon(id + '-' + x.id)} alt="" width={240} height={160} loading="lazy" decoding="async" /><span>{x.ad}</span></button></Fragment>)}</aside>
    <div className={'masa' + (id === 'sakin' ? ' yumusak' : '')}>
      <div className="tuvalk" key={sec}><Tuval yap={t.yap} kol={kol} say={say} bildir={bildir} ad={t.ad + '. ' + t.ipucu} ayarlar={once} />{!!bil.hata && <p className="hata">Bu tarayıcıda WebGL2 kapalı, bu oyuncak çizilemiyor. Diğerlerini dene ya da donanım hızlandırmayı aç.</p>}</div>
      <div className="ustk"><div className="cam ad"><b>{t.ad}</b><button className="kalp" aria-pressed={s.favOda.includes(fk)} aria-label={t.ad + ' favori'} onClick={() => favOdaDegis(fk)}>{I.kalp}</button>{id !== 'sakin' && id !== 'ozel' && <Kayit key={sec} tuval={() => document.querySelector<HTMLCanvasElement>('.masa canvas.tuval')} />}</div>
        {dev !== undefined && <div className="cam olc"><b>{dev}</b><small>devir/dk · {dev < 6 ? 'duruyor' : dev < 100 ? 'ağır ağır' : dev < 220 ? 'tatlı tatlı' : dev < 380 ? 'hızlı' : 'uçuyor'}</small></div>}
        {bil.sayi !== undefined && !iki && (v.hedef ?? '') !== 'yok' && <div className="cam olc"><b>{String(bil.sayi)}</b><small>{t.birim ?? ((v.hedef === 'kule' ? { birim: 'kule' } : { birim: 'isabet' }).birim)}{(bil.seri as number) > 1 ? ` · üst üste ${bil.seri}` : ''}</small></div>}
        {bil.guc !== undefined && <div className={'cam olc guc' + (iki ? ' orta' : '')}><small>güç</small><span className="cubuk"><i style={{ transform: `scaleX(${(bil.guc as number) / 100})` }} /></span></div>}
        {id === 'sakin' && sec === 'nefes' && bil.kalan !== undefined && <div className="cam olc"><b>{dk(bil.kalan as number)}</b><small>{bil.git ? 'kalan' : bil.bitti ? 'güzeldi, istersen bir tur daha' : 'hazır olunca'}</small></div>}</div>
      {iki && <div className="ikili" role="status"><div className={'cam p1' + (iki.s === 0 ? ' sirada' : '')}><small>Oyuncu 1</small><b>{iki.p[0]}</b></div><p className="cam">{iki.ust}</p><div className={'cam p2' + (iki.s === 1 ? ' sirada' : '')}><small>Oyuncu 2</small><b>{iki.p[1]}</b></div></div>}
      {iki?.son && <div className="mson"><div className="cam"><b>{iki.son}</b><span>{iki.p[0]} - {iki.p[1]}</span><button className="dug" onClick={() => kol.current?.t.ayar?.('ikiyeni', 1)}>Bir daha</button></div></div>}
      {kg > 0 && <div className="kombo" key={kg} aria-hidden="true">{kg}</div>}
      <div className="dip">{istek.soz && istek.n === n0.current && istek.oy === sec && ipu ? <p className="cam ipu" role="status">{istek.soz}</p> : bil.not ? <p className="cam ipu" role="status">{bil.not as string}</p> : ipu && <p className="cam ipu">{t.ipucu}</p>}
      {(liste.length > 0 || id === 'sakin') && <div className="altk">{liste.length > 0 && <Secenekler liste={liste} v={v} ver={ver} />}{sec === 'nefes' && id === 'sakin' && <button className="sd" aria-pressed={s.nefesSes} onClick={() => set({ nefesSes: !s.nefesSes })}>Sesli yönlendirme</button>}</div>}</div>
      {id === 'sakin' && <details className="cam karisim"><summary>{I.ses}<span>Sesler</span></summary><Doga /><button className="sd" aria-pressed={s.sahneSes} onClick={() => set({ sahneSes: !s.sahneSes })}>Sahnenin kendi sesi</button></details>}
    </div></div>
}
