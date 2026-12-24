import type { ToolId } from '../engine/types'
import { get, set } from '../state/store'
/** Yalnız bugün gerçekten çalışan aktiviteler. */
export interface Oneri { id: string; soz: string; esya?: string[]; arac?: ToolId; kart?: string }
export const ONERILER: Oneri[] = [
  { id: 'tabak', soz: 'Bugün biraz tabak kıralım.', esya: ['tabak', 'tabak', 'tabak'], arac: 'cekic' },
  { id: 'koli', soz: 'Karton kutuları ez.', esya: ['koli', 'koli'], arac: 'pres' },
  { id: 'jole', soz: 'Jöleyi küçük küpler kalana kadar kes.', esya: ['jole'], arac: 'kesici' },
  { id: 'klavye', soz: 'Şu klavyeyle son bir kez konuş.', esya: ['klavye'], arac: 'cekic' },
  { id: 'bardak', soz: 'Bardakları kaldır, yere bırak.', esya: ['bardak', 'bardak', 'bardak'], arac: 'el' },
  { id: 'yastik', soz: 'Yastığı tüyleri çıkana kadar döv.', esya: ['yastik'], arac: 'tokmak' },
  { id: 'domates', soz: 'Domatesleri tokmakla patlat.', esya: ['domates', 'domates'], arac: 'tokmak' },
  { id: 'sunger', soz: 'Süngeri dibine kadar ez, kabarmasını izle.', esya: ['sunger'], arac: 'pres' },
  { id: 'tost', soz: 'Tost makinesinden ekmekleri çıkar. Çekiçle.', esya: ['tost'], arac: 'cekic' },
  { id: 'araba', soz: 'Oyuncak arabayı hurdaya çevir.', esya: ['araba'], arac: 'tokmak' },
  { id: 'cark', soz: 'Stres çarkını döndür.', kart: 'mincik' }, { id: 'balon', soz: 'Birkaç balon patlat.', kart: 'patlat' }, { id: 'kagit', soz: 'Bir kâğıdı buruştur, fırlat.', kart: 'kagit' }, { id: 'nefes', soz: 'Üç nefes. Daireyi izle.', kart: 'sakin' }, { id: 'dugme', soz: 'Yanan düğmeye bas, düşünme.', kart: 'mini' },
]
export function sec(): Oneri { const son = get().oneri, a = ONERILER.filter(o => !son.includes(o.id)), o = a[Math.floor(Math.random() * a.length)]; set({ oneri: [o.id, ...son].slice(0, 5) }); return o }
