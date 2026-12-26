# STRESS LAB: kaldığımız yer

Son güncelleme: 27 Aralık 2026. **Sürüm 2.5, Türkçe ve İngilizce, kendi adresinde yayında. Beş paket bitti; iPhone uygulaması hazırlandı, App Store hesabı bekleniyor (magaza/YAYIN.md).**
Site: https://stress-lab.github.io/ (İngilizce giriş: /en/)
Eski bağlantı da çalışır: https://claude.ai/artifact/7Mi3CaRCB76Jcurnrojzhv (slug 337aff75-0216-40e2-a3e8-d730417f2719; aynı adrese yeni sürüm konur)

## Neler var
- Ana sayfa: canlı kartlar, "Şu an nasılsın?" (5 ruh hali, her biri 4 duraklı tur), Bana Bir Şey Öner.
- Yıkım Odası: 100 eşya, 12 araç ve el.
- Sana Özel: 19 oyun, üç bölüm: Dövüş salonu (6), İki kişilik (4), Sözlerin (9).
- Yarışma: 13 yarış (Seviye + Rekor) ve 7 bilgisayar rakibine karşı Kupa.
- Çark: 7 çark. Her basış hız ekler: 2-3 basış yavaş, art arda basış çok hızlı.
- Patlatma: 11 tür. Kağıt Odası: 8 oyuncak; atışta hedef çöp kovası, basket potası ya da kutu kulesi.
- Sakinleşme: nefes ve 12 sahne. Müzik: 10 parça (tarayıcıda canlı üretilir, telifsiz) ve 6 doğa sesi.
- Mini Oyunlar: 14 oyun. Seviye (20) ve Rekor ayrı düzenler. Özet ve keşifler. Favoriler. Ayarlar.

## 2.5 ile gelenler (Yarışma)
- Mıncıklama tamamen kaldırıldı (sik.ts, mekanik.ts, kinetik, slime oyuncağı). Eski kayıtlardaki mincik alanları store.ts içinde silinir. slime.ts yalnız Camdaki yağmur için duruyor.
- Yarışma: src/oda/yaris3.ts (3B: bardak, takip) ve src/oda/yaris.ts (farkli, kactane, saniye, refleks, sira, renk, sayilar, olcu, ip, golge, kasa). Yeni soru-cevap yarışı `soruluk([1. seviye hedefi, 20. seviye hedefi], adim, k => ...)` ile yazılır, liste.ts içindeki YARISLAR'a `tur` (güçlü yan) ve `par` (rakiplerin ortalama puanı) ile eklenir.
- Yarışlar başlangıç kartıyla açılır (süre oyuncu Başla deyince akar). Mini Oyunlar eskisi gibi.
- Kupa: src/ui/Kupa.tsx. 8 > 6 > 4 > 2 > 1, dört tur, tek can, beş lig (LIG). Rakipler bilgisayardır, ekranda öyle yazar. bolum.ts `kupa` düzeni.
- Çeviri dikkat: düz küçük harfli oyun kimliği sözlükte düz anahtar olmamalı (saniye örneği), `dosya.tsx:metin` kullan.
- Testler: test/kupa.py [tel] [en] bütün kupayı oynar (N=6 kaybeden oyuncu); test/kural.py yaris; test/yarisikon.py [ad] raf resimleri (sözlük değişince önce 5199 yeniden başlatılır); gez, dil, ust, internetsiz yarışları da gezer.

## 2.4 ile gelenler (hata temizliği)
- Kutuları ez baştan yazıldı: her kutunun yeri belli, dimdik iner, devrilmez, üst üste binmez. Kırıklar kutuyu kaldırmaz (World.yalnizYer), pres inen kutunun yolundan çekilir (World.presDur). Rekorda sahne sıfırlanmaz, her kutu süre kazandırır.
- Patlamış mısır: Salla yalnız tenceredekini hoplatır, düşen mısır tezgahta kalır. Yeni mısırda tencere kayarak değişir; hepsi patlayınca kendiliğinden gelir.
- Uçan demet: sandık yerdeyken de açılır, yeni demet hep gelir, demet ekrandan kaçmaz.
- Biten her şey kendiliğinden yenilenir: baloncuklar, sözünü kır, silindir, sifon, kara delik, mesaj, çiz ve kır.
- Dart kapışması: havada dart varken dertler değişince maç kilitleniyordu. Ana sayfa kartlarında yavaş karede top kayboluyordu (toys.tsx küçük adım).
- Testler: test/serit.py (oda|mini) [tel] her oyuncağı hırpalayıp film şeridi çıkarır; test/yenile.py biten yenileniyor mu; test/yikimtara.py 100 eşyada havada kalan, batan, yükselen arar.

## 2.3 ile gelenler
- Renk ayır, Malzemesine ayır, Söyleneni parçala, Slime biçimi kaldırıldı.
- İki ayrı düzen: Seviye (20 seviye, `bolum` kaydı) ve Rekor (tek tur, `rekor` kaydı). bolum.ts: `B.rekor`, `B.surekli(adim)` durmadan süren oyunlar, `B.asama` tablo sayan oyunlar, `B.uzat` süre kazandırır. Rekorda bölüm geçilince oyun durmadan L+2 olur, 20'den sonra süre ve hak küçülmeye devam eder, yani her tur bir yerde biter.
- Zorluk baştan arttı: 1. seviye eski 5-6. bölüm kadar. Yeni engeller: karışık ve ters sayılar (Sırayla patlat), kendi düşen top (Birleştir), kırılmaz taş (Eşle), tuzak düğme (Seri bas), yer değiştiren kartlar (Eşini bul). Can 6. seviyede ikiye, 13'te bire iner.
- İnternetsiz: arac/cevrimdisi.ts derleme sonunda dist/sw.js yazar, bütün dosyalar telefona iner. src/cevrimdisi.ts kayıt, src/ui/Telefon.tsx ekran. Yalnız github.io ve localhost'ta çalışır. Test: python3 test/internetsiz.py
- python3 test/kural.py duzen=rekor L=1 her oyunun rekor turunu oynatır.

## 2.2 ile gelenler
- Fotoğrafların bölümü tamamen kaldırıldı (yapboz, buğulu cam, kar küresi, kaleydoskop, manzara, foto.ts).
- Her oyunun kuralı, ilerlemesi ve sonu var. Ortak kural src/oda/bolum.ts: 10 bölüm, hedef, can, hak, süre. Hedefe varan geçer, canı, hakkı ya da süresi biten yanar. `bolumlu((cv,o,B)=>...)` ile yazılır; oyun yalnız B.basla, B.arti, B.olc, B.hata, B.harca, B.yan çağırır. Ekran: src/ui/Tur.tsx. Geçilen bölümler store.ts içindeki `bolum` alanında.
- Bu kurala bağlı 23 oyun: 18 mini oyun, tahta, hız topu, ışıklı duvar, dart, buruştur ve at. Kolay/Normal/Zor ve süresiz mod kalktı. Slime, çark, nefes, patlatma gibi oyuncaklar oyun değil, serbest.
- Birleştir'de kabın kenarı artık yalnız ağza kadar. Top kabın dışına düşerse ya da çizginin üstünde 2 saniye kalırsa oyun biter.
- Test: python3 test/kural.py [oyun,oyun] [kim=iyi,kotu,bos] [L=1,5,10] [tekrar=3] [pc] her oyunu iyi, kötü ve boş duran oyuncuyla oynar. python3 test/tur.py [tel] [en] ekranları çeker, taşma ve çakışma arar.

## 2.1 ile gelenler
- İki dil. Kaynak kod Türkçe kalır; dil/eklenti.ts derleme sırasında her metni dil/en-1..3.txt sözlüğünden çevirip (EN ? İngilizce : Türkçe) yapar. Yeni metin eklenince derleme "çevrilmemiş" diye listeler; sözlüğe `Türkçe ¦ English` satırı eklenir. Aynı sözcüğün iki anlamı varsa anahtar `dosya.ts:metin` ya da `birim:metin` olur.
- Dil seçimi index.html başında: ?dil=en|tr, sonra kayıtlı seçim (stresslab.dil), sonra tarayıcının dili. Üstte TR/EN düğmesi, Ayarlar'da Dil. Dil değişince sayfa yeniden açılır (src/dil/dil.ts).
- İngilizce nefes sesi src/ses/en-*.mp3 (Chatterbox). Üstünde yazı olan raf resimlerinin İngilizcesi public/ikon/en (DIL=en python3 test/ikon.py ozel- kagit-).
- Yayın: main dalına her gönderimde .github/workflows/pages.yml siteyi derleyip `site` dalına koyar. `stress-lab` organizasyonundaki stress-lab.github.io deposu bu dalı yarım saatte bir alıp https://stress-lab.github.io/ adresinde yayınlar (hemen istersen o depoda Actions > Yayınla > Run workflow). Eski adres mertgulvar.github.io/stress-lab yönlendirir (gh-pages dalı, yonlendir/). Paylaşım görselleri test/kapak.py ile çekilir.
- Test: python3 test/dil.py [tel] İngilizce arayüzü gezer, kalan Türkçe ve kırpılan yazıyı listeler.

## 2.0 ile gelenler
- Sözlerin bölümü gerçekçi oldu: src/oda/yazi3.ts yazıyı 3B harfe çevirir; soz3.ts cam harf kırma ve yol silindiri; soz4.ts sifon, karar çarkı, kara delik (ışık bükülmesi gölgelendiricide). gl3.ts yüzeyleri: 22 cam (Mal.sef ile saydam), 23 asfalt, 24 fayans, 25 girdaplı su, 26 fırçalanmış metal ve ahşap.
- İki kişilik mod: src/oda/mac.ts (sıra, tur, puan). tahta2, hiztopu2, duvar2, dart2. Skor Oda.tsx içinde çizilir (bil.iki). Işık kapışması aynı anda oynanır: telefonda karşılıklı, bilgisayarda QWAS ve OPKL.
- Nefes komutları Chatterbox Multilingual (tr) ile üretildi, src/ses/*.mp3. Cihaz sesi artık kullanılmıyor.
- o.bildir({ not: '...' }) oyuncağın altında kısa bir yazı gösterir.

## 1.4 ile gelenler
- Canavar tamamen kaldırıldı (kullanıcı ciddi bir görünüm istedi). Yerine 3B dövüş salonu: src/oda/salon.ts (manken, torba, hiztopu, duvar) ve salon2.ts (tahta, dart). Manken yüzsüzdür. Govde sınıfı ezilen yüzey, Eldiven sınıfı birinci kişi eldivenler. gl3.ts yüzeyleri: 18 baskılı deri, 19 deri, 20 salon duvarı ve minder, 21 ahşap.
- test/kare.py: bir hareketin tam anındaki kareyi yakalar.
- Karar: gerçek birinin fotoğrafı uyarı yazısıyla da hedef yapılmaz. Hedefe yalnız yazı yazılır.

## 1.3 ile gelenler
- ozel4.ts: harf kır, silindir, sifon, kara delik, mesaj karala. ozel5.ts: kuma yaz, karar çarkı, yapboz, buğulu cam, kar küresi, kaleydoskop. foto.ts: açılan fotoğraf, yalnız bellekte; bir kez açılınca bütün fotoğraf oyunları kullanır.
- Karar değişmedi: gerçek birinin fotoğrafı dövülen ya da vurulan hedef yapılmaz.

## 1.2 ile gelenler
- Sana Özel odası: ozel2.ts (mektup, çiz ve kır, manzara). Yazılanlar store.ts içindeki `ozel` alanında; mektup, çizim ve fotoğraf hiç saklanmaz. Karar: gerçek birinin fotoğrafı hedef olarak kullanılmaz, fotoğraf yalnız manzara için açılır. Bu odada video kaydı yok.
- Tekrarlar kalktı: Patlatma'daki pop-it yerine patlamış mısır, Kağıt'taki gazete yerine damga (gazete Yırt'ın kağıt seçeneğinde), Mıncıklama'daki sıvı dalgası çıktı (Sakinleşme'de duruyor), mini pop-it yerine Boruları bağla, mini basket yerine Mini golf, 30 saniye balon yerine Sırayla patlat. Yenileri src/oda/yeni.ts. Eski favoriler store.ts içindeki ESKI ile taşınır.
- Secenek'e yeni tipler: 'dosya' (fotoğraf) ve çok satırlı 'yazi' (uzun). Oyuncak o.bildir({ deger: {...} }) ile düğmelerin değerini değiştirir.
- Test: python3 test/ozel.py [tel] yeni oyunların hepsini sonuna kadar oynar.

## 1.1 ile gelenler
- Eşyanın üstüne yazı (World.yaz): bant dokuya işlenir, eşyayla kırılır. Video kaydı (src/kayit.ts, ui/Kayit.tsx): 15 saniye, sesli, kayıtta kırılma anı ağır çekim.
- iPhone: Capacitor 9, ios/ klasörü, köprü src/yerel.ts (titreşim, paylaşma, durum çubuğu). Node 24 gerekir. npm run build && npx cap sync ios.
- Simülatör denemesi VITE_DENEME=1 ile derlenir. Mağaza görselleri: python3 magaza/ekranlar.py. Simge: magaza/uret.py.

## Açık kalan işler
- iPhone derlemesi GitHub'ın Mac'inde geçti; iPhone 17 Pro simülatöründe (iOS 26.5) odalar, video kaydı ve paylaşma menüsü çalıştı. Kod: github.com/mertgulvar/stress-lab, ekranlar simulator dalında. Sırada Apple üyeliği ve TestFlight var. Gerçek telefonda henüz denenmedi.

## Kod haritası
- src/catalog/items.ts: eşya kataloğu. parts[0] ana parça; hit / stages / end basamakları.
- src/engine/world.ts: Matter.js fizik (120 Hz sabit adım), hasar, kırılma, araçlar, çizim. geom.ts: çatlak ve kesim. lattice.ts: esneme ve göçme ağı. gl.ts: WebGL2 çizici. fx.ts: parçacık, leke, araç resimleri. materials.ts: malzeme davranışı. stage.ts: arka plan.
- src/audio: synth.ts (saf üretim), audio.ts (Web Audio kanalları).
- src/ui: ekranlar, toys.tsx (canlı kartlar), ball.ts (topun uçuşu). src/state/store.ts: kayıt.
- Hata tekrarlama: konsolda __lab.seed tohumu verir; adrese ?tohum=123 eklenince aynı rastgelelik kurulur.

- src/oda: oyuncaklar. cekirdek.tsx ortak arayüz (Oyuncak) ve Tuval; liste.ts bütün oyuncak ve oyunların listesi; gl3.ts 3B çizici; gpu.ts sıvılar; sik, slime, su, kum, iki, mekanik, cark, patlat, kagit, sakin, oyun odaların içeriği.
- src/audio/muzik.ts: müzik parçaları. src/ui/Oda.tsx, Mini.tsx, Muzik.tsx, Ozet.tsx: ekranlar. oneri.ts: öneriler ve turlar.
- public/ikon: raf resimleri; test/ikon.py gerçek görüntüden yeniden üretir.

## Yeni oyuncak eklemek
src/oda içinde bir Yap yaz, liste.ts'ye ekle, python3 test/ikon.py ad çalıştır. Raf, favori, özet ve öneri kendiliğinden tanır.

## Çalıştırma
npm install, sonra npm run dev. Yayın: npm run build -> dist/.
Testler (dev sunucusu 5199): oto.py (100 eşya), ses2.py (sesler), ikon.py. Yayın sürümü (4173): oda-uzun.py, oyna.py [tel], URL=http://127.0.0.1:4173/ gez.py [tel] [oda].

## Ölçülmeyenler
- Gerçek telefonda ve gerçek ekran kartında kare hızı. Ayarlar > Kare hızı göstergesi bunun için.
- Sesler ve müzik sayısal denetlendi ama kulakla dinlenmedi.
