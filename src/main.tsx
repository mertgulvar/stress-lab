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
  const Y = ['ana', 'yikim', 'mincik', 'cark', 'patlat', 'kagit', 'sakin', 'mini', 'ozet', 'ayarlar']; let i = 0; setInterval(() => { i++; if (i < Y.length) location.hash = Y[i]; else if (i === Y.length) yaz(`kayıt: ${[typeof MediaRecorder, MediaRecorder?.isTypeSupported('video/mp4'), typeof HTMLCanvasElement.prototype.captureStream].join(' ')}`) }, 8000)
}
