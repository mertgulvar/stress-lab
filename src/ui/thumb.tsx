import { useEffect, useRef } from 'react'
import { itemBounds, paintItem } from '../engine/art'
import type { ItemDef } from '../engine/types'
const cache = new Map<string, HTMLCanvasElement>(); let font: Promise<unknown> | null = null
export function Thumb({ d, w = 132, h = 96 }: { d: ItemDef; w?: number; h?: number }) {
  const r = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let ok = true, io: IntersectionObserver | null = null; const ciz = () => { font ??= document.fonts.load('700 9px "Onest Variable"', 'QĞŞ').catch(() => 0)
    font.then(() => { const c = r.current; if (!ok || !c) return; const key = d.id + w; let k = cache.get(key); if (!k) { k = document.createElement('canvas'); k.width = w * 2; k.height = h * 2; const g = k.getContext('2d')!, b = itemBounds(d), dep = Math.max(0, ...d.parts.map(p => p.hidden ? 0 : p.side ?? 0)), W = b.w + dep * .42, H = b.h + dep * .48, s = Math.min((w * 1.86) / W, (h * 1.84) / H); g.translate(w - (W * s) / 2 - b.x * s, h + (H * s) / 2 - (b.y + b.h) * s); g.scale(s, s)
      // derinlik: yan yüzü kaba bir kopyayla göster
      for (const p of d.parts) if (!p.hidden && (p.side ?? 0) > 12) { g.save(); g.translate(p.at?.[0] ?? 0, p.at?.[1] ?? 0); for (let i = Math.round(p.side! * .42 * s); i > 0; i--) { const t = i / s, q = p.poly, y = t * (.48 / .42); g.fillStyle = p.cut ?? '#aaa'; g.beginPath(); q.forEach((v, j) => j ? g.lineTo(v[0] + t, v[1] - y) : g.moveTo(v[0] + t, v[1] - y)); g.fill(); g.fillStyle = 'rgba(0,0,0,.16)'; if (!p.topOnly) g.fill() } g.restore() }
      paintItem(g, d); cache.set(key, k) } c.getContext('2d')!.drawImage(k, 0, 0) }) }
    // yüz kart bir anda çizilmesin: görünen çizilir
    if (cache.has(d.id + w)) ciz(); else { io = new IntersectionObserver(e => { if (e.some(q => q.isIntersecting)) { io?.disconnect(); ciz() } }, { rootMargin: '160px' }); io.observe(r.current!) } return () => { ok = false; io?.disconnect() }
  }, [d, w, h])
  return <canvas ref={r} width={w * 2} height={h * 2} style={{ aspectRatio: `${w}/${h}` }} aria-hidden="true" />
}
