import { useState } from 'react'
import { audio } from '../audio/audio'
import { canVibrate, reduced, set, useSaved, vibrate, type Saved } from '../state/store'
import { dilSec, EN, yuzde } from '../dil/dil'
import { I } from './icons'
import { Telefon } from './Telefon'
export default function Ayar() {
  const s = useSaved(), [tam, setTam] = useState('')
  const kay = (k: 'genel' | 'efekt' | 'ortam' | 'muzik' | 'parcacik' | 'animasyon', ad: string, son: () => void, min = 0) => <label className="satir"><span>{ad}</span><input type="range" min={min} max={1} step={.05} value={s[k]} onChange={e => set({ [k]: +e.target.value } as Partial<Saved>)} onPointerUp={son} /><output>{yuzde(Math.round(s[k] * 100))}</output></label>
  const anah = (ad: string, v: boolean, f: (v: boolean) => void, not?: string) => <label className="satir"><span>{ad}{not && <small>{not}</small>}</span><input type="checkbox" role="switch" checked={v} onChange={e => f(e.target.checked)} /></label>
  const dene = () => audio.hit('cam', .8, 0, 120)
  return <div className="sayfa ayar"><h1 className="gir-sol">Ayarlar</h1><Telefon /><div className="iki">
    <section className="gir-alt" style={{ animationDelay: '40ms' }}><h2>Ses</h2>{anah('Ses', s.ses, v => { set({ ses: v }); if (v) setTimeout(dene, 60) })}{kay('genel', 'Genel', dene)}{kay('efekt', 'Efekt', dene)}{kay('ortam', 'Ortam ve doğa', () => {})}{kay('muzik', 'Müzik', () => {})}{anah('Nefeste sesli yönlendirme', s.nefesSes, v => set({ nefesSes: v }), 'Nefes al, tut, ver diye yumuşak bir ses söyler')}{anah('Sahnelerin kendi sesi', s.sahneSes, v => set({ sahneSes: v }), 'Denizde dalga, camda yağmur')}{canVibrate && anah('Titreşim', s.titresim, v => { set({ titresim: v }); if (v) setTimeout(() => vibrate(30), 30) })}</section>
    <section className="gir-sag" style={{ animationDelay: '80ms' }}><h2>Görüntü</h2>
      <div className="satir" role="radiogroup" aria-label="Dil"><span>Dil</span><div className="uclu">{([['tr', 'T\u00fcrk\u00e7e'], ['en', 'English']] as const).map(([k, ad]) => <button key={k} role="radio" lang={k} aria-checked={EN === (k === 'en')} onClick={() => dilSec(k)}>{ad}</button>)}</div></div>
      <div className="satir" role="radiogroup" aria-label="Tema"><span>Tema</span><div className="uclu">{([['koyu', 'Karanlık'], ['acik', 'Aydınlık'], ['sistem', 'Cihaz']] as const).map(([k, ad]) => <button key={k} role="radio" aria-checked={s.tema === k} onClick={() => set({ tema: k })}>{ad}</button>)}</div></div>
      {kay('parcacik', 'Parçacık miktarı', () => {}, .2)}{kay('animasyon', 'Sarsıntı ve titreme', () => {})}
      {anah('Hareketi azalt', reduced(), v => set({ azalt: v }), 'Sarsıntı, donma ve büyük geçişler kapanır. Eşyalar yine kırılır.')}
      {anah('Kare hızı göstergesi', s.olcer, v => set({ olcer: v }), 'Yıkım Odası’nda saniyedeki kareyi ve en düşük değeri gösterir.')}
      {document.fullscreenEnabled && <div className="satir"><span>Tam ekran{tam && <small>{tam}</small>}</span><button className="dug" onClick={() => { const d = document; (d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen()).then(() => setTam('')).catch(() => setTam('Tarayıcı burada tam ekrana izin vermedi.')) }}>{I.tam} Aç / kapat</button></div>}
    </section></div>
    <details className="gzl gir-alt" style={{ animationDelay: '120ms' }}><summary>Gizlilik</summary>
      <p><b>Senden hiçbir bilgi toplanmaz.</b> Hesap yok, reklam yok, takip yok. Uygulama internete bir şey göndermez.</p>
      <p>Ayarların, favorilerin, keşiflerin ve sayaçların yalnızca bu cihazda durur. Sildiğinde onlar da silinir.</p>
      <p>Video kaydı yalnızca sahneyi ve oyunun sesini alır; kamera ve mikrofon kaydedilmez. Video sen paylaşmadıkça ya da kaydetmedikçe cihazdan çıkmaz.</p>
      <p>Sana Özel'de yazdığın sözler yalnızca bu cihazda saklanır. Gitmeyen mektup, karaladığın mesaj ve çizimin hiç kaydedilmez, sayfa kapanınca kaybolur. <button className="dug" disabled={!Object.keys(s.ozel).length} onClick={() => set({ ozel: {} })}>{Object.keys(s.ozel).length ? 'Yazdıklarımı sil' : 'Saklanan yazı yok'}</button></p>
      <p>Bu bir oyundur; sağlık önerisi ya da tedavi yerine geçmez.</p></details></div>
}
