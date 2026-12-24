import { BYID } from '../catalog/items'
import { MAT } from '../engine/materials'
import { toggleFav, useSaved } from '../state/store'
import type { Istek, Yol } from './App'
import { I } from './icons'
import { Thumb } from './thumb'
export default function Favori({ go }: { go: (y: Yol, i?: Omit<Istek, 'n'>) => void }) {
  const s = useSaved(), fav = s.favori.map(i => BYID.get(i)).filter(d => !!d), son = s.son.map(i => BYID.get(i)).filter(d => !!d && !s.favori.includes(d.id)), kart = (d: NonNullable<ReturnType<typeof BYID.get>>, i: number) => <li key={d.id} className={i % 2 ? 'gir-alt' : 'gir-sol'} style={{ animationDelay: i * 36 + 'ms' }}><button className="buyuk" onClick={() => go('yikim', { esya: [d.id], arac: d.onerilen })}><Thumb d={d} w={200} h={150} /><b>{d.ad}</b><small>{MAT[d.malzeme].ad} · {s.kirilan[d.id] ?? 0} kez parçalandı</small></button><button className="kalp" aria-pressed={s.favori.includes(d.id)} aria-label={`${d.ad} favori`} onClick={() => toggleFav(d.id)}>{I.kalp}</button></li>
  return <div className="sayfa fav"><h1 className="gir-sol">Favorilerim</h1>{fav.length ? <ul>{fav.map((d, i) => kart(d!, i))}</ul> : <p className="bos">Yıkım Odası'nda bir eşyanın kalbine bas, burada dursun. Bir dokunuşla sahneye düşer. <button className="ana-dug" onClick={() => go('yikim')}>Yıkım Odası'na gir</button></p>}{son.length > 0 && <><h2>Son kullandıkların</h2><ul>{son.map((d, i) => kart(d!, i))}</ul></>}</div>
}
