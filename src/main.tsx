import '@fontsource-variable/anybody/standard.css'
import '@fontsource-variable/onest'
import './ui/style.css'
import { createRoot } from 'react-dom/client'
import { audio } from './audio/audio'
import { App } from './ui/App'
for (const e of ['pointerdown', 'keydown', 'touchend']) window.addEventListener(e, audio.unlock, { capture: true, passive: true })
document.addEventListener('visibilitychange', () => { if (audio.ctx) document.hidden ? !audio.caliyor && audio.ctx.suspend() : audio.ctx.resume() })
createRoot(document.getElementById('root')!).render(<App />)
