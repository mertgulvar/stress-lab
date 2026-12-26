import type { Ortam, Oyuncak, Yap } from './cekirdek'
import { audio } from '../audio/audio'
import { vibrate } from '../state/store'
/* Bütün oyunların ortak kuralı: 10 bölüm var, her bölümün bir hedefi var. Hedefe varırsan bölüm geçilir ve oyun zorlaşır;
   canın, hakkın ya da süren biterse yanarsın. Oyun yalnız arti / hata / harca der, gerisini burası yürütür. */
export const SON_BOLUM = 10
export interface Sonuc { tip: 'gecti' | 'yandi'; neden: string; no: number }
export interface Kural { can?: number; hak?: number; sure?: number }
export class Bolum {
  L = 1; puan = 0; hedef = 1; can = -1; hak = -1; kalan = 0; sureli = false; bit = false; no = 0
  private bekle = 0; private sn = -1; private t = 0; private son: Sonuc | null = null; private ek: Record<string, unknown> = {}
  constructor(private o: Ortam) {}
  /** 0: ilk bölüm, 1: son bölüm */
  get u() { return (this.L - 1) / (SON_BOLUM - 1) }
  /** bölüme göre değer: ya on değerli liste, ya iki uç */
  v(a: number[]) { return a.length === 2 ? a[0] + (a[1] - a[0]) * this.u : a[Math.min(a.length, this.L) - 1] }
  basla(hedef: number, k: Kural = {}, ek: Record<string, unknown> = {}) { this.no++; this.puan = 0; this.hedef = Math.max(1, Math.round(hedef)); this.can = k.can ?? -1; this.hak = k.hak ?? -1; this.sureli = !!k.sure; this.kalan = k.sure ?? 0; this.bit = false; this.son = null; this.bekle = 2.6; this.sn = -1; this.ek = ek; this.o.bildir({ son: null, istek: '', istekAlt: '' }); this.yaz() }
  /** sahne kurulurken: henüz hedef yok */
  bos() { this.no++; this.bit = false; this.son = null; this.sureli = false; this.puan = 0; this.hedef = 1e9; this.o.bildir({ son: null }) }
  yaz(ek?: Record<string, unknown>) { if (ek) Object.assign(this.ek, ek); this.o.bildir({ puan: this.puan, hedef: this.hedef, can: this.can, hak: this.hak, sure: this.sureli ? Math.max(0, Math.ceil(this.kalan)) : -1, ...this.ek }) }
  /** ilk dokunuşta saat işler */
  dokun() { this.bekle = 0 }
  arti(n = 1) { if (this.bit) return; this.puan += n; if (this.puan >= this.hedef) { this.puan = Math.max(this.hedef, this.puan); this.gec() } this.yaz() }
  /** toplam değişen oyunlar için (en büyük top gibi) */
  olc(n: number) { if (this.bit || n === this.puan) return; this.puan = n; if (n >= this.hedef) this.gec(); this.yaz() }
  hata(neden: string) { if (this.bit) return; this.can--; audio.fx('salter', .7, 0, .7); vibrate(40); if (this.can <= 0) { this.can = 0; this.yan(neden) } this.yaz() }
  harca() { if (this.bit || this.hak < 0) return; this.hak = Math.max(0, this.hak - 1); this.yaz() }
  gec(ms = 650) { if (this.bit) return; this.bit = true; this.t = ms / 1000; this.son = { tip: 'gecti', neden: '', no: this.no } }
  yan(neden: string, ms = 700) { if (this.bit) return; this.bit = true; this.t = ms / 1000; this.son = { tip: 'yandi', neden, no: this.no } }
  step(dt: number) {
    if (this.bit) { if (this.son && (this.t -= dt) <= 0) { const s = this.son; this.son = null; audio.fx(s.tip === 'gecti' ? 'sevin' : 'birak', 1, 0, s.tip === 'gecti' ? 1 : .55); this.o.say(s.tip === 'gecti' ? 'bolum' : 'yanma'); this.o.bildir({ son: s }) } return }
    if (!this.sureli) return; if (this.bekle > 0) { this.bekle -= dt; return }
    this.kalan -= dt; const s = Math.ceil(this.kalan); if (s !== this.sn) { this.sn = s; if (s > 0 && s <= 5) audio.fx('tik', .5, 0); this.yaz() } if (this.kalan <= 0) { this.yan('Süre doldu', 250); this.yaz() }
  }
}
export interface OyunIc extends Oyuncak { /** bölümü kur: B.L hazırdır, içinde B.basla çağrılır */ bolum(): void; /** test için iç durum */ bak?(): unknown }
/** kuralı olan oyun: bölüm bitince dokunuş kapanır, 'bolum' ayarı yeni bölümü kurar */
export const bolumlu = (kur: (cv: HTMLCanvasElement, o: Ortam, B: Bolum) => OyunIc): Yap => (cv, o) => {
  const B = new Bolum(o), t = kur(cv, o, B); t.bolum()
  return Object.assign({ ...t, step(dt: number) { B.step(dt); t.step?.(dt) }, bas(p) { B.dokun(); if (!B.bit) t.bas?.(p) }, gez(p) { if (!B.bit) t.gez?.(p) }, birak(p) { t.birak?.(p) }, tus(k, a) { if (B.bit) return !!a && k === ' '; if (a) B.dokun(); return t.tus?.(k, a) }, ayar(id, v) { if (id === 'bolum') { B.L = Math.max(1, Math.min(SON_BOLUM, Math.round(+(v as number)) || 1)); t.bolum() } else t.ayar?.(id, v) } } as Oyuncak, { B, ic: t })
}
