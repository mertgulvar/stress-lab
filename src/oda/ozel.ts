import { clamp } from './cekirdek'
import { type G } from './iki'
/* Sana Özel: hedef hiçbir zaman gerçek bir insan değildir. Kişisel olan, kişinin yazdığı söz, dert ve çizimdir. Aletler salon.ts ve salon2.ts içinde.
   Yazılanlar yalnız bu cihazda durur. */
/** raf resmi çekilirken: üst boşluk ve açıklama yazıları çizilmez */
export const KAPAK = !!(globalThis as { __kapak?: boolean }).__kapak
export const YZ = '"Onest Variable",sans-serif', BS = '"Anybody Variable","Onest Variable",sans-serif'
/** metni genişliğe göre satırlara böl; sığmayan uzun sözcüğü de böler */
export const satirla = (g: G, s: string, w: number): string[] => { const a: string[] = []; for (const pr of s.split('\n')) { let l = ''; for (let k of pr.split(/\s+/)) { while (g.measureText(k).width > w && k.length > 1) { let n = k.length - 1; while (n > 1 && g.measureText(k.slice(0, n)).width > w) n--; if (l) { a.push(l); l = '' } a.push(k.slice(0, n)); k = k.slice(n) } const d = l ? l + ' ' + k : k; if (l && g.measureText(d).width > w) { a.push(l); l = k } else l = d } a.push(l) } return a }
/** kutuya sığan en büyük punto */
export const sigdir = (g: G, s: string, w: number, h: number, en: number, az: number, font: (p: number) => string, ara = 1.12): { p: number; l: string[] } => { let p = en, l: string[] = []; for (; p >= az; p -= Math.max(1, p * .06)) { g.font = font(p); l = satirla(g, s, w); if (l.length * p * ara <= h && s.split(/\s+/).every(k => g.measureText(k).width <= w)) break } return { p: Math.max(p, az), l } }
/** zemin, alttaki düğmelerin üstünde kalsın */
export const zemOr = (o: { h: number; tel: boolean }) => clamp((o.h - (o.tel ? 146 : 150)) / o.h, .72, .86)
