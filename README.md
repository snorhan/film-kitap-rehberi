# Perde & Sayfa: Film, Kitap, Dizi, Belgesel ve Dergi Rehberi

- **Canlı site:** https://snorhan.github.io/film-kitap-rehberi/
- **GitHub deposu:** https://github.com/snorhan/film-kitap-rehberi
- **Hazırlayan:** Sudenaz Orhan (CEN303 Web ve Mobil Programlama, Final Projesi)

## Sitenin amacı
Film, kitap, dizi, belgesel ve dergileri tek bir listede toplayan, aranabilir ve filtrelenebilir bir rehber. Kullanıcı bir kaydın bilgi kartını açabilir, beğendiklerini favorilerine ekler. Yalnızca HTML, CSS ve JavaScript kullanıldı; çerçeve veya kütüphane yok.

## Sayfalar
| Sayfa | İçerik |
|---|---|
| `index.html` | Rastgele üç kapak ve "Bana bir öneri ver" düğmesi, en yüksek puanlı 10 kayıt, 5 kategorinin tanıtımı |
| `katalog.html` | 140 kayıt, tür bölümlerine ayrılmış (28 dizi, 28 film, 24 belgesel, 36 kitap, 24 dergi); Perde/Sayfa kategorisi, yaş grubu (çocuk, genç, yetişkin) ve arama (başlık, yapımcı, tür); her tür kendi içinde puana göre yüksekten düşüğe sıralı |
| `favoriler.html` | `localStorage`'daki favoriler |
| `iletisim.html` | Doğrulamalı öneri formu (bir sunucuya veri göndermez, ekranda geri bildirim verir) |

Ana sayfa, katalog ve favorilerdeki kartlara tıklanınca özet ve künyenin yer aldığı bilgi kartı açılır.

## Veri kaynağı ve kullanılan API
Projedeki `data.json` dosyası (140 kayıt) `fetch` ile okunur. Dış API kullanılmadı, dolayısıyla API anahtarı da yok. Puanlar bu projeye özgü yaklaşık değerlerdir.

Kapak görselleri projede dosya olarak durmaz; adresleri `data.json` içindeki `gorsel` alanındadır ve Wikipedia, TVmaze, Open Library, Kitapyurdu ve Cricket Media sitelerinden yüklenir. Hakları sahiplerine aittir. Görsel açılmazsa yerinde başlığın yazdığı renkli bir kapak görünür. Yazı tipleri Google Fonts'tan gelir.

Yerelde açmak için VS Code Live Server kullanın (`file://` ile `fetch` çalışmaz).

## Gereksinimlerin karşılandığı yerler
| Gereksinim | Dosya ve satır |
|---|---|
| 4 sayfa, ortak menü | `*.html`, `<nav id="site-nav">`, satır 21 (her sayfada) |
| Anlamsal etiketler | `index.html`: header 17, nav 21, main 30, section 31, article 52, footer 60 |
| meta viewport | Her sayfada satır 5 |
| Doğrulama nitelikli form | `iletisim.html`, satır 34; `required` ve `minlength` satır 37, `type="email"` satır 42 |
| Anlamlı alt metni | `index.html`, satır 41 (görsel); kapaklar için `js/app.js`, `kapakOlustur`, satır 95 |
| Tek harici CSS | `css/style.css` |
| CSS değişkenleri | `css/style.css`, satır 2 (karanlık mod: satır 27) |
| Flexbox | `css/style.css`, satır 67 |
| CSS Grid | `css/style.css`, satır 105 |
| Medya sorguları (900px ve 640px) | `css/style.css`, satır 193 ve 199 |
| Mobil menü | CSS satır 202-203, JS `setupMenu` satır 38 |
| transition | `css/style.css`, satır 70 |
| :hover ve :focus | `css/style.css`, satır 71 ve 156 |
| Harici JS, satır içi olay yok | `js/app.js`, HTML'de `onclick` yok |
| addEventListener (click, keydown, input, submit) | `js/app.js`: click satır 31, keydown satır 46, input satır 318, submit satır 423 |
| createElement ile dinamik kart | `js/app.js`, `createCard`, satır 128 |
| Arama ve filtreleme | `js/app.js`, `setupCatalog`, satır 274 |
| classList | `js/app.js`, tema satır 32, menü satır 43 |
| fetch + async/await | `js/app.js`, `loadItems`, satır 55 |
| Yükleniyor ve hata durumu | `js/app.js`, `initDataPage`, satır 364 ("Tekrar dene" düğmesi dahil) |
| localStorage (favoriler, tema, form taslağı) | `js/app.js`, satır 8 ve 17 |
| Form doğrulama, preventDefault, alan yanında hata | `js/app.js`, `setupContactForm`, satır 393; `preventDefault` satır 424 |
| Başarılı gönderim geri bildirimi | `js/app.js`, satır 431 |
| Güvenli kodlama | Kullanıcı girdisi ve veri yalnızca `textContent` ile yazılır, `innerHTML` kullanılmaz |
| Klasör yapısı | `css/`, `js/`, `img/`, `screenshots/`, `data.json` |

## Ekran görüntüleri

**Ana sayfa**

![Ana sayfa, masaüstü](screenshots/ana-masaustu.png)
![Ana sayfa, telefon](screenshots/ana-telefon.png)

**Katalog**

![Katalog, masaüstü](screenshots/katalog-masaustu.png)
![Katalog, telefon](screenshots/katalog-telefon.png)

**Favoriler**

![Favoriler, masaüstü](screenshots/favori-masaustu.png)
![Favoriler, telefon](screenshots/favori-telefon.png)

**İletişim**

![İletişim, masaüstü](screenshots/iletisim-masaustu.png)
![İletişim, telefon](screenshots/iletisim-telefon.png)

## Yapay zekâ kullanımı beyanı

Bu projede **Claude (Anthropic) yapay zekâ asistanından** yararlanılmıştır. Nerede ve nasıl kullanıldığı:

- **Planlama:** Ödev yönergesi ve ders notları asistana verildi; asistan gereksinimleri bir kontrol listesine dönüştürdü, projenin kapsamını ders notlarıyla karşılaştırdı ve README'deki gereksinim tablosunu hazırladı.
- **Kod:** HTML, CSS ve JavaScript kodu asistan tarafından yazıldı. Konuyu, kapsamı ve tasarım isteklerini ben belirledim: dizi, belgesel ve dergi kategorilerinin eklenmesi, Perde/Sayfa ana kategorileri, türlerin sıralı bölümler halinde gösterilmesi, puana göre sıralama, yaş grubu filtresi, ana sayfa giriş bölümünün yenilenmesi, kapak görsellerinin düzeltilmesi, kayıt sayısının artırılması ve kodun sadeleştirilmesi. Eksikleri ben fark ettim, hataların düzeltilmesini ve PDF kısıtlarına uygunluğun kontrol edilmesini ben istedim.
- **İçerik:** `data.json` içindeki 140 kaydın metinleri ve yaklaşık puanları asistan tarafından hazırlandı. Mert Arık kitapları, "Zerdali: Dedemle Bir Yıl", Şeker Portakalı serisi ve Bilim Çocuk bilgileri asistanın web araştırmasıyla doğrulandı. İlk sürümdeki 68 kaydın diğer yıl ve yazar bilgilerini ben kontrol ettim.
- **Görseller:** Logo ve ana sayfadaki çizim asistan tarafından SVG olarak hazırlandı. Kapak görsellerinin internet adreslerini asistan buldu; görseller yapay zekâ ile üretilmedi.
- **Test:** Asistan, sayfaları telefon, tablet ve masaüstü boyutlarında otomatik testlerle ve PDF gereksinim kontrolüyle denedi. Siteyi ben de Live Server'da masaüstü ve telefon görünümünde denedim.

GitHub deposunu, commit'leri ve GitHub Pages yayınını kendim hazırladım. Hazır şablon kullanılmamış, başka bir öğrencinin ya da internetteki bir projenin kodu kopyalanmamıştır.
