import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react'
import { audio } from '../audio/audio'
import { BYID, ITEMS, KATEGORILER, TOP } from '../catalog/items'
import { MAT } from '../engine/materials'
import type { ItemDef, ToolId } from '../engine/types'
import type { World, WorldEvent } from '../engine/world'
import { broke, reduced, toggleFav, useItem as use, useSaved } from '../state/store'
import type { Istek } from './App'
import type { At } from './ball'
import { I, ToolArt } from './icons'
import { Stage } from './Stage'
import { Thumb } from './thumb'
const ARAC: [ToolId, string, string][] = [['el', 'El', 'Tut, taşı, hızla bırakıp fırlat.'], ['cekic', 'Tahta çekiç', 'Tek noktaya net darbe. Basılı tut, güç toplasın.'], ['tokmak', 'Büyük tokmak', 'Geniş alana ağır darbe. Yandakiler de zıplar.'], ['lastik', 'Lastik çekiç', 'Kırmaz, sektirir ve göçertir.'], ['pres', 'Ezici pres', 'Basılı tuttukça ezer.'], ['kesici', 'Kesici', 'Parmağının çizdiği yoldan keser.']]
/** "sise" yazınca "şişe" de bulunsun. */
const duz = (s: string) => s.toLocaleLowerCase('tr').replace(/[şğıöüçâî]/g, c => ({ ş: 's', ğ: 'g', ı: 'i', ö: 'o', ü: 'u', ç: 'c', â: 'a', î: 'i' })[c]!)
interface Durum { id: string; can: number; max: number; bitti: boolean; adet: number; parca: number; fps: number }
export default function Yikim({ istek, oner, top }: { istek: Istek; oner: () => void; top: MutableRefObject<() => At | null> }) {
  const W = useRef<World | null>(null), s = useSaved(), [arac, setArac] = useState<ToolId>(istek.arac ?? 'cekic'), [d, setD] = useState<Durum | null>(null), [acik, setAcik] = useState(false), [q, setQ] = useState(''), [kat, setKat] = useState('hepsi'), [soz, setSoz] = useState(''), son = useRef(-1), enAz = useRef(999), ist = useRef(istek), sahne = useRef<HTMLDivElement>(null); ist.current = istek
  const tool = (t: ToolId) => { setArac(t); W.current?.setTool(t); audio.fx('tik', .8, 0) }
  const oku = () => { const w = W.current; if (!w) return; const e = w.selected && !w.selected.leaving ? w.selected : null; setD({ id: e?.def.id ?? '', can: e?.hp ?? 0, max: e?.hpMax ?? 1, bitti: !!e?.broken, adet: w.items().length, parca: w.pieces().filter(p => p.def.id !== 'top').length, fps: w.fps }); if (w.time > 2) enAz.current = Math.min(enAz.current, w.fps) }
  useEffect(() => { const t = setInterval(oku, 120); return () => clearInterval(t) }, [])
  const getir = (def: ItemDef, i = 0) => { const w = W.current; if (!w) return; if (w.items().length >= 10) w.sweep(w.items()[0]); w.after(.07 + i * .13, () => { w.spawn(def) ; audio.fx('savur', .35, 0) }); use(def.id) }
  const uygula = (r: Istek) => { if (son.current === r.n) return; son.current = r.n; const w = W.current; if (!w) return; if (r.arac) { setArac(r.arac); w.setTool(r.arac) } if (r.soz) { setSoz(r.soz); setTimeout(() => setSoz(x => x === r.soz ? '' : x), 4200) } if (r.esya) { if (w.items().length) { w.clear() } r.esya.forEach((id, i) => { const b = BYID.get(id); if (b) getir(b, i + (w.items().length ? 2 : 0)) }) } else if (!w.items().length) getir(BYID.get('tabak')!) }
  const ready = (w: World) => { w.setTool(ist.current.arac ?? 'cekic'); top.current = () => { const b = W.current?.ballScreen(), r = sahne.current?.getBoundingClientRect(); return b && r ? { x: b.x + r.left, y: b.y + r.top, r: b.r } : null }; const b = w.dropBall(TOP); if (reduced()) { b.fallen = 1; uygula(ist.current) } }
  useEffect(() => { if (W.current && W.current.ents.some(e => e.def.id === 'top' && e.fallen)) uygula(istek) }, [istek])
  const on = (e: WorldEvent) => { if (e.t === 'top') uygula(ist.current); if (e.t === 'break' && e.id && e.id !== 'top') broke(e.id) }
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.target as HTMLElement).tagName === 'INPUT') return; const i = +e.key - 1; if (ARAC[i]) tool(ARAC[i][0]); if (e.key === 'Escape') setAcik(false) }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f) }, [])
  const liste = useMemo(() => { let a = ITEMS; if (kat === 'son') a = s.son.map(i => BYID.get(i)!).filter(Boolean); else if (kat === 'cok') a = ITEMS.filter(x => s.kullanim[x.id]).sort((x, y) => s.kullanim[y.id] - s.kullanim[x.id]); else if (kat !== 'hepsi') a = ITEMS.filter(x => x.kategori === kat); const n = duz(q.trim()); return n ? a.filter(x => duz(`${x.ad} ${x.kategori} ${MAT[x.malzeme].ad}`).includes(n)) : a }, [q, kat, s.son, s.kullanim])
  const kats: [string, string][] = [['hepsi', 'Hepsi'], ...(s.son.length ? [['son', 'Son kullanılanlar'], ['cok', 'En çok kullandıkların']] as [string, string][] : []), ...KATEGORILER.filter(k => ITEMS.some(i => i.kategori === k)).map(k => [k, k] as [string, string])]
  const sec = d?.id ? BYID.get(d.id) : null, has = d && sec ? Math.round((1 - d.can / d.max) * 100) : 0, rast = () => { const a = ITEMS.filter(x => x.id !== s.son[0]); getir(a[Math.floor(Math.random() * a.length)]) }
  const durum = sec ? <div className="durum"><b>{sec.ad}</b><div className="cubuk" role="meter" aria-label="Hasar" aria-valuenow={has} aria-valuemin={0} aria-valuemax={100}><i style={{ transform: `scaleX(${has / 100})` }} /></div><span>{d!.bitti ? 'Parçalandı' : has ? `Hasar %${has}` : 'Sapasağlam'}</span></div> : <div className="durum"><b>{d?.adet ? 'Bir eşyaya vur' : 'Sahne boş'}</b><span>{d?.parca ? `Yerde ${d.parca} parça` : 'Eşya seç, gökten düşsün'}</span></div>
  const dolap = <><div className="ara">{I.ara}<input id="esya-ara" type="search" placeholder="Eşya ara" aria-label="Eşya ara" value={q} onChange={e => setQ(e.target.value)} /></div>
    <div className="katlar" role="group" aria-label="Kategori">{kats.map(([k, ad]) => <button key={k} aria-pressed={kat === k} onClick={() => setKat(k)}>{ad}</button>)}</div>
    <ul className="kartlar">{liste.map(x => <li key={x.id}><button className="esya" onClick={() => { getir(x); setAcik(false) }}><Thumb d={x} /><b>{x.ad}</b></button><button className="kalp" aria-pressed={s.favori.includes(x.id)} aria-label={`${x.ad} favori`} onClick={() => toggleFav(x.id)}>{I.kalp}</button></li>)}{!liste.length && <li className="yok">“{q}” diye bir eşya yok. <button className="dug" onClick={() => { setQ(''); setKat('hepsi') }}>Hepsini göster</button></li>}</ul></>
  const dugmeler = <><button onClick={rast} aria-label="Rastgele eşya getir">{I.zar}<span>Rastgele eşya</span></button><button onClick={() => { W.current?.removeSelected() }} aria-label="Seçili eşyayı çıkar">{I.eksi}<span>Seçileni çıkar</span></button><button onClick={() => W.current?.sweepPieces()} aria-label="Kırıkları süpür">{I.supurge}<span>Kırıkları süpür</span></button><button onClick={() => W.current?.clear()} aria-label="Sahneyi temizle">{I.cop}<span>Sahneyi temizle</span></button></>
  return <div className={'yikim' + (acik ? ' acik' : '')}>
    <aside className="dolap gir-sol" aria-label="Eşya kütüphanesi"><div className="tutamak"><b>Eşyalar</b><button className="yuvar" aria-label="Kütüphaneyi kapat" onClick={() => setAcik(false)}>{I.asagi}</button></div>{dolap}</aside>
    <div className="alan" ref={sahne}><Stage W={W} on={on} ready={ready} label="Yıkım sahnesi. Ok tuşları aracı gezdirir, boşluk vurur, 1 ile 6 araç seçer." /><div className="cam ust-sol">{durum}</div><div className="cam ust-sag">{dugmeler}</div>{s.olcer && d && <p className="cam olcer">{Math.round(d.fps)} fps, en düşük {enAz.current > 998 ? '…' : Math.round(enAz.current)} · {d.adet + d.parca} cisim</p>}{soz && <p className="cam soz" role="status">{soz}</p>}</div>
    <aside className="canta gir-sag"><div className="araclar" role="radiogroup" aria-label="Araç çantası">{ARAC.map(([id, ad], i) => <button key={id} role="radio" aria-checked={arac === id} aria-label={ad} title={`${ad} (${i + 1})`} onClick={() => tool(id)}><ToolArt id={id} /><span>{ad}</span></button>)}<button className="dolap-ac" aria-label="Eşyaları aç" aria-expanded={acik} onClick={() => setAcik(!acik)}>{I.kutu}<span>Eşyalar</span></button></div>
      <p className="ipucu">{ARAC.find(a => a[0] === arac)![2]}</p>
      <section className="kunye">{durum}{sec && <><p>{sec.imza}</p><dl><div><dt>Malzeme</dt><dd>{MAT[sec.malzeme].ad}</dd></div><div><dt>Ağırlık</dt><dd>{sec.kg.toLocaleString('tr')} kg</dd></div><div><dt>Dayanım</dt><dd>{sec.dayanim} darbe</dd></div></dl></>}</section>
      <div className="dugme-s">{dugmeler}</div><button className="oner" onClick={oner}>{I.zar} Bana Bir Şey Öner</button></aside>
  </div>
}
