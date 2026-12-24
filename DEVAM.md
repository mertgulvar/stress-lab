# STRESS LAB: kaldığımız yer

Son güncelleme: 24 Aralık 2026. **Paket 1 bitti, sıra Paket 2'de.**
Oynanabilir bağlantı: https://claude.ai/artifact/7Mi3CaRCB76Jcurnrojzhv (slug 337aff75-0216-40e2-a3e8-d730417f2719; aynı adrese yeni sürüm konur)

## Paket 1'de olanlar
- Ana ekran: düşen tabakla açılış, darbede zıplayan başlık, başlığın noktası olan turuncu top, vurulabilen yıkım sahnesi, 5 canlı kart (çark, balonlar, kâğıt, nefes, yanan düğme), Favorilerim, "Bana Bir Şey Öner" (son beş tekrar etmez).
- Yıkım Odası: 12 eşya, 6 araç (el, tahta çekiç, büyük tokmak, lastik çekiç, ezici pres, kesici), kategori, arama, son ve en çok kullanılanlar, sahne düğmeleri.
- Turuncu topun geçişleri: ana ekran -> Yıkım Odası (yere çarpar, ilk eşya düşer) ve geri.
- Ayarlar: ses kanalları, titreşim, parçacık, sarsıntı, tema, hareketi azalt, tam ekran, kare hızı göstergesi. Favoriler. Kayıt localStorage'da, kapalıysa bellekte.
- 51 ses kodla üretiliyor (src/audio/synth.ts). ElevenLabs kullanılmadı.

## Bilerek ertelenenler (menüde boş kapı yok)
- Mıncıklama, Patlatma, Kâğıt, Sakinleşme ve Mini Oyunlar henüz ayrı oda değil; ana ekrandaki kartlarında oynanıyor. Odası bitince kart odaya açılacak ve menüye eklenecek.
- Kişisel özet ekranı: sayılar şimdiden kaydediliyor (kirilan, kullanim), ekranı Paket 5'te.

## Paket 2 yapılacaklar
1. Kalan 88 eşya. Yalnız src/catalog/items.ts'ye kayıt ekle; yeni bir fiil gerekirse types.ts içindeki Act'e ve world.ts içindeki acts()'e bir kez ekle.
2. Kalan 7 araç: sıkıştırıcı, fırlatma aracı (sapan), top fırlatıcı, boya püskürtücü (world.decal hazır), sünger ezici, yırtma, patlatma.
   Not: istekte 12 araç var; "El" bunlara ek olarak duruyor.
3. Her 10-15 eşyada test/oto.py ve test/vitrin.py çalıştır, benzeyenleri yeniden çiz.

## Kod haritası
- src/catalog/items.ts: eşya kataloğu. parts[0] ana parça; hit / stages / end basamakları.
- src/engine/world.ts: Matter.js fizik (120 Hz sabit adım), hasar, kırılma, araçlar, çizim. geom.ts: çatlak ve kesim. lattice.ts: esneme ve göçme ağı. gl.ts: WebGL2 çizici. fx.ts: parçacık, leke, araç resimleri. materials.ts: malzeme davranışı. stage.ts: arka plan.
- src/audio: synth.ts (saf üretim), audio.ts (Web Audio kanalları).
- src/ui: ekranlar, toys.tsx (canlı kartlar), ball.ts (topun uçuşu). src/state/store.ts: kayıt.
- Hata tekrarlama: konsolda __lab.seed tohumu verir; adrese ?tohum=123 eklenince aynı rastgelelik kurulur.

## Çalıştırma
npm install, sonra npm run dev. Yayın: npm run build -> dist/.
Testler (dev sunucusu 5199 portunda açıkken): python3 test/oto.py, uzun.py, kare.py, vitrin.py; ses: node --experimental-transform-types test/ses.mjs

## Ölçülmeyenler
- Gerçek telefon ve gerçek ekran kartında kare hızı ölçülmedi. Ayarlar > Kare hızı göstergesi bunun için.
- Sesler sayısal denetlendi (bozulma, süre, başlangıç, çeşitlilik) ama kulakla dinlenmedi.
