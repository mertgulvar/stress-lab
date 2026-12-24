# STRESS LAB: kaldığımız yer

Son güncelleme: 24 Aralık 2026. **Paket 1 ve 2 bitti, sıra Paket 3'te (Mıncıklama ve Patlatma).**
Oynanabilir bağlantı: https://claude.ai/artifact/7Mi3CaRCB76Jcurnrojzhv (slug 337aff75-0216-40e2-a3e8-d730417f2719; aynı adrese yeni sürüm konur)

## Paket 1'de olanlar (12 eşya ve 5 araçla başladı)
- Ana ekran: düşen tabakla açılış, darbede zıplayan başlık, başlığın noktası olan turuncu top, vurulabilen yıkım sahnesi, 5 canlı kart (çark, balonlar, kâğıt, nefes, yanan düğme), Favorilerim, "Bana Bir Şey Öner" (son beş tekrar etmez).
- Yıkım Odası: 12 eşya, 6 araç (el, tahta çekiç, büyük tokmak, lastik çekiç, ezici pres, kesici), kategori, arama, son ve en çok kullanılanlar, sahne düğmeleri.
- Turuncu topun geçişleri: ana ekran -> Yıkım Odası (yere çarpar, ilk eşya düşer) ve geri.
- Ayarlar: ses kanalları, titreşim, parçacık, sarsıntı, tema, hareketi azalt, tam ekran, kare hızı göstergesi. Favoriler. Kayıt localStorage'da, kapalıysa bellekte.
- Sesler kodla üretiliyor (src/audio/synth.ts). ElevenLabs kullanılmadı.

## Bilerek ertelenenler (menüde boş kapı yok)
- Mıncıklama, Patlatma, Kâğıt, Sakinleşme ve Mini Oyunlar henüz ayrı oda değil; ana ekrandaki kartlarında oynanıyor. Odası bitince kart odaya açılacak ve menüye eklenecek.
- Kişisel özet ekranı: sayılar şimdiden kaydediliyor (kirilan, kullanim), ekranı Paket 5'te.

## Paket 2'de olanlar
- 100 eşyanın tamamı src/catalog/items.ts içinde, sırası istek listesindeki numaralarla aynı. 16 malzeme (kâğıt, köpük, taş, buz ve sabun eklendi).
- 12 araç ve ayrıca El: tahta çekiç, tokmak, lastik çekiç, pres, kesici, sıkıştırıcı, sapan, top fırlatıcı, boya, yoğurucu, yırtma, patlatma (iğne).
- Eşya davranışları (ItemDef.davranis): asili, yuru, ucak, roket, topac, saat, kar, sisir, erir, yoyo, kaygan, ters. Yeni eylemler types.ts içindeki Act'te açıklamalı.
- Ses sayısı 87. Eşya resimleri bellekte sınırlı tutulur (world.ts, buda()).
- Test sonucu: 100/100. Ayrıntı kanit/paket-2/otomatik-test.txt.

## Paket 3 yapılacaklar
1. Mıncıklama odası: önce çark, pop-it, stres topu, slime kusursuz olsun; sonra diğer 16 oyuncak. Ana ekrandaki çark kartı (src/ui/toys.tsx, Cark) başlangıç noktası. Turuncu top burada stres topu olur.
2. Patlatma odası: balon, su balonu, patpat, pop-it, renkli baloncuk, köpük, jöle topu, uçan balon, hedef, şişen büyük balon. Kombo notaları toys.tsx içindeki Balon'da hazır. Turuncu top şişip balona dönüşür.
3. Kartları odalara bağla, menüye ekle (telefonda en fazla 5 sekme, gerisi "Daha fazla"), oneri.ts'ye ekle.
4. Slime için temas anının çevresindeki 8 kareye bak (test/kare.py örnek).

## Kod haritası
- src/catalog/items.ts: eşya kataloğu. parts[0] ana parça; hit / stages / end basamakları.
- src/engine/world.ts: Matter.js fizik (120 Hz sabit adım), hasar, kırılma, araçlar, çizim. geom.ts: çatlak ve kesim. lattice.ts: esneme ve göçme ağı. gl.ts: WebGL2 çizici. fx.ts: parçacık, leke, araç resimleri. materials.ts: malzeme davranışı. stage.ts: arka plan.
- src/audio: synth.ts (saf üretim), audio.ts (Web Audio kanalları).
- src/ui: ekranlar, toys.tsx (canlı kartlar), ball.ts (topun uçuşu). src/state/store.ts: kayıt.
- Hata tekrarlama: konsolda __lab.seed tohumu verir; adrese ?tohum=123 eklenince aynı rastgelelik kurulur.

## Çalıştırma
npm install, sonra npm run dev. Yayın: npm run build -> dist/.
Testler (dev sunucusu 5199 portunda açıkken): python3 test/oto.py (100 eşya x 13 araç), uzun.py, kare.py, vitrin.py, araclar.py; yayın sürümü 4173 portunda açıkken oyna.py [tel]; ses: node --experimental-transform-types test/ses.mjs

## Ölçülmeyenler
- Gerçek telefon ve gerçek ekran kartında kare hızı ölçülmedi. Ayarlar > Kare hızı göstergesi bunun için.
- Sesler sayısal denetlendi (bozulma, süre, başlangıç, çeşitlilik) ama kulakla dinlenmedi.
