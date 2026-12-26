import { useSyncExternalStore } from 'react'
import { yerel } from './yerel'
/* İnternetsiz oynama: siteyi telefona indiren işçi (sw.js) ve ana ekrana ekleme. */
interface Kur extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }
export interface Hal { /** yok: bu tarayıcı desteklemiyor */ durum: 'yok' | 'iniyor' | 'hazir' | 'hata'; oran: number; /** ana ekrandan açılmış */ uygulama: boolean; /** tek dokunuşla eklenebilir */ eklenir: boolean }
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export const cihaz: 'ios' | 'android' | 'pc' = ios ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : 'pc'
const ekran = () => matchMedia('(display-mode: standalone)').matches || !!(navigator as unknown as { standalone?: boolean }).standalone
let hal: Hal = { durum: 'yok', oran: 0, uygulama: yerel || ekran(), eklenir: false }, kur: Kur | null = null; const subs = new Set<() => void>(), ver = (y: Partial<Hal>) => { hal = { ...hal, ...y }; subs.forEach(f => f()) }
export const useHal = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, () => hal)
export async function ekle() { const k = kur; if (!k) return; kur = null; await k.prompt(); const { outcome } = await k.userChoice; ver({ eklenir: false, uygulama: outcome === 'accepted' || hal.uygulama }) }
export function cevrimdisiBasla() {
  if (yerel || !import.meta.env.PROD || !('serviceWorker' in navigator) || !/(^|\.)(github\.io|localhost)$|^127\.0\.0\.1$/.test(location.hostname)) return
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); kur = e as Kur; ver({ eklenir: true }) }); window.addEventListener('appinstalled', () => ver({ eklenir: false, uygulama: true }))
  const n = navigator.serviceWorker, vardi = !!n.controller; let gecis = false, dokundu = false; window.addEventListener('pointerdown', () => { dokundu = true }, { once: true })
  if (vardi) ver({ durum: 'hazir', oran: 1 }); else ver({ durum: 'iniyor' })
  n.addEventListener('message', e => { if (hal.durum === 'hazir') return; if (e.data?.iniyor) ver({ durum: 'iniyor', oran: e.data.iniyor }); if (e.data?.hazir) ver({ durum: 'hazir', oran: 1 }) })
  // beklemede yeni sürüm varsa açılışta ona geç; hemen olmazsa sayfa bozulmadan bir sonraki açılışta görünür
  n.addEventListener('controllerchange', () => { if (gecis && !dokundu && performance.now() < 3500) location.reload() })
  const bas = async () => { try {
    const r = await n.register('./sw.js', { updateViaCache: 'none' }); if (r.waiting && vardi && !dokundu) { gecis = true; r.waiting.postMessage('gec') }
    const izle = (w: ServiceWorker | null) => w?.addEventListener('statechange', () => { if (w.state === 'activated') ver({ durum: 'hazir', oran: 1 }); if (w.state === 'redundant' && hal.durum !== 'hazir') ver({ durum: 'hata' }) }); izle(r.installing); r.addEventListener('updatefound', () => izle(r.installing))
    if (vardi && !r.waiting) r.update().catch(() => {}); let son = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - son > 36e5) { son = Date.now(); r.update().catch(() => {}) } })
    navigator.storage?.persist?.().catch(() => {})
  } catch { if (hal.durum !== 'hazir') ver({ durum: 'hata' }) } }
  if (document.readyState === 'complete') void bas(); else window.addEventListener('load', () => void bas())
  window.addEventListener('online', () => { if (hal.durum === 'hata') { ver({ durum: 'iniyor', oran: 0 }); void bas() } })
}
