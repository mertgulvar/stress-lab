import type { ToolId } from '../engine/types'
import { get, set } from '../state/store'
/** Yalnız bugün gerçekten çalışan aktiviteler. */
export interface Oneri { id: string; soz: string; esya?: string[]; arac?: ToolId; oda?: string; oy?: string }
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
  { id: 'brd', soz: 'Topu bardakların altında takip et.', oda: 'yaris', oy: 'bardak' }, { id: 'tkp', soz: 'Parlayan bilyeleri gözden kaçırma.', oda: 'yaris', oy: 'takip' }, { id: 'rfl', soz: 'Işıklar sönünce bas. Kaç milisaniyesin?', oda: 'yaris', oy: 'refleks' }, { id: 'kss', soz: 'Kasayı aç, ibreyi kaçırma.', oda: 'yaris', oy: 'kasa' }, { id: 'olc', soz: 'Şekli tam ortadan kes.', oda: 'yaris', oy: 'olcu' }, { id: 'ipi', soz: 'Karışık iplerden doğru olanı bul.', oda: 'yaris', oy: 'ip' }, { id: 'glg', soz: 'Gölgesinden tanı bakalım.', oda: 'yaris', oy: 'golge' }, { id: 'kup', soz: 'Kupaya katıl, yedi rakibi ele.', oda: 'yaris', oy: 'kupa' },
  { id: 'cark', soz: 'Stres çarkını döndür. Çok bas, uçsun.', oda: 'cark', oy: 'uckol' }, { id: 'spir', soz: 'Spiralin ortasına bak.', oda: 'cark', oy: 'spiral' },
  { id: 'balon', soz: 'Birkaç balon patlat.', oda: 'patlat', oy: 'balon' }, { id: 'devb', soz: 'Dev balonu patlayana kadar şişir.', oda: 'patlat', oy: 'dev' }, { id: 'havaif', soz: 'Gökyüzüne birkaç havai fişek at.', oda: 'patlat', oy: 'havai' }, { id: 'sabunb', soz: 'Birkaç baloncuk patlat.', oda: 'patlat', oy: 'sabun' }, { id: 'patpatn', soz: 'Patpatın üstünde parmağını gezdir.', oda: 'patlat', oy: 'patpat' },
  { id: 'kagit', soz: 'Derdini yaz, buruştur, çöpe at.', oda: 'kagit', oy: 'atis' }, { id: 'yirtk', soz: 'Bir kağıdı lime lime et.', oda: 'kagit', oy: 'yirt' }, { id: 'ogutk', soz: 'Listeyi öğütücüye ver.', oda: 'kagit', oy: 'ogut' }, { id: 'kartonk', soz: 'Kutuyu katla, bantla, ez.', oda: 'kagit', oy: 'karton' },
  { id: 'nefes', soz: 'Bir dakikalık nefes. Daireyi izle.', oda: 'sakin', oy: 'nefes' }, { id: 'denizi', soz: 'Biraz deniz izle.', oda: 'sakin', oy: 'deniz' }, { id: 'sudal', soz: 'Biraz su dalgası izle.', oda: 'sakin', oy: 'dalga' }, { id: 'ates', soz: 'Şöminenin karşısına otur.', oda: 'sakin', oy: 'somine' },
  { id: 'cnv', soz: 'Mankenin göğsüne derdini yaz, sonra vur.', oda: 'ozel', oy: 'manken' }, { id: 'ik1', soz: 'Yanında biri varsa: ışık yanınca ilk vuran alır.', oda: 'ozel', oy: 'duvar2' }, { id: 'ik2', soz: 'İki kişi, üç tur: kim daha çok tahta kıracak?', oda: 'ozel', oy: 'tahta2' }, { id: 'trb', soz: 'Kum torbasına derdini yaz, vur.', oda: 'ozel', oy: 'torba' }, { id: 'drt', soz: 'Dertlerini dart tahtasına diz.', oda: 'ozel', oy: 'dart' }, { id: 'mkt', soz: 'Hiç göndermeyeceğin bir mektup yaz.', oda: 'ozel', oy: 'mektup' }, { id: 'czk', soz: 'Canını sıkanı çiz, sonra kır.', oda: 'ozel', oy: 'cizkir' },
  { id: 'atl', soz: 'Tahtaya bitmeyen işini yaz, tek vuruşta kır.', oda: 'ozel', oy: 'tahta' }, { id: 'isl', soz: 'Hız topunda ritmi bul: sağ sol, sağ sol.', oda: 'ozel', oy: 'hiztopu' }, { id: 'mnc', soz: 'Yanan yastığa vur, düşünme.', oda: 'ozel', oy: 'duvar' }, { id: 'sfn', soz: 'Dertlerini kağıda yaz, sifonu çek.', oda: 'ozel', oy: 'sifon' }, { id: 'krd', soz: 'Dertlerini kara deliğe at.', oda: 'ozel', oy: 'karadelik' }, { id: 'slg', soz: 'Duymak istemediğin sözü silindirle ez.', oda: 'ozel', oy: 'silindir' }, { id: 'kmy', soz: 'Kuma yaz, dalga silsin.', oda: 'ozel', oy: 'kumyazi' }, { id: 'krk', soz: 'Bu akşam ne yapacağına çark karar versin.', oda: 'ozel', oy: 'carkifelek' },
  { id: 'msr', soz: 'Ocağı yak, mısır patlat.', oda: 'patlat', oy: 'misir' }, { id: 'dmg', soz: 'Birkaç kağıda REDDEDİLDİ bas.', oda: 'kagit', oy: 'damga' }, { id: 'glf', soz: 'İki delik golf oyna.', oda: 'mini', oy: 'golf' }, { id: 'brr', soz: 'Boruları bağla, su aksın.', oda: 'mini', oy: 'boru' },
  { id: 'birlesm', soz: 'Topları birleştir, büyüsünler.', oda: 'mini', oy: 'birles' }, { id: 'siral', soz: 'Renkleri tüplere ayır.', oda: 'mini', oy: 'sirala' }, { id: 'dugme', soz: 'Yanan düğmeye bas, düşünme.', oda: 'mini', oy: 'seri' }, { id: 'dilim', soz: 'Havada karpuz dilimle.', oda: 'mini', oy: 'meyve' },
]
export function sec(): Oneri { const son = get().oneri, a = ONERILER.filter(o => !son.includes(o.id)), o = a[Math.floor(Math.random() * a.length)]; set({ oneri: [o.id, ...son].slice(0, 5) }); return o }
/** Rahatlama turu: ruh haline göre dört durak. Süre dayatmaz, hazır olunca geçilir. */
export interface Durak { oda: string; oy?: string; esya?: string[]; arac?: ToolId; soz: string }
export const TURLAR: { id: string; ad: string; muzik: string; durak: Durak[] }[] = [
  { id: 'sinir', ad: 'Sinirliyim', muzik: 'ritim', durak: [{ oda: 'yikim', esya: ['tabak', 'tabak', 'bardak', 'vazo'], arac: 'tokmak', soz: 'Önce kır. Hepsini.' }, { oda: 'ozel', oy: 'torba', soz: 'Seni kızdıran şeyi torbaya yaz, sonra vur.' }, { oda: 'patlat', oy: 'dev', soz: 'Şimdi dev balonu patlayana kadar şişir.' }, { oda: 'sakin', oy: 'nefes', soz: 'Son durak: bir dakika nefes.' }] },
  { id: 'gergin', ad: 'Gerginim', muzik: 'derin', durak: [{ oda: 'kagit', oy: 'yirt', soz: 'Bir kağıdı lime lime et. Omuzların insin.' }, { oda: 'patlat', oy: 'patpat', soz: 'Parmağını gezdir, sırayla patlasın.' }, { oda: 'ozel', oy: 'kumyazi', soz: 'Kuma yavaşça iz bırak.' }, { oda: 'sakin', oy: 'deniz', soz: 'Dalgaları dinle.' }] },
  { id: 'yorgun', ad: 'Yorgunum', muzik: 'uzay', durak: [{ oda: 'sakin', oy: 'somine', soz: 'Otur, ateşe bak.' }, { oda: 'sakin', oy: 'lav', soz: 'Lav lambasına dal.' }, { oda: 'sakin', oy: 'yildiz', soz: 'Birkaç yıldızı birleştir.' }, { oda: 'sakin', oy: 'nefes', soz: 'Yavaşça nefes al.' }] },
  { id: 'sikkin', ad: 'Sıkıldım', muzik: 'kristal', durak: [{ oda: 'patlat', oy: 'havai', soz: 'Gökyüzünü renklendir.' }, { oda: 'mini', oy: 'meyve', soz: 'Havadakileri dilimle.' }, { oda: 'yaris', oy: 'bardak', soz: 'Topu gözünle takip et.' }, { oda: 'mini', oy: 'birles', soz: 'Topları büyüt.' }] },
  { id: 'dolu', ad: 'Kafam dolu', muzik: 'piyano', durak: [{ oda: 'ozel', oy: 'mektup', soz: 'Aklındakini yaz, yak gitsin.' }, { oda: 'mini', oy: 'sirala', soz: 'Birkaç rengi yerine koy.' }, { oda: 'sakin', oy: 'dalga', soz: 'Suya dokun, halkaları izle.' }, { oda: 'sakin', oy: 'cam', soz: 'Camdaki buğuyu sil.' }] },
]
