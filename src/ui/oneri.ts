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
  { id: 'patpat', soz: 'Patpatın üstünde parmağını gezdir.', esya: ['patpat'], arac: 'el' },
  { id: 'subalonu', soz: 'Su balonlarını iğneyle patlat.', esya: ['subalonu', 'subalonu'], arac: 'igne' },
  { id: 'pinyata', soz: 'Pinyatanın bütün şekerlerini dök.', esya: ['pinyata'], arac: 'cekic' },
  { id: 'gazete', soz: 'Gazeteyi şerit şerit yırt.', esya: ['gazete'], arac: 'yirtma' },
  { id: 'karpuz', soz: 'Karpuzu tokmakla ikiye yar.', esya: ['karpuz'], arac: 'tokmak' },
  { id: 'roket', soz: 'Roketi sapanla gökyüzüne yolla.', esya: ['roket'], arac: 'sapan' },
  { id: 'portakal', soz: 'Portakalları sıkıştırıcıda sık.', esya: ['portakal', 'portakal'], arac: 'sikistirici' },
  { id: 'rafyik', soz: 'Topları yağdır, rafta ne varsa devir.', esya: ['kupa', 'sise', 'vazo'], arac: 'top' },
  { id: 'kil', soz: 'Kili yoğur, parmak izini bırak.', esya: ['kil'], arac: 'yogur' },
  { id: 'saat', soz: 'Bu saatin tik takını sustur.', esya: ['saat'], arac: 'cekic' },
  { id: 'boya', soz: 'Tabakları önce boya, sonra kır.', esya: ['tabak', 'karo'], arac: 'boya' },
  { id: 'yazici', soz: 'Yazıcıyla olan hesabını kapat.', esya: ['yazici'], arac: 'tokmak' },
  { id: 'cark', soz: 'Stres çarkını döndür.', kart: 'mincik' }, { id: 'balon', soz: 'Birkaç balon patlat.', kart: 'patlat' }, { id: 'kagit', soz: 'Bir kâğıdı buruştur, fırlat.', kart: 'kagit' }, { id: 'nefes', soz: 'Üç nefes. Daireyi izle.', kart: 'sakin' }, { id: 'dugme', soz: 'Yanan düğmeye bas, düşünme.', kart: 'mini' },
]
export function sec(): Oneri { const son = get().oneri, a = ONERILER.filter(o => !son.includes(o.id)), o = a[Math.floor(Math.random() * a.length)]; set({ oneri: [o.id, ...son].slice(0, 5) }); return o }
