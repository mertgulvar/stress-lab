import { useCallback, useEffect, useRef, useState } from 'react'
import { audio } from '../audio/audio'
import { SAYFALAR, type Sayfa } from '../oda/liste'
import { SON_BOLUM } from '../oda/bolum'
import { Tuval, type Kol } from '../oda/cekirdek'
import { favOdaDegis, oyuncakAc, say, set, useSaved } from '../state/store'
import { I } from './icons'
import { Kupa, KupaSvg, LIG } from './Kupa'
import { ikon, Secenekler } from './Oda'
import { BolumSec, DuzenSec, TurSon, TurUst, useTur, type TurDurum } from './Tur'
const var1 = (b: Sayfa, id?: string) => (id && (b === 'yaris' && id === 'kupa' || SAYFALAR[b].liste.some(o => o.id === id)) ? id : null)
export default function Mini({ b, istek }: { b: Sayfa; istek: { n: number; oy?: string } }) {
  const { ad: baslik, liste: OYUNLAR } = SAYFALAR[b], kupa = b === 'yaris'
  const s = useSaved(), [oy, setOy] = useState<string | null>(() => var1(b, istek.oy)), n0 = useRef(istek.n); useEffect(() => { if (istek.n !== n0.current) { n0.current = istek.n; setOy(var1(b, istek.oy)) } }, [istek])
  if (oy === 'kupa') return <Kupa key={istek.n} cik={() => { setOy(null); audio.fx('tik', .6, 0) }} />
  if (oy) return <Oyun key={oy + istek.n} b={b} id={oy} cik={() => { setOy(null); audio.fx('tik', .6, 0) }} />
  const biten = OYUNLAR.filter(o => (s.bolum[b + '/' + o.id] ?? 0) >= SON_BOLUM).length
  const rk = s.duzen === 'rekor'
  return <div className="sayfa minis"><h1 className="gir-sol">{baslik}</h1><p className="altb"><i id="mini-top" className="topcuk sabit" /><span>{rk ? 'Tek tur, durmadan zorlaşır. Yanana kadar ne toplarsan rekorun o.' : `${OYUNLAR.length} oyun, her biri ${SON_BOLUM} seviye. Hedefe varırsan sıradaki açılır, varamazsan yanarsın.`}{!rk && biten > 0 && ` ${biten} oyunu bitirdin.`}</span></p>
    {kupa && <button className="kupk gir-alt" onClick={() => { audio.fx('tik', .8, 0); setOy('kupa') }} style={{ '--kc': LIG[Math.min(4, s.kupa.lig ?? 0)].c[1] } as React.CSSProperties}><KupaSvg l={Math.min(4, s.kupa.lig ?? 0)} /><span><small>{LIG[Math.min(4, s.kupa.lig ?? 0)].ad}{!!s.kupa.kazan && ` · ${s.kupa.kazan} kupan var`}</small><b>Kupa</b><span>Yedi bilgisayar rakip, dört tur. En sona kalan kupayı alır.</span></span><i>Katıl</i></button>}
    <DuzenSec duzen={s.duzen} sec={duzen => { audio.fx('tik', .7, 0); set({ duzen }) }} />
    <ul className="oyunlar">{OYUNLAR.map((o, i) => { const g = s.bolum[b + '/' + o.id] ?? 0, r = s.rekor[b + '/' + o.id] ?? 0; return <li key={o.id} className={i % 2 ? 'gir-alt' : 'gir-sol'} style={{ animationDelay: Math.min(i, 9) * 34 + 'ms' }}><button className="oyk" onClick={() => { audio.fx('tik', .8, 0); setOy(o.id) }}><img src={ikon(b + '-' + o.id)} alt="" width={240} height={160} loading="lazy" decoding="async" /><b>{o.ad}</b>{rk ? <small className={r ? 'rkr' : ''}>{r ? <>Rekorun <em>{r}</em> {o.rekorBirim ?? o.birim}</> : 'Henüz rekor yok'}</small> : <><small>{g >= SON_BOLUM ? 'Bitirdin' : `${g + 1}. seviyedesin`}</small><span className="ilr" aria-hidden="true"><i style={{ width: g / SON_BOLUM * 100 + '%' }} /></span></>}</button><button className="kalp" aria-pressed={s.favOda.includes(b + '/' + o.id)} aria-label={o.ad + ' favori'} onClick={() => favOdaDegis(b + '/' + o.id)}>{I.kalp}</button></li> })}</ul></div>
}
function Oyun({ b: sy, id, cik }: { b: Sayfa; id: string; cik: () => void }) {
  const o = SAYFALAR[sy].liste.find(x => x.id === id)!, kol = useRef<Kol | null>(null), [bil, setBil] = useState<TurDurum & { hata?: boolean }>({}), b = useRef<Record<string, unknown>>({}), t = useTur(sy + '/' + id, kol), al = t.al
  const [hz, setHz] = useState(sy === 'mini'), [ipg, setIpg] = useState(true); useEffect(() => { setIpg(true); const z = setTimeout(() => setIpg(false), 6000); return () => clearTimeout(z) }, [t.L, t.son, t.duzen]); useEffect(() => { oyuncakAc(sy, id); say('oyun') }, [])
  const bildir = useCallback((x: Record<string, unknown>) => { al(x); let d = false; for (const k in x) if (k !== 'son' && b.current[k] !== x[k]) { b.current[k] = x[k]; d = true } if (d) setBil({ ...b.current }) }, [])
  return <div className="oyunda"><div className="oy-b"><button className="yuvar" onClick={cik} aria-label="Oyunlara dön">{I.geri}</button><h1>{o.ad}</h1><DuzenSec duzen={t.duzen} sec={t.sec} /><BolumSec t={t} /></div>
    <div className="masa"><div className="tuvalk" onPointerDown={() => setIpg(false)}>{hz && <Tuval yap={o.yap} kol={kol} say={say} bildir={bildir} ad={o.ad + '. ' + o.ipucu} ayarlar={{ bolum: t.ayar }} />}{!!bil.hata && <p className="hata">Bu tarayıcıda WebGL2 kapalı, bu oyuncak çizilemiyor. Diğerlerini dene ya da donanım hızlandırmayı aç.</p>}</div>
      <div className="ustk"><TurUst b={bil} birim={o.birim} rekorBirim={o.rekorBirim} hakAd={o.hakAd} /></div>
      {!hz && <div className="sonuc tan"><div className="gir-alt"><img className="kimg" src={ikon(sy + '-' + id)} alt="" width={360} height={240} /><h2>{o.ad}</h2><p>{o.ipucu}</p><div><button className="ana-dug" autoFocus onClick={() => { audio.fx('klik', .8, 0); setHz(true) }}>Başla</button></div></div></div>}
      {sy === 'mini' && ipg && !t.son && <p className="cam ipu ust-ipu">{o.ipucu}</p>}
      <TurSon t={t} b={bil} birim={o.birim} rekorBirim={o.rekorBirim} cik={cik} />
    </div>{o.secenek && <div className="oy-a"><Secenekler liste={o.secenek} v={{}} ver={(k, x) => kol.current?.t.ayar?.(k, x)} /></div>}</div>
}
