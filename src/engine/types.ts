import type { Frac, V } from './geom'
import type { Soft } from './lattice'
export type G = CanvasRenderingContext2D
export type MatId = 'cam' | 'seramik' | 'plastik' | 'ahsap' | 'karton' | 'metal' | 'kumas' | 'sunger' | 'yiyecek' | 'jole' | 'lastik' | 'kagit' | 'kopuk' | 'tas' | 'buz' | 'sabun'
export type ToolId = 'el' | 'cekic' | 'tokmak' | 'lastik' | 'pres' | 'kesici' | 'sikistirici' | 'sapan' | 'top' | 'boya' | 'yogur' | 'yirtma' | 'igne'
export type PKind = 'toz' | 'kiymik' | 'tuy' | 'kirinti' | 'cam' | 'cekirdek' | 'kagit' | 'kivilcim' | 'damla' | 'kopuk' | 'lif' | 'boncuk' | 'tel' | 'seker' | 'alev'
export type VurucuId = 'cekic' | 'tokmak' | 'lastik' | 'pres' | 'kesici'
export interface Material {
  id: MatId; ad: string
  /** sekme, sürtünme */
  rest: number; fric: number
  /** araçların verdiği hasar çarpanı */
  tool: Record<VurucuId, number>
  /** çarpışma hasarı çarpanı */
  coll: number
  /** kırık yüzeyinin rengi ve kalınlığı */
  cut: string; thick: number
  soft?: Soft
  frac: Frac
  dust?: PKind; dustCol?: string
  /** cam gibi parıldar */
  glint?: number
  cuttable: boolean
  /** darbe çizgisi rengi, tekrar kırılabilen en küçük parça, preste ezilme hızı */
  renk?: string; parcaMin?: number; presHiz?: number
  /** elle yırtılma eşiği (0: yırtılmaz) */
  yirtik?: number
}
/** Hasar basamaklarında olacak işler. Yeni eşya bu fiillerle yazılır, oyun kodu değişmez. */
export type Act =
  | { do: 'detach'; tag: string; n?: [number, number]; near?: number; pop?: number; delay?: number; last?: boolean }
  | { do: 'show' | 'hide' | 'shatter'; tag: string }
  | { do: 'burst'; p: PKind; n: number; speed?: number; col?: string[]; up?: number; at?: V; size?: number; spread?: number }
  | { do: 'stain'; col: string; size: number }
  | { do: 'accordion'; amt: number }
  | { do: 'dent'; dep: number; sig: number; push?: number }
  | { do: 'white'; r: number }
  | { do: 'spin'; tag?: string }
  | { do: 'ropeoff' }
  | { do: 'sound'; id: string; vol?: number }
  | { do: 'delay'; t: number; acts: Act[] }
  /** gizli ipi, yayı ya da şeridi ortaya çıkar */
  | { do: 'rope'; i: number }
  /** bir süre akıt ya da püskürt */
  | { do: 'akit'; p: PKind; n: number; t: number; at: V; yon: V; hiz?: number; col: string[]; size?: number }
  /** kenardan lokma lokma kopar */
  | { do: 'chip'; n: number; r?: number }
  /** kâğıt gibi top olana dek buruştur */
  | { do: 'burus'; amt: number }
  /** sahne ışığı: artı çakar, eksi karartır */
  | { do: 'isik'; v: number }
  /** içinden rastgele küçük bir eşya çıkar */
  | { do: 'esya'; list: string[] }
  /** köpük tanelerini yakındaki eşyalara yapıştır */
  | { do: 'yapis'; col: string }
  /** sıvı bir an kabının biçiminde kalır, sonra düşer */
  | { do: 'asiliSu'; n: number; col: string[] }
  /** havasını kaçırarak uç */
  | { do: 'havakac'; t: number }
  /** dönen parçaları hızlandır ya da durdur */
  | { do: 'don'; k: number }
  /** üstünden geç: yaprak, spiral ve menteşe gibi kısımları başka çizimle değiştir */
  | { do: 'swap'; from: string; to: string }
export interface PartDef {
  id: string; tag?: string; at?: V; poly: V[]; z?: number; mat?: MatId
  draw: (g: G) => void
  /** fizik gövdesine katılsın mı */
  solid?: boolean; hidden?: boolean
  /** sağlamken görünen yan kalınlık ve kırıkken kalınlık */
  side?: number; thick?: number; cut?: string
  /** yalnız üst yüzü çiz (bant gibi yapışık şeritler) */
  topOnly?: boolean
  /** parçalanınca ana parçanın diliminde kalsın */
  carry?: number
  /** ayrı dönen tekerlek */
  axle?: boolean
  frac?: Frac; kg?: number
  /** kendi merkezinde dönme hızı (rad/sn) */
  don?: number
  /** kare animasyonu: [sıra, kare sayısı, saniyedeki kare] */
  kare?: [number, number, number]
  /** hafif: havada süzülür. kaygan: üstüne basan kayar. gez: kopunca yerde döne döne gezer. yatma: kırığı yere yatmaz */
  hafif?: boolean; kaygan?: boolean; gez?: boolean; yatma?: boolean
  /** para: kopunca bozuk para gibi döner. dizilir: üst üste konabilir */
  para?: boolean; dizilir?: boolean
}
export interface RopeDef { from: V; n: number; seg: number; w: number; col: string; dir: V; plug?: string
  /** gizli: rope eylemiyle çıkar. tur: kablo, yay, şerit. rulo: yuvarlandıkça uzar. serbest: çıkınca eşyadan kopuk */
  gizli?: boolean; tur?: 'yay' | 'serit'; rulo?: number; serbest?: boolean; col2?: string }
export interface ItemDef {
  id: string; ad: string; kategori: string; malzeme: MatId; kg: number
  /** tahta çekiçle ortalama darbe sayısı */
  dayanim: number
  imza: string; ses: string
  parts: PartDef[]; ropes?: RopeDef[]
  soft?: Partial<Soft>; cell?: number
  /** her darbede, basamaklarda ve sonda olanlar */
  hit?: Act[]; stages?: { at: number; acts: Act[] }[]; end?: Act[]
  /** shatter: ana parça dağılır, wreck: gövde ezik kalır */
  son: 'shatter' | 'wreck'
  spin?: boolean
  /** eşyaya özel sekme; kirilmaz: hasar almaz; catlak: yumuşak malzemede de çatlak çizgisi görünür */
  /** düşme ve çarpışma hasarı çarpanı (malzemenin yerine) */
  dusme?: number
  sek?: number; kirilmaz?: boolean; catlak?: number
  /** darbede malzeme sesine eklenen özel ses, elle basınca çalan ses */
  vurSes?: string; elSes?: string
  /** patlatma aracıyla patlar */
  hava?: boolean
  /** elle dokununca ya da üstünden geçince olanlar (tutup kaldırmak yerine: gez) */
  dokun?: Act[]; gez?: boolean
  /** yerde sürüklenince iz bırakır */
  iz?: string
  davranis?: 'asili' | 'yuru' | 'ucak' | 'roket' | 'topac' | 'saat' | 'kar' | 'sisir' | 'erir' | 'yoyo' | 'kaygan' | 'ters' | 'fren'
  /** yırtma aracı: şerit şerit mi, ortadan mı */
  yirt?: 'vur'
  onerilen?: ToolId
}
