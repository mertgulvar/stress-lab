import { useCallback, useEffect, useRef, useState } from 'react'
import { audio } from '../audio/audio'
import { OYUNLAR } from '../oda/liste'
import { SON_BOLUM } from '../oda/bolum'
import { Tuval, type Kol } from '../oda/cekirdek'
import { favOdaDegis, oyuncakAc, say, useSaved } from '../state/store'
import { I } from './icons'
import { ikon, Secenekler } from './Oda'
import { BolumSec, TurSon, TurUst, useTur, type TurDurum } from './Tur'
const var1 = (id?: string) => (id && OYUNLAR.some(o => o.id === id) ? id : null)
export default function Mini({ istek }: { istek: { n: number; oy?: string } }) {
  const s = useSaved(), [oy, setOy] = useState<string | null>(() => var1(istek.oy)), n0 = useRef(istek.n); useEffect(() => { if (istek.n !== n0.current) { n0.current = istek.n; setOy(var1(istek.oy)) } }, [istek])
  if (oy) return <Oyun key={oy + istek.n} id={oy} cik={() => { setOy(null); audio.fx('tik', .6, 0) }} />
  const biten = OYUNLAR.filter(o => (s.bolum['mini/' + o.id] ?? 0) >= SON_BOLUM).length
  return <div className="sayfa minis"><h1 className="gir-sol">Mini Oyunlar</h1><p className="altb"><i id="mini-top" className="topcuk sabit" /><span>{`${OYUNLAR.length} oyun, her biri ${SON_BOLUM} bölüm. Hedefe varırsan ilerlersin, canın, hakkın ya da süren biterse yanarsın.`}{biten > 0 && ` ${biten} oyunu bitirdin.`}</span></p>
    <ul className="oyunlar">{OYUNLAR.map((o, i) => { const g = s.bolum['mini/' + o.id] ?? 0; return <li key={o.id} className={i % 2 ? 'gir-alt' : 'gir-sol'} style={{ animationDelay: Math.min(i, 9) * 34 + 'ms' }}><button className="oyk" onClick={() => { audio.fx('tik', .8, 0); setOy(o.id) }}><img src={ikon('mini-' + o.id)} alt="" width={240} height={160} loading="lazy" decoding="async" /><b>{o.ad}</b><small>{g >= SON_BOLUM ? 'Bitirdin' : g ? `${g + 1}. bölümdesin` : `${SON_BOLUM} bölüm`}</small><span className="ilr" aria-hidden="true"><i style={{ width: g * 10 + '%' }} /></span></button><button className="kalp" aria-pressed={s.favOda.includes('mini/' + o.id)} aria-label={o.ad + ' favori'} onClick={() => favOdaDegis('mini/' + o.id)}>{I.kalp}</button></li> })}</ul></div>
}
function Oyun({ id, cik }: { id: string; cik: () => void }) {
  const o = OYUNLAR.find(x => x.id === id)!, kol = useRef<Kol | null>(null), [bil, setBil] = useState<TurDurum & { hata?: boolean }>({}), b = useRef<Record<string, unknown>>({}), t = useTur('mini/' + id, kol), al = t.al
  const [ipg, setIpg] = useState(true); useEffect(() => { setIpg(true); const z = setTimeout(() => setIpg(false), 6000); return () => clearTimeout(z) }, [t.L, t.son]); useEffect(() => { oyuncakAc('mini', id); say('oyun') }, [])
  const bildir = useCallback((x: Record<string, unknown>) => { al(x); let d = false; for (const k in x) if (k !== 'son' && b.current[k] !== x[k]) { b.current[k] = x[k]; d = true } if (d) setBil({ ...b.current }) }, [])
  return <div className="oyunda"><div className="oy-b"><button className="yuvar" onClick={cik} aria-label="Oyunlara dön">{I.geri}</button><h1>{o.ad}</h1><BolumSec t={t} /></div>
    <div className="masa"><div className="tuvalk" onPointerDown={() => setIpg(false)}><Tuval yap={o.yap} kol={kol} say={say} bildir={bildir} ad={o.ad + '. ' + o.ipucu} ayarlar={{ bolum: t.L }} />{!!bil.hata && <p className="hata">Bu tarayıcıda WebGL2 kapalı, bu oyuncak çizilemiyor. Diğerlerini dene ya da donanım hızlandırmayı aç.</p>}</div>
      <div className="ustk"><TurUst b={bil} birim={o.birim} hakAd={o.hakAd} /></div>
      {ipg && !t.son && <p className="cam ipu ust-ipu">{o.ipucu}</p>}
      <TurSon t={t} b={bil} birim={o.birim} cik={cik} />
    </div>{o.secenek && <div className="oy-a"><Secenekler liste={o.secenek} v={{}} ver={(k, x) => kol.current?.t.ayar?.(k, x)} /></div>}</div>
}
