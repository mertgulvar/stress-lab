import type { Frac, V } from './geom'
import type { Soft } from './lattice'
export type G = CanvasRenderingContext2D
export type MatId = 'cam' | 'seramik' | 'plastik' | 'ahsap' | 'karton' | 'metal' | 'kumas' | 'sunger' | 'yiyecek' | 'jole' | 'lastik'
export type ToolId = 'el' | 'cekic' | 'tokmak' | 'lastik' | 'pres' | 'kesici'
export type PKind = 'toz' | 'kiymik' | 'tuy' | 'kirinti' | 'cam' | 'cekirdek' | 'kagit' | 'kivilcim' | 'damla' | 'kopuk' | 'lif'
export interface Material {
  id: MatId; ad: string
  /** sekme, sürtünme */
  rest: number; fric: number
  /** araçların verdiği hasar çarpanı */
  tool: Record<Exclude<ToolId, 'el'>, number>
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
}
export interface RopeDef { from: V; n: number; seg: number; w: number; col: string; dir: V; plug?: string }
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
  onerilen?: ToolId
}
