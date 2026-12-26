import { useSyncExternalStore } from 'react'
import { audio } from '../audio/audio'
import { cubuk, titret, yerel } from '../yerel'
/** Cihazda saklanan her şey. Kayıt kapalıysa bellekte çalışır. */
export interface Saved {
  ses: boolean; genel: number; efekt: number; ortam: number; muzik: number; parca: string; katlar: Record<string, number>; titresim: boolean; parcacik: number; animasyon: number
  tema: 'koyu' | 'acik' | 'sistem'; azalt: boolean | null
  favori: string[]; son: string[]; kullanim: Record<string, number>; kirilan: Record<string, number>; oneri: string[]; gecis: Record<string, number>; giris: number; olcer: boolean
  sayac: Record<string, number>; oyuncak: Record<string, number>; oda: Record<string, number>; sure: number; rekor: Record<string, number>; /** oyun başına geçilen en yüksek seviye */ bolum: Record<string, number>; /** kupa: lig (0-4), kazan, efsane, oyna */ kupa: Record<string, number>; /** oyunlar hangi düzende açılsın */ duzen: 'sv' | 'rekor'; kesif: string[]; nefesSes: boolean; sonOyuncak: Record<string, string>; favOda: string[]; sahneSes: boolean; /** Sana Özel: oyuncak başına yazılan söz ve seçim */ ozel: Record<string, Record<string, string | number | boolean>>
}
const KEY = 'stresslab.v1'
const def: Saved = { ses: true, genel: .8, efekt: .9, ortam: .5, muzik: .6, parca: '', katlar: {}, titresim: true, parcacik: 1, animasyon: 1, tema: 'koyu', azalt: null, favori: [], son: [], kullanim: {}, kirilan: {}, oneri: [], gecis: {}, giris: 0, olcer: false, sayac: {}, oyuncak: {}, oda: {}, sure: 0, rekor: {}, bolum: {}, kupa: {}, duzen: 'sv', kesif: [], nefesSes: true, sonOyuncak: {}, favOda: [], sahneSes: true, ozel: {} }
const load = (): Saved => { try { const o = JSON.parse(localStorage.getItem(KEY) ?? '{}'); return { ...def, ...(o && typeof o === 'object' ? o : {}) } } catch { return { ...def } } }
/** kaldırılan tekrarların favori ve kayıtlarını yerine geçene taşı */
const ESKI: Record<string, string> = { 'kagit/gazete': 'kagit/yirt', 'mini/basket': 'kagit/atis', 'ozel/canavar': 'ozel/manken', 'ozel/atolye': 'ozel/manken', 'ozel/islat': 'ozel/torba', 'ozel/mancinik': 'ozel/tahta', 'ozel/kostebek': 'ozel/duvar' }
/** tamamen kaldırılanlar */
const YOK = ['yapboz', 'bugu', 'kure', 'kaleydo', 'manzara'], YOK2 = ['mini/renkler', 'mini/malzeme', 'mini/slime', 'mini/dagin']
const tasi = (s: Saved): Saved => { /* Mıncıklama kaldırıldı */ if (s.oda.mincik || s.sonOyuncak.mincik || s.favOda.some(k => k.startsWith('mincik/')) || Object.keys(s.oyuncak).some(k => k.startsWith('mincik/'))) { s.favOda = s.favOda.filter(k => !k.startsWith('mincik/')); s.oyuncak = Object.fromEntries(Object.entries(s.oyuncak).filter(([k]) => !k.startsWith('mincik/'))); const { mincik: _m, ...od } = s.oda, { mincik: _n, ...so } = s.sonOyuncak; void _m; void _n; s.oda = od; s.sonOyuncak = so } if (s.favOda.some(k => ESKI[k])) s.favOda = [...new Set(s.favOda.map(k => ESKI[k] ?? k))]; for (const k in ESKI) if (s.oyuncak[k]) { const o = { ...s.oyuncak }; o[ESKI[k]] = (o[ESKI[k]] ?? 0) + o[k]; delete o[k]; s.oyuncak = o } for (const y of [...YOK.map(k => 'ozel/' + k), ...YOK2]) { if (s.favOda.includes(y)) s.favOda = s.favOda.filter(q => q !== y); if (s.oyuncak[y]) { s.oyuncak = { ...s.oyuncak }; delete s.oyuncak[y] } if (s.bolum[y]) { s.bolum = { ...s.bolum }; delete s.bolum[y] } } for (const k of ['canavar', 'atolye', 'islat', 'mancinik', 'kostebek', ...YOK]) if (s.ozel[k]) { s.ozel = { ...s.ozel }; delete s.ozel[k] } if (s.ozel.torba && 'yuz' in s.ozel.torba) { const { yuz: _y, renk: _r, ...k } = s.ozel.torba; void _y; void _r; s.ozel = { ...s.ozel, torba: k } } for (const k in s.rekor) if (!k.includes('/')) { s.rekor = { ...s.rekor }; delete s.rekor[k] } return s }
let S = tasi(load()); const subs = new Set<() => void>(); let timer = 0
export const get = () => S
export function set(p: Partial<Saved> | ((s: Saved) => Partial<Saved>)) { S = { ...S, ...(typeof p === 'function' ? p(S) : p) }; sync(); subs.forEach(f => f()); clearTimeout(timer); timer = window.setTimeout(save, 250) }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch { /* kayıt kapalı: sorun değil */ } }
export const useSaved = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, get)
const mqR = window.matchMedia('(prefers-reduced-motion: reduce)'), mqD = window.matchMedia('(prefers-color-scheme: dark)')
export const reduced = () => S.azalt ?? mqR.matches
export const isDark = () => S.tema === 'koyu' || (S.tema === 'sistem' && mqD.matches)
let ck: boolean | null = null
export function sync() { const r = document.documentElement; if (ck !== isDark()) { ck = isDark(); cubuk(ck) } r.dataset.tema = isDark() ? 'koyu' : 'acik'; r.dataset.azalt = reduced() ? '1' : '0'; audio.vol = { on: S.ses, genel: S.genel, efekt: S.efekt, ortam: S.ortam, muzik: S.muzik }; audio.apply() }
mqD.addEventListener('change', () => { sync(); subs.forEach(f => f()) }); mqR.addEventListener('change', () => { sync(); subs.forEach(f => f()) })
window.addEventListener('pagehide', save)
export const canVibrate = yerel || typeof navigator.vibrate === 'function'
export const vibrate = (ms: number) => { if (yerel) { if (S.titresim) titret(ms); return } if (S.titresim && canVibrate && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate(ms) } catch { /* yok say */ } }
export const useItem = (id: string) => set(s => ({ son: [id, ...s.son.filter(x => x !== id)].slice(0, 12), kullanim: { ...s.kullanim, [id]: (s.kullanim[id] ?? 0) + 1 } }))
export const broke = (id: string) => set(s => ({ kirilan: { ...s.kirilan, [id]: (s.kirilan[id] ?? 0) + 1 } }))
export const toggleFav = (id: string) => set(s => ({ favori: s.favori.includes(id) ? s.favori.filter(x => x !== id) : [id, ...s.favori] }))
/** odalardaki sayaçlar; sık gelir, yazma kendiliğinden toplanır */
export const say = (ad: string, n = 1) => set(s => ({ sayac: { ...s.sayac, [ad]: (s.sayac[ad] ?? 0) + n } }))
export const oyuncakAc = (oda: string, id: string) => set(s => ({ oyuncak: { ...s.oyuncak, [oda + '/' + id]: (s.oyuncak[oda + '/' + id] ?? 0) + 1 }, sonOyuncak: { ...s.sonOyuncak, [oda]: id } }))
export const odaGir = (oda: string) => set(s => ({ oda: { ...s.oda, [oda]: (s.oda[oda] ?? 0) + 1 } }))
export const favOdaDegis = (k: string) => set(s => ({ favOda: s.favOda.includes(k) ? s.favOda.filter(x => x !== k) : [k, ...s.favOda] }))
setInterval(() => { if (!document.hidden) set(s => ({ sure: s.sure + 15 })) }, 15000)
sync()
