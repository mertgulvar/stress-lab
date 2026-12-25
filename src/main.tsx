import '@fontsource-variable/anybody/standard.css'
import '@fontsource-variable/onest'
import './ui/style.css'
import { createRoot } from 'react-dom/client'
import { audio } from './audio/audio'
import { App } from './ui/App'
import { hazir, yerel } from './yerel'
for (const e of ['pointerdown', 'keydown', 'touchend']) window.addEventListener(e, audio.unlock, { capture: true, passive: true })
document.addEventListener('visibilitychange', () => { if (audio.ctx) document.hidden ? !audio.caliyor && audio.ctx.suspend() : audio.ctx.resume() })
if (yerel) document.documentElement.dataset.yerel = '1'
createRoot(document.getElementById('root')!).render(<App />)
requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(hazir, 60)))
// yalnız simülatör denemesi: odaları sırayla açar, hata olursa ekrana yazar. Mağaza sürümünde bu dal derlenmez.
if (import.meta.env.VITE_DENEME) {
  const d = document.createElement('pre'); d.style.cssText = 'position:fixed;left:8px;right:8px;top:60px;z-index:99;background:#b00020;color:#fff;font:12px monospace;white-space:pre-wrap;margin:0'; const yaz = (s: string) => { d.textContent += s + '\n'; document.body.append(d) }
  window.addEventListener('error', e => yaz(e.message)); window.addEventListener('unhandledrejection', e => yaz('söz: ' + String(e.reason))); const h = console.error; console.error = (...a) => { yaz(a.join(' ')); h(...a) }
  const Y = ['ana', 'yikim', 'mincik/Stres topu', 'mincik/Slime', 'mincik/Jel', 'cark/', 'patlat/Balonlar', 'patlat/Havai', 'kagit/Buruştur', 'kagit/Karton', 'sakin/Nefes', 'sakin/Deniz', 'sakin/Camdaki', 'sakin/Lav', 'mini/Birleştir', 'mini/Tuğla', 'ozet', 'ayarlar', 'yikim'], bek = (ms: number) => new Promise(r => setTimeout(r, ms))
  void (async () => {
    const f = { film: null as Blob | null }; await bek(45000)
    for (const y of Y.slice(1)) {
      const [o, t] = y.split('/'); if (location.hash !== '#' + o || o === 'mini') { if (o === 'mini') { location.hash = 'ana'; await bek(700) } location.hash = o; await bek(1500) }
      if (t) { const b = [...document.querySelectorAll<HTMLElement>('.kutucuk,.oyk')].find(q => q.innerText.includes(t)); if (b) b.click(); else yaz('yok: ' + y) } else await bek(1500)
      if (y === 'yikim') {
        const w = (window as unknown as { __lab?: import('./engine/world').World }).__lab, k = await import('./kayit'), c = document.querySelector<HTMLCanvasElement>('canvas.sahne'); if (!w || !c) { yaz('sahne yok'); continue }
        const e = w.items()[0]; if (e) w.yaz(e, 'Pazartesi'); if (!k.kayitVar) yaz('kayıt desteklenmiyor'); else k.basla(c, b => { yaz(b ? `kayıt ${b.type} ${Math.round(b.size / 1024)} KB, ${Math.round(w.fps)} kare/sn` : 'kayıt BOŞ'); if (b) f.film = b })
        for (let i = 0; i < 4; i++) { const q = w.items()[0]; if (!q) break; const [x, yy] = w.toS(q.body.position.x, q.body.position.y); w.down(x, yy); await bek(620); w.up(); await bek(180) }
        k.dur(); await bek(700); console.info('kare', Math.round(w.fps))
      } else await bek(5500)
    }
    const { film } = f; await bek(3000); if (film) await (await import('./yerel')).paylas(film, 'deneme.mp4')
  })()
}
