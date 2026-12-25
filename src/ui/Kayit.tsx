import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { audio } from '../audio/audio'
import { basla, dur, kayitVar, SURE } from '../kayit'
import { paylas } from '../yerel'
import { I } from './icons'
/** Kaydet düğmesi ve ardından açılan önizleme. */
export function Kayit({ tuval, yazili }: { tuval: () => HTMLCanvasElement | null; yazili?: boolean }) {
  const [t, setT] = useState(-1), [b, setB] = useState<Blob | null>(null), [soz, setSoz] = useState(''), [bos, setBos] = useState(false), can = useRef(true)
  useEffect(() => { can.current = true; return () => { can.current = false; dur(true) } }, [])
  useEffect(() => { if (t < 0) return; const z = setTimeout(() => setT(x => x < 0 ? x : x + 1), 1000); return () => clearTimeout(z) }, [t])
  const url = useMemo(() => b ? URL.createObjectURL(b) : '', [b]); useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  if (!kayitVar) return null
  const bas = () => { if (t >= 0) { dur(); return } const c = tuval(); if (!c) return; setSoz(''); try { basla(c, x => { if (!can.current) return; setT(-1); if (x) { audio.fx('tik', .8, 0); setB(x) } else { setBos(true); setTimeout(() => can.current && setBos(false), 3500) } }); setT(0) } catch { setT(-1) } }
  const kapat = () => { setB(null); setSoz('') }, ver = async () => { if (!b) return; try { const r = await paylas(b, `stress-lab-${Date.now()}.${b.type.includes('mp4') ? 'mp4' : 'webm'}`); setSoz(r === 'indi' ? 'İndirme başladı. Olmadıysa videoya sağ tıkla ya da basılı tut, kaydet.' : r === 'tamam' ? 'Paylaşıldı.' : '') } catch { setSoz('Olmadı, bir daha dene.') } }
  return <><button className={'kyt' + (t >= 0 ? ' acik' : '')} aria-pressed={t >= 0} aria-label={t >= 0 ? `Kaydı bitir, ${Math.min(t, SURE)} saniye oldu` : 'Video kaydet'} onClick={bas}><i />{t >= 0 ? <b>{Math.max(0, SURE - t)}</b> : yazili && <span>Video kaydet</span>}</button>
    {bos && createPortal(<p className="cam kytbos" role="status">Kayıt alınamadı, bir daha dene.</p>, document.body)}
    {b && createPortal(<div className="onz" role="dialog" aria-modal="true" aria-label="Kaydettiğin video"><div><video src={url} autoPlay loop playsInline />{soz && <p role="status">{soz}</p>}<div><button className="sd vurgu" autoFocus onClick={ver}>{I.ok} Paylaş ya da kaydet</button><button className="sd" onClick={kapat}>Kapat</button></div></div></div>, document.body)}</>
}
