# App Store'a çıkış: kim ne yapıyor

## Hazır olanlar
iPhone projesi (`ios/`), simge, açılış ekranı, 7 mağaza görseli (`magaza/ekran`, 1320x2868), mağaza metinleri, gizlilik ve destek sayfaları, Mac olmadan derleyip Apple'a yükleyen GitHub akışı (`.github/workflows/iphone.yml`).

## Mert'in yapacakları (kimlik, ödeme ve onay gerektirdiği için)
1. **GitHub deposu:** github.com/new adresinde adı `stress-lab`, Private, boş bir depo aç.
2. **Apple geliştirici üyeliği:** developer.apple.com/programs/enroll. Yıllık 99 dolar. Bireysel üyelikte satıcı adı olarak kendi adın görünür.
3. **App Store Connect:** Uygulamalar > + > Yeni uygulama. Ad ve metinler `magaza-metinleri.md` dosyasında. Paket kimliği `com.mertgulvar.stresslab` listede yoksa önce developer.apple.com > Identifiers'dan ekle.
4. **Anahtar:** App Store Connect > Kullanıcılar ve Erişim > Entegrasyonlar > App Store Connect API > yeni anahtar, yetki "Admin". İnen `.p8` dosyasını kimseyle ve sohbette paylaşma.
5. **GitHub gizli değerleri:** depo > Settings > Secrets and variables > Actions: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (dosyanın içeriği), `APPLE_TEAM_ID`.
6. Actions > iPhone > Run workflow. 15-20 dakika sonra sürüm TestFlight'ta görünür, kendi telefonunda dene.
7. Görselleri ve metinleri ekle, sürümü seç, "İncelemeye gönder".

## Yayından önce bir kez bak
- `gizlilik.html` ve `destek.html` içindeki E-POSTA-BURAYA yerine adresini yaz; ikisi de herkese açık bir adreste durmalı.
- Paket kimliği ilk yüklemeden sonra değiştirilemez.
