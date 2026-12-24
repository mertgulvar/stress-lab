import { useEffect, useRef, type ReactNode } from 'react'
import { fxSheet } from '../engine/fx'
const S = ({ children, d }: { children?: ReactNode; d?: string }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d ? <path d={d} /> : children}</svg>
export const I = {
  ev: <S d="M3 11 12 4l9 7M6 9.5V20h12V9.5M10 20v-5h4v5" />, cekic: <S d="M4 9V5l3-1.5h7L17 6v3H4ZM9 9l.6 11.5h2.8L13 9" />, kalp: <S d="M12 20S3.5 14.7 3.5 8.9A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.5 2.5C20.5 14.7 12 20 12 20Z" />,
  ayar: <S><path d="M4 7h9M18 7h2M4 17h2M11 17h9" /><circle cx="15.5" cy="7" r="2.5" /><circle cx="8.5" cy="17" r="2.5" /></S>, ses: <S d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500H4ZM15.5 9a4.2 4.2 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" />, sessiz: <S d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500H4ZM16 9.500l5 5M21 9.500l-5 5" />,
  zar: <S><rect x="4" y="4" width="16" height="16" rx="3.5" /><path d="M8.5 8.500h.01M15.5 8.500h.01M12 12h.01M8.5 15.500h.01M15.5 15.500h.01" strokeWidth="2.8" /></S>, supurge: <S d="M19 3l-7 9M8.5 10.500l5 4.200M13.5 14.7 9 21c-2.5 0-5-1.5-6-4l5.5-6.500M6.5 18l1.8-2.6" />, cop: <S d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />, eksi: <S d="M5 5l14 14M19 5 5 19" />,
  ara: <S><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></S>, kutu: <S d="M4 8l8-4 8 4v8.500L12 21l-8-4.500V8ZM4 8l8 4.200L20 8M12 12.200V21" />, asagi: <S d="m6 9 6 6 6-6" />, tam: <S d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
}
/** Araç resmi, sahnedeki aracın aynısı. */
export function ToolArt({ id }: { id: string }) {
  const r = useRef<HTMLCanvasElement>(null)
  useEffect(() => { const c = r.current; if (!c) return; const g = c.getContext('2d')!; g.clearRect(0, 0, 120, 88); if (id === 'el') { g.save(); g.translate(60, 47); g.fillStyle = '#ffd2ac'; g.strokeStyle = '#8c4a20'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-16, 30); g.bezierCurveTo(-24, 18, -34, 8, -34, 0); g.bezierCurveTo(-34, -6, -26, -7, -20, 1); g.lineTo(-17, 5); for (const [x, h] of [[-16, -27], [-6, -34], [4, -32], [14, -24]]) { g.lineTo(x, h + 4); g.quadraticCurveTo(x + 4.5, h - 5, x + 9, h + 4); g.lineTo(x + 9.5, -3) } g.bezierCurveTo(26, 12, 20, 22, 16, 30); g.closePath(); g.fill(); g.stroke(); g.restore(); return } const { cv, map } = fxSheet(), n = ({ pres: 'presk', sikistirici: 'cene', sapan: 'catal', top: 'namlu', boya: 'spreyk', yogur: 'yogurucu', yirtma: 'pense', igne: 'ignes' } as Record<string, string>)[id] ?? id, s = map[n], k = Math.min(112 / s.w, 74 / s.h); if (id === 'pres') { const m = map.presm; g.drawImage(cv, m.x, m.y, m.w, m.h, 49, 2, 22, 40) } g.drawImage(cv, s.x, s.y, s.w, s.h, 60 - (s.w * k) / 2, (id === 'pres' ? 54 : 44) - (s.h * k) / 2, s.w * k, s.h * k) }, [id])
  return <canvas ref={r} width={120} height={88} aria-hidden="true" />
}
