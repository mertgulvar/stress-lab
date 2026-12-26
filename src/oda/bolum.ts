import type { Ortam, Oyuncak, Yap } from './cekirdek'
import { audio } from '../audio/audio'
import { vibrate } from '../state/store'
/* Bütün oyunların ortak kuralı. İki ayrı düzen var:
   Seviye: 20 seviye, her birinin hedefi var. Hedefe varan geçer, canı, hakkı ya da süresi biten yanar.
   Rekor: tek tur. Hedefe varınca oyun durmadan zorlaşarak sürer, yanınca biter, toplam puan rekorla yarışır.
   Oyun yalnız arti / olc / hata / harca der, gerisini burası yürütür. */
export const SON_BOLUM = 20
export interface Sonuc { tip: 'gecti' | 'yandi'; neden: string; no: number; toplam?: number }
export interface Kural { can?: number; hak?: number; sure?: number }
export class Bolum {
  L = 1; puan = 0; hedef = 1; can = -1; hak = -1; kalan = 0; sureli = false; bit = false; no = 0
  /** rekor turu mu; asama: rekorda puan yerine geçilen tablo sayılır */
  rekor = false; asama = false; /** kupa turu: rekor gibi ama tek can ve her puanda zorlaşır */ kupa = false; yeni: () => void = () => {}
  private taban = 0; private canR = 3; private tur = 0; private adim = 0
  private bekle = 0; private sn = -1; private t = 0; private son: Sonuc | null = null; private ek: Record<string, unknown> = {}
  constructor(private o: Ortam) {}
  /** 0: ilk seviye, 1: son seviye; kesintisiz rekorda biraz daha ileri gider */
  get u() { return (Math.min(this.L, SON_BOLUM) - 1) / (SON_BOLUM - 1) }
  /** rekorda en zor seviyeden sonra geçilen tur: süre, hak ve hız sıkışmaya devam eder, oyun sonsuza gitmez */
  get asiri() { return Math.max(0, this.tur - 10) }
  get toplam() { return this.asama ? this.taban : this.taban + this.puan }
  /** seviyeye göre değer: iki uç arası düz gider, liste 20 seviyeye yayılır; hepsi tam sayıysa sonuç da tam sayıdır */
  v(a: number[]) { if (a.length === 2) return a[0] + (a[1] - a[0]) * (this.rekor ? Math.min(1.35, (this.L - 1) / (SON_BOLUM - 1) + this.asiri * .04) : this.u); const x = this.u * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x)), y = a[i] + (a[i + 1] - a[i]) * (x - i); return a.every(Number.isInteger) ? Math.round(y) : y }
  /** can da azalır: 5. seviyeye kadar üç, 12'ye kadar iki, sonra tek */
  get canlar() { return this.L < 6 ? 3 : this.L < 13 ? 2 : 1 }
  /** yeni tur: seviye numarası ya da 'rekor' */
  sec(x: unknown) { this.kupa = x === 'kupa'; this.rekor = x === 'rekor' || this.kupa; this.taban = 0; this.canR = 3; this.tur = 0; this.adim = 0; this.L = this.rekor ? 1 : Math.max(1, Math.min(SON_BOLUM, Math.round(+(x as number)) || 1)); this.yeni() }
  basla(hedef: number, k: Kural = {}, ek: Record<string, unknown> = {}) { this.no++; this.puan = 0; this.hedef = Math.max(1, Math.round(hedef)); this.can = k.can === undefined ? -1 : this.rekor ? this.canR : k.can; this.hak = k.hak === undefined ? -1 : this.rekor ? Math.max(1, Math.round(k.hak * Math.pow(.93, this.asiri))) : k.hak; this.sureli = !!k.sure; this.kalan = (k.sure ?? 0) * (this.rekor ? Math.pow(.93, this.asiri) : 1); this.bit = false; this.son = null; this.bekle = this.tur ? .6 : 2.6; this.sn = -1; this.ek = ek; this.o.bildir({ son: null, istek: '', istekAlt: '' }); this.yaz() }
  /** rekorda durmadan süren oyunlar: her `adim` puanda bir seviye zorlaşır */
  surekli(adim: number, k: Kural = {}, ek: Record<string, unknown> = {}) { this.adim = this.kupa ? Math.max(.5, adim * .5) : adim; if (this.kupa) { this.canR = 1; this.zorla() } this.basla(1e9, this.kupa ? { ...k, can: 1 } : k, ek) }
  /** sahne kurulurken: henüz hedef yok */
  bos() { this.no++; this.bit = false; this.son = null; this.sureli = false; this.puan = 0; this.hedef = 1e9; this.o.bildir({ son: null }) }
  yaz(ek?: Record<string, unknown>) { if (ek) Object.assign(this.ek, ek); this.o.bildir({ puan: this.rekor ? this.toplam : this.puan, hedef: this.rekor ? 0 : this.hedef, rekor: this.rekor, can: this.can, hak: this.hak, sure: this.sureli ? Math.max(0, Math.ceil(this.kalan)) : -1, ...this.ek }) }
  /** ilk dokunuşta saat işler */
  dokun() { this.bekle = 0 }
  private zorla() { if (this.adim) this.L = (this.kupa ? 3 : 1) + Math.floor(this.puan / this.adim) }
  arti(n = 1) { if (this.bit) return; this.puan += n; this.zorla(); if (this.puan >= this.hedef) this.gec(); this.yaz() }
  /** toplam değişen oyunlar için (en büyük top gibi) */
  olc(n: number) { if (this.bit || n === this.puan) return; this.puan = n; if (n >= this.hedef) this.gec(); this.yaz() }
  /** rekorda isabet süre kazandırır */
  uzat(sn: number, en: number) { if (!this.bit && this.sureli) this.kalan = Math.min(en, this.kalan + sn) }
  hata(neden: string, ms = 700) { if (this.bit) return; this.can--; this.canR = this.can; audio.fx('salter', .7, 0, .7); vibrate(40); if (this.can <= 0) { this.can = 0; this.yan(neden, ms) } this.yaz() }
  harca() { if (this.bit || this.hak < 0) return; this.hak = Math.max(0, this.hak - 1); this.yaz() }
  gec(ms = 650) { if (this.bit) return; this.bit = true; this.t = ms / 1000; this.son = { tip: 'gecti', neden: '', no: this.no } }
  yan(neden: string, ms = 700) { if (this.bit) return; this.bit = true; this.t = ms / 1000; this.son = { tip: 'yandi', neden, no: this.no } }
  step(dt: number) {
    if (this.bit) {
      if (!this.son || (this.t -= dt) > 0) return
      const s = this.son, g = s.tip === 'gecti'; this.son = null; audio.fx(g ? 'sevin' : 'birak', g && this.rekor ? .5 : 1, 0, g ? 1 : .55)
      if (g && this.rekor) { this.taban += this.asama ? 1 : this.puan; this.puan = 0; this.tur++; this.L = Math.min(SON_BOLUM, this.L + 2); this.yeni(); return }
      this.o.say(this.rekor ? 'rekortur' : g ? 'bolum' : 'yanma'); this.o.bildir({ son: this.rekor ? { ...s, toplam: this.toplam } : s }); return
    }
    if (!this.sureli) return; if (this.bekle > 0) { this.bekle -= dt; return }
    this.kalan -= dt; const s = Math.ceil(this.kalan); if (s !== this.sn) { this.sn = s; if (s > 0 && s <= 5) audio.fx('tik', .5, 0); this.yaz() } if (this.kalan <= 0) { this.yan('Süre doldu', 250); this.yaz() }
  }
}
export interface OyunIc extends Oyuncak { /** bölümü kur: B.L hazırdır, içinde B.basla çağrılır */ bolum(): void; /** test için iç durum */ bak?(): unknown }
/** kuralı olan oyun: tur bitince dokunuş kapanır; 'bolum' ayarı seviye numarası, 'rekor' ya da 'kupa' alır */
export const bolumlu = (kur: (cv: HTMLCanvasElement, o: Ortam, B: Bolum) => OyunIc): Yap => (cv, o) => {
  const B = new Bolum(o), t = kur(cv, o, B); B.yeni = () => t.bolum(); t.bolum()
  return Object.assign({ ...t, step(dt: number) { B.step(dt); t.step?.(dt) }, bas(p) { B.dokun(); if (!B.bit) t.bas?.(p) }, gez(p) { if (!B.bit) t.gez?.(p) }, birak(p) { t.birak?.(p) }, tus(k, a) { if (B.bit) return !!a && k === ' '; if (a) B.dokun(); return t.tus?.(k, a) }, ayar(id, v) { if (id === 'bolum') B.sec(v); else t.ayar?.(id, v) } } as Oyuncak, { B, ic: t })
}
