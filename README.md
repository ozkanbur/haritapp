https://ozkanbur.github.io/haritapp/

## Güvenli giriş (v8)

- Giriş Firebase Authentication (e-posta/şifre) ile yapılır. Kodda şifre yoktur.
- İlk açılışta "İlk Kurulum" ile yönetici hesabı oluşturulur; sonra bu düğme kaybolur.
- Yönetici, Ayarlar'dan kullanıcı ekler, şifre sıfırlar, kullanıcıyı pasif yapar,
  yedek indirir ve silinen istifleri geri alır. Herkes kendi şifresini Ayarlar'dan değiştirir.
- Veritabanı kuralları `database.rules.json` dosyasındadır; Firebase konsolunda
  Realtime Database > Kurallar bölümüne yapıştırılıp yayınlanmalıdır.
- Yönetici şifresi unutulursa: Firebase konsolunda `meta/adminUid` silinir,
  "İlk Kurulum" yeniden görünür.

## v9 (18 Aralık 2026)

- Açık tema, güneş altında okunur ve tek elle kullanılır arayüz.
- Depo artık harita.jpg yerine vektör planla, gerçek koordinatlarıyla çizilir
  (`depo-plani-veri.js`, `depo-plani-katman.js`). Plan yüklenemezse harita.jpg gösterilir.
- `depo-plani.html`: depo planını ayrıca incelemek için sayfa (arama, sektörler, gece/gündüz).
- Son yedek tarihi `meta/sonYedek` alanına yazılır. Bunun için `database.rules.json`
  güncellendi; Firebase konsolunda kurallar yeniden yayınlanmalıdır. Yayınlanmazsa tarih
  yalnızca telefonda tutulur, uygulama yine çalışır.
