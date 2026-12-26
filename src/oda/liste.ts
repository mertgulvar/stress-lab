import type { Secenek, Tanim, Yap } from './cekirdek'
/* Odaların ve oyunların tek listesi. Yeni oyuncak eklemek için buraya bir satır yeter. */
export type OdaId = 'ozel' | 'cark' | 'patlat' | 'kagit' | 'sakin' | 'mini'
export interface Oda { id: OdaId; ad: string; yol: string; alt: string; renk: string; koyu: string; ilk: string; liste: Tanim[] }
const su = (a: string) => async () => (await import('./su')).su(a), iki = (a: 'patpat') => async () => (await import('./iki'))[a], cark = (a: string) => async () => (await import('./cark')).cark(a)
const SUPUR: Secenek = { id: 'supur', ad: 'Süpür', tip: 'dugme' }
const R = (ilk: string, ...c: string[]): Secenek => ({ id: 'renk', ad: 'Renk', tip: 'renk', liste: c.map(x => [x, x]), ilk })
const CK: Secenek[] = [{ id: 'cevir', ad: 'Çevir', tip: 'dugme' }, { id: 'yon', ad: 'Yön', tip: 'sec', liste: [['sag', 'Sağa'], ['sol', 'Sola']], ilk: 'sag' }, { id: 'dur', ad: 'Durdur', tip: 'dugme' }]
const KAG: Secenek = { id: 'tur', ad: 'Kağıt', tip: 'sec', liste: [['cizgili', 'Çizgili'], ['bos', 'Boş'], ['sari', 'Sarı'], ['gazete', 'Gazete']], ilk: 'cizgili' }, DERT: Secenek = { id: 'yazi', ad: 'Derdini yaz', tip: 'yazi' }
const oz4 = (a: 'sansur') => async () => (await import('./ozel4'))[a], sz3 = (a: 'harf' | 'silindir') => async () => (await import('./soz3'))[a], sz4 = (a: 'sifon' | 'karadelik' | 'carkifelek') => async () => (await import('./soz4'))[a], oz5 = (a: 'kumyazi') => async () => (await import('./ozel5'))[a]
const sal = (a: 'manken' | 'torba' | 'hiztopu' | 'duvar' | 'hiztopu2' | 'duvar2') => async () => (await import('./salon'))[a], sal2 = (a: 'tahta' | 'dart' | 'tahta2' | 'dart2') => async () => (await import('./salon2'))[a], oz2 = (a: 'mektup' | 'cizkir') => async () => (await import('./ozel2'))[a]
export const ODALAR: Oda[] = [
  { id: 'ozel', ad: 'Sana Özel', yol: 'ozel', alt: 'Dövüş salonu, iki kişilik oyunlar, sözlerin', renk: '#e5384a', koyu: '#2c0d13', ilk: 'manken', liste: [
    { id: 'manken', ad: 'Antrenman mankeni', grup: 'Dövüş salonu', ipucu: 'Göğsüne bugünün derdini yaz, sonra vur. Dokunduğun yere yumruk iner.', birim: 'yumruk', yap: sal('manken'), secenek: [{ id: 'yazi', ad: 'Üstüne yaz', tip: 'yazi', yer: 'örn. Pazartesi sabahı', dug: 'Diktir', en: 40 }, R('#4a4d55', '#4a4d55', '#1f2024', '#6b4630', '#4b5a3a')] },
    { id: 'torba', ad: 'Kum torbası', grup: 'Dövüş salonu', ipucu: 'Üstüne derdini yaz, vur. Savurarak vurursan daha sert gider.', birim: 'yumruk', yap: sal('torba'), secenek: [{ id: 'yazi', ad: 'Üstüne yaz', tip: 'yazi', yer: 'örn. Bitmeyen işler', dug: 'Diktir', en: 40 }, R('#7a1015', '#7a1015', '#1d1e22', '#16305e', '#6b4a2a')] },
    { id: 'tahta', ad: 'Tahta kır', grup: 'Dövüş salonu', ipucu: 'Basılı tut, güç inip çıkıyor. Tepedeyken bırak. Üç vuruşta hedefe ulaş.', oyun: true, hakAd: 'vuruş kaldı', birim: 'tahta', yap: sal2('tahta'), secenek: [{ id: 'yazi', ad: 'Tahtaya yaz', tip: 'yazi', yer: 'örn. Son teslim tarihi', dug: 'Yaz', en: 40 }] },
    { id: 'hiztopu', ad: 'Hız topu', grup: 'Dövüş salonu', ipucu: 'Bir sağa bir sola vur, araya boşluk girmesin. Ritim bozulunca can gider.', oyun: true, birim: 'vuruş', yap: sal('hiztopu'), secenek: [R('#7d1418', '#7d1418', '#1d1e22', '#5a3a1e')] },
    { id: 'duvar', ad: 'Işıklı duvar', grup: 'Dövüş salonu', ipucu: 'Yanan yastığa ışığı sönmeden vur. Kaçırdığın her ışık can götürür.', oyun: true, birim: 'isabet', yap: sal('duvar'), secenek: [{ id: 'ses', ad: 'Ritim çalsın', tip: 'ac', ilk: true }] },
    { id: 'dart', ad: 'Dart tahtası', grup: 'Dövüş salonu', ipucu: 'Dilimlere dertlerini yaz, dartların bitmeden hepsini düşür. Savur ya da hedefe dokun.', oyun: true, hakAd: 'dart kaldı', birim: 'dert puanı', yap: sal2('dart'), secenek: [{ id: 'liste', ad: 'Dertlerini yaz', tip: 'yazi', yer: 'virgülle ayır: trafik, alarm, fatura', dug: 'Tahtaya yaz', en: 200 }] },
    { id: 'tahta2', ad: 'Tahta kapışması', grup: 'İki kişilik', ipucu: 'Basılı tut, güç inip çıkıyor. Tam tepedeyken bırak. Üç tur, en çok tahta kıran kazanır.', yap: sal2('tahta2'), secenek: [{ id: 'yazi', ad: 'Tahtaya yaz', tip: 'yazi', yer: 'örn. Son teslim tarihi', dug: 'Yaz', en: 40 }] },
    { id: 'hiztopu2', ad: 'Ritim kapışması', grup: 'İki kişilik', ipucu: 'Bir sağa bir sola dokun, ritmi bozma. 30 saniyede en uzun ritim kazanır.', yap: sal('hiztopu2') },
    { id: 'duvar2', ad: 'Işık kapışması', grup: 'İki kişilik', ipucu: 'Işık ikinizde de aynı anda yanar. İlk vuran sayıyı alır, 10 olan kazanır.', yap: sal('duvar2') },
    { id: 'dart2', ad: 'Dart kapışması', grup: 'İki kişilik', ipucu: 'Sırayla üçer dart. Dertlerden en çok can alan kazanır.', yap: sal2('dart2'), secenek: [{ id: 'liste', ad: 'Dertleri yazın', tip: 'yazi', yer: 'virgülle ayır: trafik, alarm, fatura', dug: 'Tahtaya yaz', en: 200 }] },
    { id: 'harf', ad: 'Sözünü kır', grup: 'Sözlerin', ipucu: 'Duymak istemediğin sözü yaz, harflerini tek tek parçala.', birim: 'harf kaldı', yap: sz3('harf'), secenek: [{ id: 'yazi', ad: 'Sözü yaz', tip: 'yazi', yer: 'örn. Olmaz', dug: 'Camdan yap', en: 60 }, { id: 'yeni', ad: 'Yeniden diz', tip: 'dugme' }] },
    { id: 'silindir', ad: 'Silindirle ez', grup: 'Sözlerin', ipucu: 'Basılı tut, yol silindiri sözünün üstünden geçsin.', birim: 'harf ezildi', yap: sz3('silindir'), secenek: [{ id: 'yazi', ad: 'Sözü yaz', tip: 'yazi', yer: 'örn. Son teslim yarın', dug: 'Yola diz', en: 60 }, { id: 'yeni', ad: 'Baştan', tip: 'dugme' }] },
    { id: 'sifon', ad: 'Sifonu çek', grup: 'Sözlerin', ipucu: 'Dertlerini kağıda yaz, suya at, üstteki düğmeye bas.', birim: 'dert gitti', yap: sz4('sifon'), secenek: [{ id: 'liste', ad: 'Dertlerini yaz', tip: 'yazi', yer: 'virgülle ayır: trafik, fatura', dug: 'At içine', en: 200 }, { id: 'cek', ad: 'Sifonu çek', tip: 'dugme' }] },
    { id: 'karadelik', ad: 'Kara delik', grup: 'Sözlerin', ipucu: 'Dertlerini kara deliğe savur, uzayıp kaybolsunlar.', birim: 'dert yutuldu', yap: sz4('karadelik'), secenek: [{ id: 'liste', ad: 'Dertlerini yaz', tip: 'yazi', yer: 'virgülle ayır: gürültü, kira', dug: 'Uzaya bırak', en: 200 }, { id: 'hepsi', ad: 'Hepsini yut', tip: 'dugme' }] },
    { id: 'sansur', ad: 'Mesajı karala', grup: 'Sözlerin', ipucu: 'Canını sıkan mesajı yaz. Üstünü karala ya da sözcüklere dokunup saçmaya çevir.', birim: 'sözcük kaldı', yap: oz4('sansur'), secenek: [{ id: 'yazi', ad: 'Mesajı yaz', tip: 'yazi', yer: 'Mesajı buraya yaz ya da yapıştır', dug: 'Aç', en: 320, uzun: true }, { id: 'mod', ad: 'Ne yapalım', tip: 'sec', liste: [['karala', 'Karala'], ['sacma', 'Saçmalat']], ilk: 'karala' }, { id: 'yeni', ad: 'Baştan', tip: 'dugme' }] },
    { id: 'mektup', ad: 'Gitmeyen mektup', grup: 'Sözlerin', ipucu: 'Söyleyemediğini yaz. Kimseye gitmez, kaydedilmez. Sonra yak, uçur ya da toz et.', yap: oz2('mektup'), secenek: [{ id: 'yazi', ad: 'Yaz', tip: 'yazi', yer: 'İçinden geleni olduğu gibi yaz', dug: 'Mektuba geçir', en: 600, uzun: true }, { id: 'son', ad: 'Nasıl gitsin', tip: 'sec', liste: [['yak', 'Yak'], ['ucur', 'Uçur'], ['toz', 'Toz et']], ilk: 'yak' }, { id: 'git', ad: 'Hepsi gitsin', tip: 'dugme' }] },
    { id: 'cizkir', ad: 'Çiz ve kır', grup: 'Sözlerin', ipucu: 'Canını sıkan şeyi çiz, sonra Kır\'a geçip çekiçle.', yap: oz2('cizkir'), secenek: [{ id: 'mod', ad: 'Ne yapıyorsun', tip: 'sec', liste: [['ciz', 'Çiz'], ['kir', 'Kır']], ilk: 'ciz' }, R('#e8242f', '#e8242f', '#1d1b26', '#2f62d8', '#1fa35a', '#ffb02e', '#ffffff'), { id: 'kal', ad: 'Kalem', tip: 'sec', liste: [['0', 'İnce'], ['1', 'Orta'], ['2', 'Kalın']], ilk: '1' }, { id: 'geri', ad: 'Geri al', tip: 'dugme' }, { id: 'tur', ad: 'Neye', tip: 'sec', liste: [['karo', 'Karo'], ['tabak', 'Tabak'], ['cam', 'Cam'], ['cikolata', 'Çikolata']], ilk: 'karo' }, { id: 'yeni', ad: 'Yenisi', tip: 'dugme' }] },
    { id: 'kumyazi', ad: 'Kuma yaz', grup: 'Sözlerin', ipucu: 'Parmağınla kuma yaz, dalga gelip silsin.', yap: oz5('kumyazi'), secenek: [{ id: 'yazi', ad: 'Yazdır', tip: 'yazi', yer: 'örn. Geçti', dug: 'Kuma yaz', en: 40 }, { id: 'dalga', ad: 'Dalga gelsin', tip: 'dugme' }, { id: 'oto', ad: 'Kendiliğinden gelsin', tip: 'ac', ilk: true }] },
    { id: 'carkifelek', ad: 'Karar çarkı', grup: 'Sözlerin', ipucu: 'Seçeneklerini yaz, çevir. Bugünlük çark karar versin.', yap: sz4('carkifelek'), secenek: [{ id: 'liste', ad: 'Seçeneklerini yaz', tip: 'yazi', yer: 'virgülle ayır: uyu, film izle, yürü', dug: 'Çarka koy', en: 260 }, { id: 'cevir', ad: 'Çevir', tip: 'dugme' }] },
  ] },
  { id: 'cark', ad: 'Çark', yol: 'cark', alt: 'Az bas yavaş, çok bas hızlı', renk: '#a06bff', koyu: '#2b1470', ilk: 'uckol', liste: [
    { id: 'uckol', ad: 'Stres çarkı', ipucu: 'Dokun: iki üç basışta ağır ağır döner, art arda basınca uçar. Üstünde tut, dursun.', yap: cark('uckol'), secenek: [...CK, R('#8b5cf6', '#8b5cf6', '#ff4f8a', '#1ec8c0', '#ffd12e')] },
    { id: 'cicek', ad: 'Çiçek çark', ipucu: 'Altı kollu. Hızlandıkça renkleri birbirine karışır.', yap: cark('cicek'), secenek: [...CK, R('#1ec8c0', '#1ec8c0', '#8b5cf6', '#ff8a1f', '#35c8ff')] },
    { id: 'halka', ad: 'Halka küre', ipucu: 'İç içe üç halka, her biri ayrı yöne döner.', yap: cark('halka'), secenek: [...CK, R('#ff4f8a', '#ff4f8a', '#2fd07a', '#8b5cf6', '#ff8a1f')] },
    { id: 'disli', ad: 'Dişli', ipucu: 'Metal ve ağır. Her dişi ayrı tıkırdar.', yap: cark('disli'), secenek: [...CK, R('#ffb02e', '#ffb02e', '#c3cad8', '#e0745a', '#7fd6ff')] },
    { id: 'spiral', ad: 'Sonsuz spiral', ipucu: 'Yönünü ve hızını sen seç, ortasına bak.', yap: cark('spiral'), secenek: [CK[0], { id: 'hiz', ad: 'Sabit hız', tip: 'kaydir', min: 0, max: 14, adim: .5, ilk: 0 }, CK[1], CK[2], R('#6d2bd9', '#6d2bd9', '#ff4f1f', '#0b8f8a', '#1f55e0')] },
    { id: 'gokkusagi', ad: 'Renk diski', ipucu: 'Çok hızlanınca yedi renk tek renge döner.', yap: cark('gokkusagi'), secenek: CK },
    { id: 'gul', ad: 'Rüzgar gülü', ipucu: 'Üfler gibi dokun.', yap: cark('gul'), secenek: [...CK, R('#8b5cf6', '#8b5cf6', '#2fd07a', '#ff8a1f')] },
  ] },
  { id: 'patlat', ad: 'Patlatma', yol: 'patlat', alt: 'Her patlama bir nota', renk: '#2f7bff', koyu: '#1237a8', ilk: 'balon', liste: [
    { id: 'balon', ad: 'Balonlar', ipucu: 'Dokun, patlasın. Basılı tut, şişip kendisi patlasın. Benekliler yanındakileri de patlatır.', yap: async () => (await import('./patlat')).balon('serbest'), secenek: [{ id: 'ic', ad: 'İçi', tip: 'sec', liste: [['karisik', 'Karışık'], ['konfeti', 'Konfeti'], ['sim', 'Sim'], ['tuy', 'Tüy'], ['seker', 'Şeker'], ['yildiz', 'Yıldız']], ilk: 'karisik' }, { id: 'yog', ad: 'Kalabalık', tip: 'kaydir', min: 5, max: 26, adim: 1, ilk: 12 }, { id: 'hepsi', ad: 'Hepsini patlat', tip: 'dugme' }, SUPUR] },
    { id: 'dev', ad: 'Dev balon', ipucu: 'Basılı tut, şişsin. Ne zaman patlayacağı belli olmaz.', yap: async () => (await import('./patlat')).dev, secenek: [{ id: 'igne', ad: 'İğneyi batır', tip: 'dugme' }, { id: 'kacir', ad: 'Havasını kaçır', tip: 'dugme' }, SUPUR] },
    { id: 'subalon', ad: 'Su balonu', ipucu: 'Patlayınca su bir an balon biçiminde kalır, sonra düşer.', yap: async () => (await import('./patlat')).subalon, secenek: [{ id: 'salla', ad: 'Salla', tip: 'dugme' }, SUPUR] },
    { id: 'patpat', ad: 'Patpat naylon', ipucu: 'Parmağını gezdir, sırayla patlasın.', yap: iki('patpat'), secenek: [{ id: 'bur', ad: 'Hepsini bur', tip: 'dugme' }, { id: 'yeni', ad: 'Yeni naylon', tip: 'dugme' }] },
    { id: 'havai', ad: 'Havai fişek', ipucu: 'Dokunduğun yerde patlar. Uzun basarsan daha büyük olur.', yap: async () => (await import('./patlat')).havai, secenek: [{ id: 'tur', ad: 'Tür', tip: 'sec', liste: [['karisik', 'Karışık'], ['kure', 'Küre'], ['halka', 'Halka'], ['kalp', 'Kalp'], ['sogut', 'Söğüt'], ['pirilti', 'Pırıltı']], ilk: 'karisik' }, { id: 'oto', ad: 'Kendiliğinden', tip: 'ac', ilk: false }, { id: 'final', ad: 'Büyük final', tip: 'dugme' }] },
    { id: 'demet', ad: 'Uçan demet', ipucu: 'Balonları patlat, sandık düşüp açılsın.', yap: async () => (await import('./patlat')).balon('demet'), secenek: [SUPUR] },
    { id: 'sabun', ad: 'Renkli baloncuklar', ipucu: 'Dokun, sönsün. Boş yere basılı tut, yenisini şişir.', yap: async () => (await import('./patlat')).sabun, secenek: [{ id: 'ufle', ad: 'Üfle', tip: 'dugme' }] },
    { id: 'joletop', ad: 'Jöle topları', ipucu: 'Her dokunuşta ikiye bölünür.', yap: async () => (await import('./patlat')).joletop, secenek: [{ id: 'yeni', ad: 'Top ekle', tip: 'dugme' }] },
    { id: 'hedef', ad: 'Hedef', ipucu: 'Balona dokun, dart oraya uçsun.', yap: async () => (await import('./patlat')).hedef, secenek: [SUPUR] },
    { id: 'kopuk', ad: 'Köpük', ipucu: 'Parmağınla sil, sessizce dağılsın.', yap: async () => (await import('./patlat')).kopuk, secenek: [{ id: 'doldur', ad: 'Köpürt', tip: 'dugme' }] },
    { id: 'misir', ad: 'Patlamış mısır', ipucu: 'Ocağı yak, mısırlar sıklaşarak patlasın. Tek tek dokunarak da patlatabilirsin.', birim: 'patladı', yap: async () => (await import('./yeni')).misir, secenek: [{ id: 'ates', ad: 'Ocağı yak', tip: 'ac', ilk: false }, { id: 'salla', ad: 'Salla', tip: 'dugme' }, { id: 'yeni', ad: 'Yeni mısır', tip: 'dugme' }] },
  ] },
  { id: 'kagit', ad: 'Kağıt Odası', yol: 'kagit', alt: 'Buruştur, yırt, basket at', renk: '#f1dfbf', koyu: '#a87f45', ilk: 'atis', liste: [
    { id: 'atis', ad: 'Buruştur ve at', ipucu: 'Kağıda bas, top olsun. Savur ya da hedefe dokun; kağıtların sayılı.', oyun: true, hakAd: 'kağıt kaldı', birim: 'isabet', yap: async () => (await import('./kagit')).atis, secenek: [{ id: 'hedef', ad: 'Hedef', tip: 'sec', liste: [['kova', 'Çöp kovası'], ['pota', 'Basket potası'], ['kule', 'Kutu kulesi']], ilk: 'kova' }, { id: 'top', ad: 'Kağıt', tip: 'sec', liste: [['burus', 'Ben buruşturayım'], ['hazir', 'Hazır top']], ilk: 'burus' }, DERT, KAG] },
    { id: 'yirt', ad: 'Yırt', ipucu: 'Bas ve sürükle. Yırtık parmağının yolunu izler, parçaları da yırtabilirsin.', yap: async () => (await import('./kagit')).yirt(), secenek: [DERT, KAG, { id: 'yeni', ad: 'Yeni kağıt', tip: 'dugme' }, SUPUR] },
    { id: 'ogut', ad: 'Öğütücü', ipucu: 'Kağıdı aşağı it, şerit şerit çıksın.', yap: async () => (await import('./kagit')).ogut, secenek: [DERT, KAG, SUPUR] },
    { id: 'damga', ad: 'Damgala', ipucu: 'Kağıda dokun, damga insin. Üç damgadan sonra kağıt gider, istersen sen savur.', birim: 'damga', yap: async () => (await import('./yeni')).damga, secenek: [{ id: 'yazi', ad: 'Damgayı sen yaz', tip: 'yazi', yer: 'örn. BENDEN BU KADAR', dug: 'Damga yap', en: 28 }, { id: 'soz', ad: 'Damga', tip: 'sec', liste: [['OLDU BİTTİ', 'Oldu bitti'], ['REDDEDİLDİ', 'Reddedildi'], ['SONRA BAKARIZ', 'Sonra bakarız'], ['HAYIR', 'Hayır']], ilk: 'OLDU BİTTİ' }, R('#d7263d', '#d7263d', '#2450c8', '#1b8a50')] },
    { id: 'karton', ad: 'Karton kutu', ipucu: 'Kapaklarını kat yerinden katla, bantlansın, sonra ez.', yap: async () => (await import('./kagit')).karton, secenek: [{ id: 'kapat', ad: 'Kapakları kapat', tip: 'dugme' }, { id: 'ez', ad: 'Ez', tip: 'dugme' }, { id: 'yeni', ad: 'Yeni kutu', tip: 'dugme' }] },
    { id: 'yapis', ad: 'Yapışkanlı not', ipucu: 'Köşesinden tut, kaldır. Kıvrılır, sonra bırakır.', yap: async () => (await import('./kagit')).yapis, secenek: [{ id: 'hepsi', ad: 'Hepsini sök', tip: 'dugme' }, { id: 'yeni', ad: 'Yeniden diz', tip: 'dugme' }] },
    { id: 'savur', ad: 'Parça savur', ipucu: 'Basılı tut, avucun dolsun. Savur, süzülerek insin.', yap: async () => (await import('./kagit')).savur, secenek: [{ id: 'tur', ad: 'Renk', tip: 'sec', liste: [['renkli', 'Renkli'], ['beyaz', 'Beyaz'], ['kraft', 'Kraft']], ilk: 'renkli' }, { id: 'yagdir', ad: 'Yağdır', tip: 'dugme' }, SUPUR] },
    { id: 'ucak', ad: 'Kağıt uçak', ipucu: 'Yukarı savur. Havadayken sürükleyerek yön ver.', yap: async () => (await import('./kagit')).ucak, secenek: [R('#fffdf6', '#fffdf6', '#ffe27a', '#8fe3ff', '#ff9bb8')] },
  ] },
  { id: 'sakin', ad: 'Sakinleşme', yol: 'sakin', alt: 'Yavaşla, dinle, nefes al', renk: '#1ec8c0', koyu: '#06363b', ilk: 'nefes', liste: [
    { id: 'nefes', ad: 'Nefes', ipucu: 'Daire büyürken al, küçülürken ver.', yap: async () => (await import('./sakin')).nefes, secenek: [{ id: 'basla', ad: 'Başlat', tip: 'dugme' }, { id: 'sure', ad: 'Süre', tip: 'sec', liste: [['1', '1 dk'], ['3', '3 dk'], ['5', '5 dk']], ilk: '1' }, { id: 'ritim', ad: 'Ritim', tip: 'sec', liste: [['sakin', '4 · 2 · 6'], ['kutu', '4 · 4 · 4 · 4'], ['uyku', '4 · 7 · 8'], ['esit', '5 · 5']], ilk: 'sakin' }] },
    { id: 'deniz', ad: 'Deniz', ipucu: 'Suya dokun, halkalar yayılsın.', yap: async () => (await import('./sakin')).golge('deniz') },
    { id: 'cam', ad: 'Camdaki yağmur', ipucu: 'Buğuyu parmağınla sil, damlaları kaydır.', yap: async () => (await import('./sakin')).cam },
    { id: 'somine', ad: 'Şömine', ipucu: 'Ateşi izle. Alev parmağına doğru eğilir.', yap: async () => (await import('./sakin')).golge('somine') },
    { id: 'yildiz', ad: 'Yıldızlı gökyüzü', ipucu: 'Yıldızdan yıldıza sürükle, kendi takımyıldızını çiz.', yap: async () => (await import('./sakin')).yildiz, secenek: [{ id: 'dilek', ad: 'Yıldız kaysın', tip: 'dugme' }, { id: 'sil', ad: 'Çizgileri sil', tip: 'dugme' }] },
    { id: 'yagmur', ad: 'Gölde yağmur', ipucu: 'Göle dokun, halka bıraksın.', yap: async () => (await import('./sakin')).yagmur },
    { id: 'ruzgar', ad: 'Rüzgarlı çayır', ipucu: 'Otların arasında elini gezdir.', yap: async () => (await import('./sakin')).ruzgar },
    { id: 'lav', ad: 'Lav lambası', ipucu: 'Basılı tut, balmumu parmağına gelsin.', yap: async () => (await import('./sakin')).lav, secenek: [{ id: 'pal', ad: 'Renk', tip: 'sec', liste: [['gun', 'Gün batımı'], ['deniz', 'Deniz'], ['mor', 'Mor'], ['orman', 'Orman']], ilk: 'gun' }] },
    { id: 'saat', ad: 'Kum saati', ipucu: 'Dokun, ters dönsün. Yarım dakikadan biraz uzun sürer.', yap: async () => (await import('./kum')).tane('saat'), secenek: [{ id: 'cevir', ad: 'Ters çevir', tip: 'dugme' }] },
    { id: 'dalga', ad: 'Su dalgaları', ipucu: 'Berrak suya dokun.', yap: su('dalga') },
    { id: 'zerre', ad: 'Ateş böcekleri', ipucu: 'Parmağını tut, etrafında dönsünler.', yap: async () => (await import('./sakin')).zerre },
    { id: 'renk', ad: 'Renk geçişleri', ipucu: 'Renkler elini yavaşça izler.', yap: async () => (await import('./sakin')).golge('renk') },
    { id: 'geo', ad: 'Dönen şekiller', ipucu: 'Sürükle, yönünü değiştir.', yap: async () => (await import('./sakin')).geo, secenek: [{ id: 'sekil', ad: 'Şekil', tip: 'sec', liste: [['cicek', 'Çiçek'], ['yirmi', 'Yirmi yüzlü'], ['kup', 'Küp'], ['sekiz', 'Sekiz yüzlü']], ilk: 'cicek' }] },
  ] },
]
export const ODA = new Map(ODALAR.map(o => [o.id, o]))
export interface OyunT { id: string; ad: string; ipucu: string; birim: string; yap: () => Promise<Yap>; /** sayılı hakkın adı */ hakAd?: string; /** rekorda sayılan şey, farklıysa */ rekorBirim?: string; secenek?: Secenek[] }
const oy = (a: 'balonlar' | 'seri' | 'meyve' | 'hafiza' | 'diz' | 'tuglalar' | 'birles' | 'sirala' | 'esle') => async () => (await import('./oyun'))[a], dn = (a: string) => async () => (await import('./oyun')).dunya(a)
const ye = (a: 'golf' | 'boru') => async () => (await import('./yeni'))[a]
export const OYUNLAR: OyunT[] = [
  { id: 'balonlar', ad: 'Sırayla patlat', ipucu: 'Balonları sayı sırasıyla patlat. Yanlış balon can götürür.', birim: 'balon', yap: oy('balonlar') },
  { id: 'birles', ad: 'Birleştir', ipucu: 'Aynı iki top değince büyür. Top beklemez, kendi düşer. Kap taşarsa yanarsın.', birim: 'top boyu', rekorBirim: 'puan', yap: oy('birles') },
  { id: 'sirala', ad: 'Renk sırala', ipucu: 'Her tüpte tek renk kalsın. Hamlen sayılı.', birim: 'dolu tüp', yap: oy('sirala'), secenek: [{ id: 'geri', ad: 'Geri al', tip: 'dugme' }, { id: 'tup', ad: 'Bir kez tüp ekle', tip: 'dugme' }] },
  { id: 'kutu', ad: 'Kutuları ez', ipucu: 'Presi kutunun üstünde basılı tut. Süre bitmeden hepsini ez.', birim: 'kutu', yap: dn('kutu') },
  { id: 'esle', ad: 'Eşle ve patlat', ipucu: 'Yan yana duran aynı renklere dokun. Büyük küme çok puan, hamlen sayılı.', birim: 'puan', yap: oy('esle') },
  { id: 'kir', ad: 'Ne gelirse kır', ipucu: 'Düşen eşyaları çekiçle. Yığılırsa yanarsın.', birim: 'eşya', yap: dn('kir') },
  { id: 'golf', ad: 'Mini golf', ipucu: 'Topu geriye çek, bırak. Vuruşların bitmeden deliğe sok.', birim: 'delik', hakAd: 'vuruş kaldı', yap: ye('golf') },
  { id: 'meyve', ad: 'Dilimle', ipucu: 'Havadaki yiyecekleri kes. Kaçırmak da tuğlaya çarpmak da can götürür.', birim: 'dilim', yap: oy('meyve') },
  { id: 'kule', ad: 'Kuleyi yık', ipucu: 'Basılı tut, top yağdır. Süre bitmeden her parça yere insin.', birim: 'parça', yap: dn('kule') },
  { id: 'diz', ad: 'Üst üste diz', ipucu: 'Tam üstüne gelince dokun. Taşan yer kesilir, boşa düşerse yanarsın.', birim: 'kat', yap: oy('diz') },
  { id: 'boru', ad: 'Boruları bağla', ipucu: 'Karolara dokun, dönsünler. Süre bitmeden su her uca ulaşsın.', birim: 'ıslak karo', rekorBirim: 'tablo', yap: ye('boru') },
  { id: 'tugla', ad: 'Tuğla kır', ipucu: 'Turuncu topu tahtayla karşıla. Her kaçırış can götürür.', birim: 'tuğla', yap: oy('tuglalar') },
  { id: 'seri', ad: 'Seri bas', ipucu: 'Yanan turuncu düğmeye bas, kırmızı tuzağa basma.', birim: 'basış', yap: oy('seri') },
  { id: 'hafiza', ad: 'Eşini bul', ipucu: 'İki kart çevir, aynı eşyayı yakala. Yanlış deneme hakkın sayılı.', birim: 'eş', hakAd: 'yanlış hakkı', yap: oy('hafiza') },
]
/* Yarışma: tek başına oynanan dikkat, hafıza, refleks ve ölçü oyunları. tur: rakiplerin güçlü olduğu alan. par: kupada ortalama bir turun puanı */
export type Alan = 'goz' | 'hafiza' | 'refleks' | 'olcu'
export interface YarisT extends OyunT { tur: Alan; par: number }
export const ALANLAR: Record<Alan, string> = { goz: 'Göz', hafiza: 'Hafıza', refleks: 'Refleks', olcu: 'Ölçü' }
const y3 = (a: 'bardak' | 'takip') => async () => (await import('./yaris3'))[a], y2 = (a: 'farkli' | 'kactane' | 'saniye' | 'refleks' | 'sira' | 'renk' | 'sayilar' | 'olcu' | 'ip' | 'golge' | 'kasa') => async () => (await import('./yaris'))[a]
export const YARISLAR: YarisT[] = [
  { id: 'bardak', ad: 'Top hangisinde?', ipucu: 'Topun girdiği bardağı gözünle takip et. Bardaklar durunca ona dokun.', birim: 'doğru', yap: y3('bardak'), tur: 'goz', par: 4 },
  { id: 'takip', ad: 'Gözünü ayırma', ipucu: 'Parlayan bilyeleri ezberle, karışırken izle, durunca hepsini bul.', birim: 'doğru', yap: y3('takip'), tur: 'goz', par: 4 },
  { id: 'refleks', ad: 'Işıklar sönünce', ipucu: 'Beş ışık yanar. Hepsi söndüğü an dokun. Erken basan yanar.', birim: 'çıkış', yap: y2('refleks'), tur: 'refleks', par: 6 },
  { id: 'renk', ad: 'Renk tuzağı', ipucu: 'Yazan sözcüğe aldanma. Üstteki kural ne diyorsa o renge bas.', birim: 'doğru', yap: y2('renk'), tur: 'refleks', par: 14 },
  { id: 'kasa', ad: 'Kasayı aç', ipucu: 'İbre turuncu yerin üstündeyken dokun. Her seferinde yönü döner, hızı artar.', birim: 'tık', yap: y2('kasa'), tur: 'refleks', par: 16 },
  { id: 'saniye', ad: 'Tam saniyesinde', ipucu: 'Kronometreyi başlat, hedefte durdur. Sayılar kaybolunca içinden say.', birim: 'doğru', yap: y2('saniye'), tur: 'olcu', par: 3 },
  { id: 'olcu', ad: 'Tam ölçü kes', ipucu: 'Parmağını çizgi gibi çek, parçayı istenen ölçüde ikiye böl.', birim: 'kesim', yap: y2('olcu'), tur: 'olcu', par: 4 },
  { id: 'sira', ad: 'Sırayı tekrarla', ipucu: 'Yanan sırayı izle, aynısını bas. Bazen tersten istenir.', birim: 'doğru', yap: y2('sira'), tur: 'hafiza', par: 4 },
  { id: 'sayilar', ad: 'Kayıp sayılar', ipucu: 'Sayıların yerini ezberle. Kartlar kapanınca küçükten büyüğe dokun.', birim: 'doğru', yap: y2('sayilar'), tur: 'hafiza', par: 5 },
  { id: 'kactane', ad: 'Kaç tane?', ipucu: 'Bilyeler kısacık görünür, kapak kapanır. Kaç tane olduğunu bul.', birim: 'doğru', yap: y2('kactane'), tur: 'hafiza', par: 5 },
  { id: 'farkli', ad: 'Farklı olanı bul', ipucu: 'Biri diğerlerinden azıcık farklı. Süre bitmeden ona dokun.', birim: 'doğru', yap: y2('farkli'), tur: 'goz', par: 9 },
  { id: 'ip', ad: 'Hangi ip?', ipucu: 'Parlayan ucu gözünle yukarı kadar izle, bağlı olduğu numaraya dokun.', birim: 'doğru', yap: y2('ip'), tur: 'goz', par: 6 },
  { id: 'golge', ad: 'Bu ne?', ipucu: 'Gölgeye bak, hangi eşya olduğunu bul.', birim: 'doğru', yap: y2('golge'), tur: 'goz', par: 9 },
]
/** Seviye ve Rekor düzeniyle açılan iki sayfa */
export type Sayfa = 'mini' | 'yaris'
export const SAYFALAR: Record<Sayfa, { ad: string; liste: OyunT[] }> = { mini: { ad: 'Mini Oyunlar', liste: OYUNLAR }, yaris: { ad: 'Yarışma', liste: YARISLAR } }
export const oyunBul = (a: string, b: string): { ad: string } | undefined => a in SAYFALAR ? SAYFALAR[a as Sayfa].liste.find(q => q.id === b) : ODA.get(a as OdaId)?.liste.find(q => q.id === b)
