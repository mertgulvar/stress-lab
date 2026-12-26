import { useEffect, useRef, useState } from 'react'
import { audio } from '../audio/audio'
import { BYID, ITEMS } from '../catalog/items'
import type { World, WorldEvent } from '../engine/world'
import { broke, get, reduced, set, useSaved } from '../state/store'
import type { Istek, Yol } from './App'
import { ODA, OYUNLAR, YARISLAR, type OdaId } from '../oda/liste'
import { I } from './icons'
import { TURLAR } from './oneri'
import { Stage } from './Stage'
import { useHal } from '../cevrimdisi'
import { TOYS, type ToyId } from './toys'
import { Thumb } from './thumb'
const adet = (o: OdaId) => ODA.get(o)!.liste.length
const KART: [ToyId, string, string, string][] = [['ozel', 'Sana Özel', 'Torbaya vur, sözünü kır, iki kişi kapışın', `${adet('ozel')} kişisel oyun`], ['yaris', 'Yarışma', 'Top hangi bardakta? Kupayı kap', `${YARISLAR.length} yarış`], ['patlat', 'Patlatma', 'Balonlara dokun, her biri bir nota', `${adet('patlat')} tür`], ['mini', 'Mini Oyunlar', 'Seviye atla, rekor kır', `${OYUNLAR.length} oyun`], ['cark', 'Çark', 'Az bas yavaş, çok bas hızlı', `${adet('cark')} çark`], ['kagit', 'Kağıt Odası', 'Buruştur, çöpe ya da potaya at', `${adet('kagit')} oyuncak`], ['sakin', 'Sakinleşme', 'Nefes al, deniz dinle, ateşe bak', `${adet('sakin')} sahne`]]
export function Home({ go, oner, tur }: { go: (y: Yol, i?: Omit<Istek, 'n'>) => void; oner: () => void; tur: (id: string) => void }) {
  const W = useRef<World | null>(null), h1 = useRef<HTMLHeadingElement>(null), first = useRef(true), dar = innerWidth < 760, s = useSaved(), alive = useRef(true), [vur, setVur] = useState(false), hal = useHal()
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  /** Darbede sözcükler zıplar, genişlik ekseni ezilir, sonra oturur. */
  const jolt = (p: number) => { if (reduced()) return; h1.current?.querySelectorAll<HTMLElement>('.sz').forEach((e, i) => { const d = i % 2 ? 1 : -1; e.animate([{ transform: `translateY(${-16 * p}px) rotate(${2.4 * d * p}deg)`, fontStretch: '78%' }, { transform: `translateY(${4 * p}px) rotate(${-.7 * d * p}deg) scale(1.03,.95)`, fontStretch: '118%', offset: .46 }, { transform: 'none', fontStretch: '100%' }], { duration: 380, delay: i * 24, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'backwards' }) }) }
  const next = (t: number) => W.current?.after(t, () => { const w = W.current; if (!w || !alive.current || w.items().some(e => !e.broken)) return; if (w.pieces().length > 90) w.sweepPieces(); for (const e of w.items()) w.sweep(e, .1); const d = ITEMS[w.rng.i(0, ITEMS.length - 1)]; if (d.id === 'sandalye') { next(.05); return } w.spawn(d, 0) })
  const on = (e: WorldEvent) => { if (e.t === 'break') { if (first.current) { first.current = false; jolt(1); W.current?.kick(9); next(1.5) } else { if (e.id) broke(e.id); jolt(.35); next(1.3) } } if (e.t === 'cut') next(1.5) }
  const ready = (w: World) => { document.querySelector('.ilk')?.remove(); const n = get().giris; set({ giris: n + 1 }); if (reduced()) { first.current = false; w.spawn(BYID.get('tabak')!, 0); return }
    const e = w.spawn(BYID.get('tabak')!, 0, { y: Math.max(w.top + 110, -300), v: n ? 9 : 2, grace: 0 }); e.hp = .3; e.body.angle = 0; setVur(true) }
  void vur
  return <div className="ana-s">
    <section className="afis" id="kart-yikim">
      <Stage W={W} hero cxAt={dar ? .5 : .74} bandPx={dar ? 178 : undefined} on={on} ready={ready} label="Yıkım sahnesi. Ok tuşlarıyla çekici gezdir, boşlukla vur." />
      <div className="yazi"><h1 ref={h1}>{'Biriken her şeyi burada'.split(' ').map((k, i) => <span key={i}><span className="sz">{k}</span> </span>)}<span className="son"><span className="sz">bırak</span><button id="nokta" className="topcuk sabit" aria-label="Stres topu, sık" onPointerDown={() => audio.fx('top', .8, 0)} /></span></h1>
        <p>Bir şeyleri parçala, ez, patlat. Sonra kendinle yarış. Biraz rahatla.</p>
        <div className="dugmeler"><button className="ana-dug gir-alt" onClick={() => go('yikim')}>{I.cekic} Yıkım Odası'na gir</button><button className="oner gir-sag" style={{ animationDelay: '45ms' }} onClick={oner}>{I.zar} Bana Bir Şey Öner</button></div></div>
    </section>
    <section className="turlar" aria-label="Rahatlama turu"><h2>Şu an nasılsın?</h2><p>Sana göre dört durak seçelim.</p><div>{TURLAR.map((t, i) => <button key={t.id} className={'tr ' + (i % 2 ? 'gir-alt' : 'gir-sol')} style={{ animationDelay: i * 34 + 'ms' }} onClick={() => tur(t.id)}>{t.ad}</button>)}</div></section>
    <section className="odalar" aria-label="Canlı kartlar">{KART.map(([id, ad, alt, say], i) => { const T = TOYS[id]; return <article key={id} id={'kart-' + id} className={'oda ' + id + (i % 2 ? ' gir-alt' : ' gir-sol')} style={{ animationDelay: 60 + i * 40 + 'ms' }}><T /><h2>{ad}</h2><p>{alt}</p><button className="gir" onClick={() => go(id as Yol)} aria-label={ad + ' odasına gir'}><span>{say}</span>{I.ok}</button></article> })}
      <button className="oda favk gir-sag" style={{ animationDelay: '260ms' }} onClick={() => go('favoriler')}><span className="dizi">{(s.favori.length ? s.favori : ['tabak', 'domates', 'araba']).slice(0, 3).map(i => BYID.get(i)).filter(d => !!d).map(d => <Thumb key={d!.id} d={d!} w={150} h={112} />)}</span><h2>Favorilerim</h2><p>{s.favori.length + s.favOda.length ? `${s.favori.length + s.favOda.length} favorin seni bekliyor` : 'Sevdiklerin burada toplanır'}</p></button></section>
    {hal.durum !== 'yok' && !hal.uygulama && <button className="tlfk gir-alt" onClick={() => go('ayarlar' as Yol)}><span><b>İnternetsiz oyna</b><small>Telefonuna ekle, uçak modunda bile açılsın</small></span>{I.ok}</button>}
    <footer><b>STRESS LAB</b><p>Hesap yok, reklam yok. Seçimlerin yalnız bu cihazda durur.</p></footer>
  </div>
}
