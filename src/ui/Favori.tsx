import { BYID } from '../catalog/items'
import { MAT } from '../engine/materials'
import { toggleFav, useSaved } from '../state/store'
import type { Istek, Yol } from './App'
import { I } from './icons'
import { ODA, OYUNLAR, type OdaId } from '../oda/liste'
import { ikon } from './Oda'
import { favOdaDegis } from '../state/store'
import { Thumb } from './thumb'
export default function Favori({ go }: { go: (y: Yol, i?: Omit<Istek, 'n'>) => void }) {
  const s = useSaved(), fav = s.favori.map(i => BYID.get(i)).filter(d => !!d), son = s.son.map(i => BYID.get(i)).filter(d => !!d && !s.favori.includes(d.id)), kart = (d: NonNullable<ReturnType<typeof BYID.get>>, i: number) => <li key={d.id} className={i % 2 ? 'gir-alt' : 'gir-sol'} style={{ animationDelay: i * 36 + 'ms' }}><button className="buyuk" onClick={() => go('yikim', { esya: [d.id], arac: d.onerilen })}><Thumb d={d} w={200} h={150} /><b>{d.ad}</b><small>{MAT[d.malzeme].ad} · {s.kirilan[d.id] ?? 0} kez parçalandı</small></button><button className="kalp" aria-pressed={s.favori.includes(d.id)} aria-label={`${d.ad} favori`} onClick={() => toggleFav(d.id)}>{I.kalp}</button></li>
  return <div className="sayfa fav"><h1 className="gir-sol">Favorilerim</h1>{fav.length ? <ul>{fav.map((d, i) => kart(d!, i))}</ul> : !s.favOda.length && <p className="bos">Bir eşyanın ya da oyuncağın kalbine bas, burada dursun. <button className="ana-dug" onClick={() => go('yikim')}>Yıkım Odası'na gir</button></p>}{s.favOda.length > 0 && <><h2>Oyuncakların</h2><ul>{s.favOda.map((k, i) => { const [a, b] = k.split('/'), o = a === 'mini' ? OYUNLAR.find(q => q.id === b) : ODA.get(a as OdaId)?.liste.find(q => q.id === b); return o && <li key={k} className={i % 2 ? 'gir-alt' : 'gir-sol'} style={{ animationDelay: i * 36 + 'ms' }}><button className="buyuk" onClick={() => go(a as Yol, { oy: b })}><img src={ikon(a + '-' + b)} alt="" width={240} height={160} loading="lazy" /><b>{o.ad}</b><small>{a === 'mini' ? 'Mini Oyunlar' : ODA.get(a as OdaId)!.ad}</small></button><button className="kalp" aria-pressed="true" aria-label={o.ad + ' favori'} onClick={() => favOdaDegis(k)}>{I.kalp}</button></li> })}</ul></>}{son.length > 0 && <><h2>Son kullandıkların</h2><ul>{son.map((d, i) => kart(d!, i))}</ul></>}</div>
}
