import { useCallback, useRef, useState, type MutableRefObject } from 'react'
import { audio } from '../audio/audio'
import type { Kol } from '../oda/cekirdek'
import { SON_BOLUM, type Sonuc } from '../oda/bolum'
import { get, reduced, set } from '../state/store'
import { I } from './icons'
/* Kuralı olan bütün oyunların ortak ekranı: bölüm seçici, hedef, can, hak, süre ve sonuç penceresi. */
export interface TurDurum { puan?: number; hedef?: number; can?: number; hak?: number; sure?: number; istek?: string; istekAlt?: string; cubuk?: number }
export const gecilen = (k: string) => get().bolum[k] ?? 0
const ilkBolum = (k: string) => (gecilen(k) >= SON_BOLUM ? 1 : gecilen(k) + 1)
export function useTur(k: string, kol: MutableRefObject<Kol | null>) {
  const [d, setD] = useState({ k, L: ilkBolum(k), son: null as Sonuc | null }), e = d.k === k ? d : { k, L: ilkBolum(k), son: null }, r = useRef(e); if (d.k !== k) setD(e); r.current = e
  /** oyunun bildirdiği sonuç */
  const al = useCallback((x: Record<string, unknown>) => { if (!('son' in x)) return; const son = x.son as Sonuc | null, { k: a, L } = r.current; if (son?.tip === 'gecti' && L > gecilen(a)) set(s => ({ bolum: { ...s.bolum, [a]: L } })); if (son || r.current.son) setD(r.current = { k: a, L, son }) }, [])
  const git = useCallback((L: number) => { setD(r.current = { k: r.current.k, L, son: null }); kol.current?.t.ayar?.('bolum', L); audio.fx('tik', .7, 0) }, [])
  return { L: e.L, son: e.son, al, git, acik: Math.min(SON_BOLUM, gecilen(k) + 1) }
}
type Tur = ReturnType<typeof useTur>
export function BolumSec({ t }: { t: Tur }) {
  return <div className="bsec" role="group" aria-label="Bölüm"><button aria-label="Önceki bölüm" disabled={t.L <= 1} onClick={() => t.git(t.L - 1)}>{I.geri}</button><span><b>{t.L}</b> / {SON_BOLUM}<small>bölüm</small></span><button aria-label="Sonraki bölüm" disabled={t.L >= t.acik} onClick={() => t.git(t.L + 1)}>{I.geri}</button></div>
}
export function TurUst({ b, birim, hakAd }: { b: TurDurum; birim: string; hakAd?: string }) {
  if (!b.hedef || b.hedef > 1e6) return null
  return <><div className="cam olc hdf"><b>{b.puan ?? 0}<i> / {b.hedef}</i></b><small>{birim}</small></div>
    {(b.can ?? -1) >= 0 && <div className={'cam olc can' + (b.can === 1 ? ' az' : '')} role="img" aria-label={`${b.can} can kaldı`}>{[0, 1, 2].map(i => <i key={i} className={i < b.can! ? 'dolu' : ''}>{I.kalp}</i>)}</div>}
    {(b.hak ?? -1) >= 0 && <div className={'cam olc' + (b.hak! <= 2 ? ' az' : '')}><b>{b.hak}</b><small>{hakAd ?? 'hamle kaldı'}</small></div>}
    {(b.sure ?? -1) >= 0 && <div className={'cam olc sure' + (b.sure! <= 5 ? ' az' : '')}><b>{b.sure}</b><small>saniye</small></div>}
    {!!b.istek && <div className="cam olc istek"><b>{b.istek}</b><small>{b.istekAlt}</small></div>}
    {b.cubuk !== undefined && <div className="cam olc guc"><small>ritim</small><span className="cubuk"><i style={{ transform: `scaleX(${b.cubuk})` }} /></span></div>}</>
}
export function TurSon({ t, b, birim, cik }: { t: Tur; b: TurDurum; birim: string; cik?: () => void }) {
  const s = t.son; if (!s) return null; const g = s.tip === 'gecti', bit = g && t.L >= SON_BOLUM
  return <div className={'sonuc ' + s.tip} role="status"><div className={reduced() ? '' : 'gir-alt'}><i className="topcuk" /><h2>{bit ? 'Oyunu bitirdin!' : g ? `${t.L}. bölüm geçti` : 'Yandın'}</h2>
    <p>{bit ? 'On bölümün hepsini geçtin. Eline sağlık.' : g ? 'Sıradaki biraz daha zor.' : <>{s.neden}. {b.puan} / {b.hedef} {birim}.</>}</p>
    <div><button className="ana-dug" autoFocus onClick={() => t.git(bit ? 1 : g ? t.L + 1 : t.L)}>{bit ? 'Baştan oyna' : g ? 'Sonraki bölüm' : 'Tekrar dene'}</button>{!g && t.L > 1 && <button className="oner" onClick={() => t.git(1)}>1. bölümden başla</button>}{g && !bit && <button className="oner" onClick={() => t.git(t.L)}>Bu bölümü yine oyna</button>}{cik && <button className="sd" onClick={cik}>Başka oyun</button>}</div></div></div>
}
