import { useCallback, useEffect, useRef, useState } from 'react'
import { audio } from '../audio/audio'
import { OYUNLAR } from '../oda/liste'
import { Tuval, type Kol } from '../oda/cekirdek'
import { favOdaDegis, get, oyuncakAc, reduced, say, set, useSaved } from '../state/store'
import { I } from './icons'
import { ikon, Secenekler } from './Oda'
const ZOR = ['Kolay', 'Normal', 'Zor'], SON = ['Eline sağlık.', 'Tam yerinde bıraktın.', 'Güzel iş çıktı.', 'Bir nefes al, istersen bir tur daha.', 'Kafan biraz dağıldı mı?']
const var1 = (id?: string) => (id && OYUNLAR.some(o => o.id === id) ? id : null)
export default function Mini({ istek }: { istek: { n: number; oy?: string } }) {
  const s = useSaved(), [oy, setOy] = useState<string | null>(() => var1(istek.oy)), n0 = useRef(istek.n); useEffect(() => { if (istek.n !== n0.current) { n0.current = istek.n; setOy(var1(istek.oy)) } }, [istek])
  const topl = Object.values(s.rekor).length
  if (oy) return <Oyun key={oy + istek.n} id={oy} cik={() => { setOy(null); audio.fx('tik', .6, 0) }} />
  return <div className="sayfa minis"><h1 className="gir-sol">Mini Oyunlar</h1><p className="altb"><i id="mini-top" className="topcuk sabit" />{topl ? `${OYUNLAR.length} oyunun ${topl} tanesini denedin. Kaybetmek yok.` : `${OYUNLAR.length} oyun. Kaybetmek yok, istersen süresiz oyna.`}</p>
    <ul className="oyunlar">{OYUNLAR.map((o, i) => <li key={o.id} className={i % 2 ? 'gir-alt' : 'gir-sol'} style={{ animationDelay: Math.min(i, 9) * 34 + 'ms' }}><button className="oyk" onClick={() => { audio.fx('tik', .8, 0); setOy(o.id) }}><img src={ikon('mini-' + o.id)} alt="" width={240} height={160} loading="lazy" decoding="async" /><b>{o.ad}</b><small>{s.rekor[o.id] ? `En iyin ${s.rekor[o.id]} ${o.birim}` : o.sure ? `${o.sure} saniye` : 'Süresiz'}</small></button><button className="kalp" aria-pressed={s.favOda.includes('mini/' + o.id)} aria-label={o.ad + ' favori'} onClick={() => favOdaDegis('mini/' + o.id)}>{I.kalp}</button></li>)}</ul></div>
}
function Oyun({ id, cik }: { id: string; cik: () => void }) {
  const o = OYUNLAR.find(x => x.id === id)!, s = useSaved(), [zor, setZor] = useState(0), [tur, setTur] = useState(0), [bil, setBil] = useState<Record<string, unknown>>({}), [kal, setKal] = useState(o.sure), [son, setSon] = useState<{ p: number; r: boolean; soz: string; bitti: boolean } | null>(null), [sz, setSz] = useState(!o.sure), kol = useRef<Kol | null>(null), b = useRef<Record<string, unknown>>({}), sonr = useRef(son), kr = useRef(kal), bas = useRef(performance.now()); sonr.current = son; kr.current = kal
  const [ipg, setIpg] = useState(true); useEffect(() => { setIpg(true); const z = setTimeout(() => setIpg(false), 6000); return () => clearTimeout(z) }, [tur])
  useEffect(() => { oyuncakAc('mini', id); say('oyun') }, [])
  const kapanis = useCallback((bitti: boolean) => { if (sonr.current) return; const p = (b.current.puan as number) ?? 0, r = p > (get().rekor[id] ?? 0); if (r) set(q => ({ rekor: { ...q.rekor, [id]: p } })); audio.fx('sevin', 1, 0); setSon({ p, r: r && p > 0, soz: SON[Math.floor(Math.random() * SON.length)], bitti }) }, [])
  useEffect(() => { if (sz || son) return; const t = setInterval(() => setKal(k => { if (k <= 1) { clearInterval(t); setTimeout(() => kapanis(false), 0); return 0 } if (k <= 4) audio.fx('tik', .5, 0); return k - 1 }), 1000); return () => clearInterval(t) }, [tur, sz, son])
  const bildir = useCallback((x: Record<string, unknown>) => { Object.assign(b.current, x); if (b.current.bitti) { b.current.bitti = 0; if (performance.now() - bas.current > 1100) setTimeout(() => kapanis(true), 120) } setBil({ ...b.current }); if (!o.sure && x.puan) { const p = x.puan as number; if (p > (get().rekor[id] ?? 0)) set(q => ({ rekor: { ...q.rekor, [id]: p } })) } }, [])
  const yeni = (z = zor, suresiz = !o.sure) => { bas.current = performance.now(); b.current = {}; setBil({}); setSon(null); setSz(suresiz); setKal(o.sure); setTur(t => t + 1); setZor(z); kol.current?.t.ayar?.('zorluk', z) }, puan = (bil.puan as number) ?? 0
  return <div className="oyunda"><div className="oy-b"><button className="yuvar" onClick={cik} aria-label="Oyunlara dön">{I.geri}</button><h1>{o.ad}</h1><div className="uclu" role="radiogroup" aria-label="Zorluk">{ZOR.map((z, i) => <button key={z} role="radio" aria-checked={zor === i} onClick={() => yeni(i, sz)}>{z}</button>)}</div></div>
    <div className="masa"><div className="tuvalk" onPointerDown={() => setIpg(false)}><Tuval yap={o.yap} kol={kol} say={say} bildir={bildir} ad={o.ad + '. ' + o.ipucu} ayarlar={{ zorluk: 0 }} /></div>
      <div className="ustk"><div className="cam olc"><b><i className="topcuk" />{puan}</b><small>{o.birim}{o.kalanli && bil.kalan !== undefined ? ` · ${bil.kalan} ${id === 'boru' ? 'karo kuru' : 'kaldı'}` : ''}</small></div>{!!bil.istek && <div className="cam olc istek"><b>{String(bil.istek)}</b><small>{id === 'slime' ? `%${bil.yuzde ?? 0} doldu` : id === 'golf' ? 'son delik' : 'sıradaki bu'}</small></div>}{!sz && <div className={'cam olc sure' + (kal <= 5 ? ' az' : '')}><b>{kal}</b><small>saniye</small></div>}</div>
      {ipg && !puan && !son && <p className="cam ipu ust-ipu">{o.ipucu}</p>}
      {son && <div className="sonuc" role="status"><div className={reduced() ? '' : 'gir-alt'}><i className="topcuk" /><h2>{son.bitti && o.kalanli ? 'Hepsi bitti!' : !son.p ? 'Süre doldu' : `${son.p} ${o.birim}`}</h2><p>{son.r ? 'Bu cihazdaki en iyin oldu. ' : s.rekor[id] ? `En iyin ${s.rekor[id]} ${o.birim}. ` : ''}{son.soz}</p><div><button className="ana-dug" onClick={() => yeni()}>Bir daha</button><button className="oner" onClick={() => { if (son.bitti) yeni(Math.min(2, zor + 1)); else { setSon(null); setSz(true) } }}>{son.bitti ? (zor < 2 ? 'Zorlaştır' : 'Yeniden diz') : 'Süresiz devam'}</button><button className="sd" onClick={cik}>Başka oyun</button></div></div></div>}
    </div>{(o.secenek || !!o.sure) && <div className="oy-a">{o.secenek && <Secenekler liste={o.secenek} v={{}} ver={(k, x) => kol.current?.t.ayar?.(k, x)} />}{!!o.sure && <button className="sd" onClick={() => { if (son || sz) yeni(zor, !sz); else setSz(true) }}>{sz ? 'Süreli oyna' : 'Süresiz oyna'}</button>}</div>}</div>
}
