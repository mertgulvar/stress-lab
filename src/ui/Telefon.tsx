import { cihaz, ekle, useHal } from '../cevrimdisi'
import { yuzde } from '../dil/dil'
/** Telefona ekle ve internetsiz oyna: Ayarlar'da durur, ana ekrandaki düğme buraya getirir */
export function Telefon() {
  const h = useHal(); if (h.durum === 'yok') return null
  return <section className="tlf gir-alt" id="internetsiz"><h2>İnternetsiz oyna</h2>
    <div className={'tlf-d ' + h.durum} role="status"><b>{h.durum === 'hazir' ? 'Hazır. Bütün oyunlar bu cihazda.' : h.durum === 'hata' ? 'İndirilemedi. İnternete bağlanıp sayfayı yenile.' : `Oyunlar iniyor, ${yuzde(Math.round(h.oran * 100))}`}</b>{h.durum === 'iniyor' && <span className="ilr"><i style={{ width: h.oran * 100 + '%' }} /></span>}</div>
    {h.uygulama ? <p>Uygulama gibi açtın. İnternet kapalıyken de aynı simgeden girebilirsin.</p> : h.eklenir ? <><p>Ana ekranına ekle, uygulama gibi açılsın. Uçak modunda bile çalışır.</p><button className="ana-dug" onClick={() => void ekle()}>Ana ekrana ekle</button></>
      : cihaz === 'ios' ? <><ol><li>Bu sayfayı Safari'de aç.</li><li>Paylaş düğmesine bas (kareden çıkan ok). Göremezsen üç noktanın içindedir.</li><li>"Ana Ekrana Ekle"yi seç, sonra "Ekle"ye bas.</li><li>Yeni simgeye internet varken bir kez dokun, burada "Hazır" yazmasını bekle.</li></ol><p>Artık uçak modunda bile o simgeden oynarsın. Seviyelerin ve rekorların simgede sıfırdan başlayabilir.</p></>
        : cihaz === 'android' ? <><ol><li>Bu sayfayı Chrome'da aç.</li><li>Sağ üstteki üç noktaya bas.</li><li>"Ana ekrana ekle"yi seç.</li></ol><p>Artık uçak modunda bile o simgeden oynarsın.</p></>
          : <p>Bu adresi telefonunda aç, Ayarlar'da aynı yerden ana ekranına ekle. Bu bilgisayarda da internet yokken aynı adresten açılır.</p>}
  </section>
}
