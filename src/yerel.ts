/** iPhone uygulaması köprüsü. Tarayıcıda hiçbiri yüklenmez, her işlevin web karşılığı var. */
export const yerel = !!(window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()
type H = typeof import('@capacitor/haptics'); let h: H | null = null, son = 0
if (yerel) import('@capacitor/haptics').then(m => { h = m }).catch(() => {})
/** süreyi vuruş gücüne çevir: kısa dokunuş hafif, tokmak ağır */
export function titret(ms: number) { const n = performance.now(); if (!h || n - son < (ms > 18 ? 30 : 55)) return; son = n; const { Haptics, ImpactStyle } = h; Haptics.impact({ style: ms > 26 ? ImpactStyle.Heavy : ms > 11 ? ImpactStyle.Medium : ImpactStyle.Light }).catch(() => {}) }
/** açılış resmi ilk kare çizilince kalksın */
export function hazir() { if (yerel) import('@capacitor/splash-screen').then(m => m.SplashScreen.hide({ fadeOutDuration: 180 })).catch(() => {}) }
export function cubuk(koyu: boolean) { if (yerel) import('@capacitor/status-bar').then(m => m.StatusBar.setStyle({ style: koyu ? m.Style.Dark : m.Style.Light })).catch(() => {}) }
/** sessiz anahtarı: efektler susar, müzik ya da doğa sesi açtıysan duyulur */
export function sesTuru(muzik: boolean) { const a = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (a) try { a.type = muzik ? 'playback' : 'ambient' } catch { /* desteklenmiyor */ } }
const b64 = (b: Blob) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(r.error); r.readAsDataURL(b) })
/** 'tamam' paylaşıldı, 'indi' dosya indirildi, 'vazgecti' kullanıcı kapattı */
export async function paylas(b: Blob, ad: string): Promise<'tamam' | 'indi' | 'vazgecti'> {
  if (yerel) {
    const [{ Filesystem, Directory }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')])
    const { uri } = await Filesystem.writeFile({ path: ad, data: await b64(b), directory: Directory.Cache })
    try { await Share.share({ files: [uri] }); return 'tamam' } catch { return 'vazgecti' } finally { Filesystem.deleteFile({ path: ad, directory: Directory.Cache }).catch(() => {}) }
  }
  const f = new File([b], ad, { type: b.type.split(';')[0] })
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return 'tamam' } catch (e) { if ((e as Error).name === 'AbortError') return 'vazgecti' }
  const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); return 'indi'
}
