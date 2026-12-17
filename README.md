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
