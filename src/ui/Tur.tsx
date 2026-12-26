import { useCallback, useRef, useState, type MutableRefObject } from 'react'
import { audio } from '../audio/audio'
import type { Kol } from '../oda/cekirdek'
import { SON_BOLUM, type Sonuc } from '../oda/bolum'
import { get, reduced, set, useSaved } from '../state/store'
import { I } from './icons'
/* Kuralı olan bütün oyunların ortak ekranı: Seviye ve Rekor düzeni, hedef, can, hak, süre ve sonuç penceresi. */
export interface TurDurum { puan?: number; hedef?: number; rekor?: boolean; can?: number; hak?: number; sure?: number; istek?: string; istekAlt?: string; cubuk?: number }
type Duzen = 'sv' | 'rekor'
interface D { k: string; duzen: Duzen; L: number; son: Sonuc | null; /** bu tur başlamadan önceki rekor */ eski: number }
export const gecilen = (k: string) => get().bolum[k] ?? 0
const ilkBolum = (k: string) => (gecilen(k) >= SON_BOLUM ? 1 : gecilen(k) + 1), rek = (k: string) => get().rekor[k] ?? 0, ilk = (k: string): D => ({ k, duzen: get().duzen, L: ilkBolum(k), son: null, eski: rek(k) })
/** anahtar değişirse (başka oyuncak ya da başka hedef) baştan */
export function useTur(k: string, kol: MutableRefObject<Kol | null>) {
  const [d, setD] = useState<D>(() => ilk(k)), e = d.k === k ? d : ilk(k), r = useRef(e); if (d.k !== k) setD(e); r.current = e
  /** oyunun bildirdiği sonuç */
  const al = useCallback((x: Record<string, unknown>) => {
    if (!('son' in x)) return; const son = x.son as Sonuc | null, c = r.current
    if (son && c.duzen === 'rekor') { const n = son.toplam ?? 0; if (n > rek(c.k)) set(s => ({ rekor: { ...s.rekor, [c.k]: n } })) }
    else if (son?.tip === 'gecti' && c.L > gecilen(c.k)) set(s => ({ bolum: { ...s.bolum, [c.k]: c.L } }))
    if (son || c.son) setD(r.current = { ...c, son })
  }, [])
  const kur = (y: Partial<D>) => { const c = r.current = { ...r.current, ...y, son: null, eski: rek(r.current.k) }; setD(c); kol.current?.t.ayar?.('bolum', c.duzen === 'rekor' ? 'rekor' : c.L); audio.fx('tik', .7, 0) }
  const git = useCallback((L: number) => kur({ L }), []), sec = useCallback((duzen: Duzen) => { if (duzen === r.current.duzen) return; set({ duzen }); kur({ duzen }) }, [])
  return { ...e, al, git, sec, /** oyuna verilecek 'bolum' ayarı */ ayar: e.duzen === 'rekor' ? 'rekor' : e.L, acik: Math.min(SON_BOLUM, gecilen(k) + 1) }
}
type Tur = ReturnType<typeof useTur>
export function DuzenSec({ duzen, sec }: { duzen: Duzen; sec: (d: Duzen) => void }) {
  return <div className="duzen" role="radiogroup" aria-label="Oyun düzeni"><button role="radio" aria-checked={duzen === 'sv'} onClick={() => sec('sv')}>Seviye</button><button role="radio" aria-checked={duzen === 'rekor'} onClick={() => sec('rekor')}>Rekor</button></div>
}
/** seviyede oklu seçici, rekorda en iyi puan */
export function BolumSec({ t }: { t: Tur }) {
  const s = useSaved(); if (t.duzen === 'rekor') return <div className="bsec rk"><span><b>{s.rekor[t.k] ?? 0}</b><small>rekorun</small></span></div>
  return <div className="bsec" role="group" aria-label="Seviye"><button aria-label="Önceki seviye" disabled={t.L <= 1} onClick={() => t.git(t.L - 1)}>{I.geri}</button><span><b>{t.L}</b> / {SON_BOLUM}<small>seviye</small></span><button aria-label="Sonraki seviye" disabled={t.L >= t.acik} onClick={() => t.git(t.L + 1)}>{I.geri}</button></div>
}
export function TurUst({ b, birim, rekorBirim, hakAd }: { b: TurDurum; birim: string; rekorBirim?: string; hakAd?: string }) {
  if (!b.rekor && (!b.hedef || b.hedef > 1e6)) return null
  return <><div className="cam olc hdf"><b>{b.puan ?? 0}{!b.rekor && <i> / {b.hedef}</i>}</b><small>{b.rekor ? rekorBirim ?? birim : birim}</small></div>
    {(b.can ?? -1) >= 0 && <div className={'cam olc can' + (b.can === 1 ? ' az' : '')} role="img" aria-label={`${b.can} can kaldı`}>{[0, 1, 2].map(i => <i key={i} className={i < b.can! ? 'dolu' : ''}>{I.kalp}</i>)}</div>}
    {(b.hak ?? -1) >= 0 && <div className={'cam olc' + (b.hak! <= 2 ? ' az' : '')}><b>{b.hak}</b><small>{hakAd ?? 'hamle kaldı'}</small></div>}
    {(b.sure ?? -1) >= 0 && <div className={'cam olc sure' + (b.sure! <= 5 ? ' az' : '')}><b>{b.sure}</b><small>saniye</small></div>}
    {!!b.istek && <div className="cam olc istek"><b>{b.istek}</b><small>{b.istekAlt}</small></div>}
    {b.cubuk !== undefined && <div className="cam olc guc"><small>ritim</small><span className="cubuk"><i style={{ transform: `scaleX(${b.cubuk})` }} /></span></div>}</>
}
export function TurSon({ t, b, birim, rekorBirim, cik }: { t: Tur; b: TurDurum; birim: string; rekorBirim?: string; cik?: () => void }) {
  const s = t.son; if (!s) return null; const baska = cik && <button className="sd" onClick={cik}>Başka oyun</button>, kap = 'sonuc ' + s.tip, ic = reduced() ? '' : 'gir-alt'
  if (t.duzen === 'rekor') {
    const n = s.toplam ?? 0, y = n > t.eski, rb = rekorBirim ?? birim
    return <div className={'sonuc rk ' + (y ? 'gecti' : 'yandi')} role="status"><div className={ic}><i className="topcuk" /><h2>{y ? 'Yeni rekor!' : 'Yandın'}</h2><p className="buyuk"><b>{n}</b> {rb}</p>
      <p>{s.neden}. {y ? (t.eski ? `Eski rekorun ${t.eski} idi.` : 'İlk rekorunu koydun.') : t.eski ? `Rekorun ${t.eski}.` : 'Henüz rekorun yok.'}</p>
      <div><button className="ana-dug" autoFocus onClick={() => t.git(t.L)}>Tekrar dene</button>{baska}</div></div></div>
  }
  const g = s.tip === 'gecti', bit = g && t.L >= SON_BOLUM
  return <div className={kap} role="status"><div className={ic}><i className="topcuk" /><h2>{bit ? 'Oyunu bitirdin!' : g ? `${t.L}. seviye geçti` : 'Yandın'}</h2>
    <p>{bit ? 'Yirmi seviyenin hepsini geçtin. Şimdi rekor sırası.' : g ? 'Sıradaki daha zor.' : <>{s.neden}. {b.puan} / {b.hedef} {birim}.</>}</p>
    <div><button className="ana-dug" autoFocus onClick={() => (bit ? t.sec('rekor') : t.git(g ? t.L + 1 : t.L))}>{bit ? 'Rekora geç' : g ? 'Sonraki seviye' : 'Tekrar dene'}</button>{g && !bit && <button className="oner" onClick={() => t.git(t.L)}>Bu seviyeyi yine oyna</button>}{baska}</div></div></div>
}
