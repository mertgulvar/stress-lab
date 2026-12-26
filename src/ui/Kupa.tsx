import { useCallback, useRef, useState } from 'react'
import { audio } from '../audio/audio'
import { ALANLAR, YARISLAR, type Alan, type YarisT } from '../oda/liste'
import type { Sonuc } from '../oda/bolum'
import { Tuval, type Kol } from '../oda/cekirdek'
import { get, say, set, useSaved } from '../state/store'
import { I } from './icons'
import { ikon } from './Oda'
import { TurUst, type TurDurum } from './Tur'
/* Kupa: tek başına turnuva. Yedi rakibin hepsi bilgisayardır, puanları burada hesaplanır; hiçbir yerde gerçek insan gibi gösterilmez.
   Dört tur, her turda başka bir oyun ve tek can. Tablonun sonundakiler elenir: 8, 6, 4, 2, 1. */
export const LIG: { ad: string; c: [string, string, string]; g: number }[] = [
  { ad: 'Bronz lig', c: ['#ffd9b0', '#c97a3d', '#6d3513'], g: .55 }, { ad: 'Gümüş lig', c: ['#ffffff', '#b4bcc9', '#5c6573'], g: .75 }, { ad: 'Altın lig', c: ['#fff3b8', '#f0b323', '#8a5a05'], g: .95 }, { ad: 'Elmas lig', c: ['#e9fdff', '#5fc9e8', '#1c5f86'], g: 1.18 }, { ad: 'Efsane lig', c: ['#ffd9e6', '#e8417f', '#6b0f37'], g: 1.42 }]
interface Rakip { ad: string; c: string; a: Alan; k: number; sen?: boolean }
const ADLAR: [string, string, Alan][] = [['Demir', '#5d7fa8', 'olcu'], ['Şimşek', '#e0a21a', 'refleks'], ['Kartal', '#a5653a', 'goz'], ['Volkan', '#cf4327', 'refleks'], ['Pusula', '#2f9d8a', 'olcu'], ['Zirve', '#7b62c9', 'hafiza'], ['Atmaca', '#3f8f4d', 'goz']], ELE = [2, 2, 2, 1]
const rst = (a: number, b: number) => a + Math.random() * (b - a), kar = <T,>(a: T[]) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r }
/** dört turda dört ayrı oyun, aynı alandan arka arkaya gelmesin */
const sec4 = () => { const r: YarisT[] = []; for (const y of kar(YARISLAR)) { if (r.length < 4 && r[r.length - 1]?.tur !== y.tur) r.push(y) } for (const y of kar(YARISLAR)) if (r.length < 4 && !r.includes(y)) r.push(y); return r }
export function KupaSvg({ l }: { l: number }) {
  const [a, b, c] = LIG[l].c, k = 'kg' + l
  return <svg viewBox="0 0 120 130" aria-hidden="true"><defs><linearGradient id={k} x1="0" x2="1"><stop offset="0" stopColor={c} /><stop offset=".2" stopColor={b} /><stop offset=".36" stopColor={a} /><stop offset=".56" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient><linearGradient id={k + 'b'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a4038" /><stop offset="1" stopColor="#1b1612" /></linearGradient></defs>
    <path d="M32 22H14c-2 20 6 34 25 38M88 22h18c2 20-6 34-25 38" fill="none" stroke={`url(#${k})`} strokeWidth="7" strokeLinecap="round" /><path d="M28 12h64c1 34-8 56-26 62v14h-12V74C36 68 27 46 28 12Z" fill={`url(#${k})`} /><ellipse cx="60" cy="12" rx="32" ry="6" fill={c} /><ellipse cx="60" cy="11" rx="29" ry="4.200" fill={b} /><path d="M46 88h28l5 12H41Z" fill={`url(#${k})`} /><rect x="33" y="100" width="54" height="22" rx="4" fill={`url(#${k}b)`} /><rect x="46" y="106" width="28" height="10" rx="2" fill={`url(#${k})`} /></svg>
}
type Evre = 'giris' | 'tanit' | 'oyna' | 'tablo' | 'son'
interface Satir { r: Rakip; p: number; el: boolean }
export function Kupa({ cik }: { cik: () => void }) {
  const s = useSaved(), l = Math.min(LIG.length - 1, s.kupa.lig ?? 0), [ev, setEv] = useState<Evre>('giris'), [no, setNo] = useState(0), [oy, setOy] = useState<YarisT[]>(sec4), [ks, setKs] = useState<Rakip[]>([]), [tb, setTb] = useState<Satir[]>([]), [yer, setYer] = useState(0), ligB = useRef(l)
  const basla = () => { audio.fx('klik', .8, 0); ligB.current = Math.min(LIG.length - 1, get().kupa.lig ?? 0); setOy(sec4()); setKs([{ ad: 'Sen', c: '#ff7a1a', a: 'goz', k: 1, sen: true }, ...ADLAR.map(([ad, c, a]) => ({ ad, c, a, k: rst(.72, 1.2) }))]); setNo(0); setEv('tanit'); set(q => ({ kupa: { ...q.kupa, oyna: (q.kupa.oyna ?? 0) + 1 } })) }
  const bitti = useCallback((p: number) => {
    const y = oy[no], g = LIG[ligB.current].g, t: Satir[] = ks.map(r => ({ r, p: r.sen ? p : Math.max(0, Math.round(y.par * g * r.k * (r.a === y.tur ? 1.25 : 1) * rst(.68, 1.3))), el: false })).sort((a, b) => b.p - a.p || (a.r.sen ? -1 : b.r.sen ? 1 : Math.random() - .5))
    t.forEach((q, i) => { q.el = i >= t.length - ELE[no] }); setTb(t); const i = t.findIndex(q => q.r.sen), ben = t[i]; setYer(i + 1); setEv('tablo'); say('kupatur'); setTimeout(() => audio.fx(ben.el ? 'birak' : 'sevin', ben.el ? 1 : .6, 0, ben.el ? .55 : 1), 260)
  }, [oy, no, ks])
  const devam = () => {
    const ben = tb.find(q => q.r.sen)!; audio.fx('tik', .8, 0)
    if (!ben.el && no < 3) { setKs(tb.filter(q => !q.el).map(q => q.r)); setNo(no + 1); setEv('tanit'); return }
    if (!ben.el) { const L = ligB.current; set(q => ({ kupa: { ...q.kupa, kazan: (q.kupa.kazan ?? 0) + 1, efsane: (q.kupa.efsane ?? 0) + (L === 4 ? 1 : 0), lig: Math.min(4, L + 1) } })); audio.fx('sevin', 1, 0) } setEv('son')
  }
  const y = oy[no], kazandi = tb.length > 0 && !tb.find(q => q.r.sen)?.el, L = ligB.current
  return <div className="oyunda kupa"><div className="oy-b"><button className="yuvar" onClick={cik} aria-label="Oyunlara dön">{I.geri}</button><h1>{ev === 'oyna' ? y.ad : 'Kupa'}</h1>{ev !== 'giris' && ev !== 'son' && <span className="kt">{no === 3 ? 'Final' : `${no + 1}. tur`} · {ks.length} yarışmacı</span>}</div>
    {ev === 'oyna' ? <Tur key={no} y={y} bitti={bitti} /> : <div className="kup-g" style={{ '--kc': LIG[ev === 'giris' ? l : L].c[1] } as React.CSSProperties}><div className="kup-i gir-alt" key={ev + no}>
      {ev === 'giris' && <><div className="ksv"><KupaSvg l={l} /></div><h2>{LIG[l].ad}</h2><p>Sen ve yedi bilgisayar rakip. Dört tur, her turda başka bir oyun ve tek can. En az puanı alanlar elenir, sona kalan kupayı kaldırır.</p><ul className="rkp">{ADLAR.map(([ad, c, a]) => <li key={ad}><i style={{ background: c }}>{ad[0]}</i><span><b>{ad}</b><small>güçlü yanı {ALANLAR[a].toLocaleLowerCase('tr')}</small></span></li>)}</ul><button className="ana-dug" autoFocus onClick={basla}>Kupaya katıl</button></>}
      {ev === 'tanit' && <><img className="kimg" src={ikon('yaris-' + y.id)} alt="" width={360} height={240} /><h2>{y.ad}</h2><p>{y.ipucu}</p><p className="kn">{no === 3 ? 'Final: karşında tek rakip var.' : `Son ${ELE[no]} yarışmacı elenir.`} Tek canın var.</p><button className="ana-dug" autoFocus onClick={() => { audio.fx('klik', .8, 0); setEv('oyna') }}>Başla</button></>}
      {ev === 'tablo' && <><h2>{kazandi ? (no === 3 ? 'Final senin!' : 'Turu geçtin') : 'Elendin'}</h2><ol className="ktb">{tb.map((q, i) => <li key={q.r.ad} className={(q.r.sen ? 'sen ' : '') + (q.el ? 'el' : '')} style={{ animationDelay: (tb.length - 1 - i) * 130 + 'ms' }}><em>{i + 1}</em><i style={{ background: q.r.c }}>{q.r.ad[0]}</i><b>{q.r.ad}</b>{q.el && <small>elendi</small>}<strong>{q.p}</strong></li>)}</ol><button className="ana-dug" autoFocus onClick={devam}>{kazandi && no < 3 ? 'Sonraki tur' : 'Devam'}</button></>}
      {ev === 'son' && <><div className={'ksv' + (kazandi ? ' kz' : ' yok')}><KupaSvg l={L} /></div><h2>{kazandi ? 'Kupa senin!' : `${yer}. oldun`}</h2><p>{kazandi ? (L < 4 ? `${LIG[L + 1].ad} açıldı. Oradaki rakipler daha güçlü.` : 'En üst ligin kupasını kaldırdın. Bundan yukarısı yok.') : yer <= 2 ? 'Bir adım kalmıştı. Bir daha dene.' : 'Her kupada oyunlar değişir, yeniden dene.'}</p><div className="ksd"><button className="ana-dug" autoFocus onClick={basla}>{kazandi ? 'Yeni kupa' : 'Yeniden dene'}</button><button className="sd" onClick={cik}>Oyunlara dön</button></div></>}
    </div></div>}</div>
}
function Tur({ y, bitti }: { y: YarisT; bitti: (p: number) => void }) {
  const kol = useRef<Kol | null>(null), b = useRef<Record<string, unknown>>({}), [bil, setBil] = useState<TurDurum & { hata?: boolean }>({}), son = useRef(false), bt = useRef(bitti); bt.current = bitti
  const bildir = useCallback((x: Record<string, unknown>) => { const n = x.son as Sonuc | null | undefined; if (n && !son.current) { son.current = true; bt.current(n.toplam ?? 0); return } let d = false; for (const k in x) if (k !== 'son' && b.current[k] !== x[k]) { b.current[k] = x[k]; d = true } if (d) setBil({ ...b.current }) }, [])
  return <div className="masa"><div className="tuvalk"><Tuval yap={y.yap} kol={kol} say={say} bildir={bildir} ad={y.ad + '. ' + y.ipucu} ayarlar={{ bolum: 'kupa' }} />{!!bil.hata && <p className="hata">Bu tarayıcıda WebGL2 kapalı, bu oyuncak çizilemiyor. Diğerlerini dene ya da donanım hızlandırmayı aç.</p>}</div><div className="ustk"><TurUst b={bil} birim={y.birim} rekorBirim={y.rekorBirim} hakAd={y.hakAd} /></div></div>
}
