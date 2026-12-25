import type { Ortam } from './cekirdek'
import { audio } from '../audio/audio'
import { vibrate } from '../state/store'
/* İki kişilik maç: sıra, tur ve puan. Ekrandaki skoru Oda.tsx çizer. Hiçbir sonuç saklanmaz. */
export interface Skor { p: [number, number]; s: number; ust: string; son?: string }
export type Durum = 'hazir' | 'oyna' | 'gec' | 'son'
export class Mac {
  p: [number, number] = [0, 0]; s = 0; tur = 1; d: Durum = 'hazir'; t = 0
  constructor(private o: Ortam, public turlar: number, private hazirSoz: string) { this.yay() }
  yay(ust?: string, son?: string) { this.o.bildir({ iki: { p: [...this.p], s: this.d === 'son' ? -1 : this.s, ust: ust ?? (this.turlar > 1 ? `${this.tur}. tur · ` : '') + this.hazirSoz, son } as Skor }) }
  puan(n: number, k = this.s) { this.p[k] += n }
  /** hamle bitti: kısa bir ara, sonra sıra öbüründe */
  bitti(ust: string) { this.d = 'gec'; this.t = 0; this.yay(ust) }
  sonraki() { if (this.s === 0) this.s = 1; else { this.s = 0; this.tur++ } if (this.tur > this.turlar) { this.kapan(); return } this.d = 'hazir'; this.yay(); audio.fx('tik1', .5, 0, this.s ? 1.3 : 1) }
  kapan() { this.d = 'son'; const [a, b] = this.p; this.yay('Maç bitti', a === b ? 'Berabere' : `Kazanan: Oyuncu ${a > b ? 1 : 2}`); audio.fx('sevin', .7, 0, .9); vibrate(30); this.o.say('kapisma') }
  yeni() { this.p = [0, 0]; this.s = 0; this.tur = 1; this.d = 'hazir'; this.t = 0; this.yay() }
}
