# Perde & Sayfa: Film, Kitap, Dizi, Belgesel ve Dergi Rehberi

- **Canlı site:** [https://snorhan.github.io/film-kitap-rehberi/]
- **GitHub deposu:** [https://github.com/snorhan/film-kitap-rehberi]
- **Hazırlayan:** [Sudenaz Orhan, 231401061] (CEN303 Web ve Mobil Programlama, Final Projesi)

## Sitenin amacı
Film, kitap, dizi, belgesel ve dergileri tek bir listede toplayan, aranabilir ve filtrelenebilir bir rehber. Kullanıcı beğendiklerini favorilerine ekler. Yalnızca HTML, CSS ve JavaScript kullanıldı; çerçeve veya kütüphane yok.

## Sayfalar
| Sayfa | İçerik |
|---|---|
| `index.html` | Karşılama, en yüksek puanlı 8 kayıt (her türün birincisi dahil), 5 kategorinin tanıtımı |
| `katalog.html` | 68 öğe, tür bölümlerine ayrılmış (12 dizi, 12 film, 12 belgesel, 20 kitap, 12 dergi); Perde/Sayfa kategorisi, yaş grubu (çocuk, genç, yetişkin), alt tür, tür ve arama; her tür kendi içinde puana göre yüksekten düşüğe sıralı, favoriye ekleme |
| `favoriler.html` | `localStorage`'daki favoriler |
| `iletisim.html` | Doğrulamalı öneri formu |

## Veri kaynağı ve kullanılan API
Projedeki `data.json` dosyası (68 kayıt, her kayıtta `yasGrubu` alanı var, `fetch` ile okunur). Dış API kullanılmadı, dolayısıyla API anahtarı da yok; tüm veri projedeki `data.json` dosyasından gelir. Puanlar bu projeye özgü yaklaşık değerlerdir. Yerelde açmak için VS Code Live Server kullanın (`file://` ile `fetch` çalışmaz).

## Gereksinimlerin karşılandığı yerler
| Gereksinim | Dosya ve satır |
|---|---|
| 4 sayfa, ortak menü | `*.html`, `<nav id="site-nav">` (her sayfada) |
| Anlamsal etiketler | `index.html`: header 17, nav 22, main 31, section 32, article 48, footer 56 |
| meta viewport | `index.html`, satır 5 |
| Doğrulama nitelikli form | `iletisim.html`, satır 38 (required, type=email, minlength) |
| Anlamlı alt metni | `index.html`, satır 38 (görsel) ve satır 19 (logo) |
| Tek harici CSS | `css/style.css` |
| CSS değişkenleri | `css/style.css`, satır 2 |
| Flexbox | `css/style.css`, satır 43 |
| CSS Grid | `css/style.css`, satır 66 |
| Medya sorguları (900px ve 640px) | `css/style.css`, satır 118 ve 124 |
| Mobil menü | CSS satır 128, JS `setupMenu` satır 38 |
| transition | `css/style.css`, satır 67 |
| :hover ve :focus | `css/style.css`, satır 68 ve 105 |
| Harici JS, satır içi olay yok | `js/app.js`, HTML'de `onclick` yok |
| addEventListener (click, input, change, submit, keydown) | `js/app.js`: click satır 31, input satır 307, submit satır 419 |
| createElement ile dinamik kart | `js/app.js`, `createCard`, satır 100 |
| Arama ve filtreleme | `js/app.js`, `setupCatalog`, satır 174 |
| classList | `js/app.js`, tema satır 29, menü satır 43 |
| fetch + async/await | `js/app.js`, `loadItems`, satır 55 |
| Yükleniyor ve hata durumu | `js/app.js`, `initDataPage`, satır 365 ("Tekrar dene" düğmesi dahil) |
| localStorage (favoriler, tema, form taslağı) | `js/app.js`, satır 8 ve 17 |
| Form doğrulama, preventDefault, alan yanında hata | `js/app.js`, `setupContactForm`, satır 389 |
| Başarılı gönderim geri bildirimi | `js/app.js`, satır 427 |
| Güvenli kodlama | Kullanıcı girdisi ve veri yalnızca `textContent` ile yazılır, `innerHTML` kullanılmaz |
| Klasör yapısı | `css/`, `js/`, `img/`, `data.json` |

## Ekran görüntüleri
[**Ana sayfa**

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
![İletişim, telefon](screenshots/iletisim-telefon.png)]

## Yapay zekâ kullanımı beyanı

Bu projede **Claude (Anthropic) yapay zekâ asistanından** yararlanılmıştır. Nerede ve nasıl kullanıldığı:

- **Planlama:** Ödev yönergesi asistana verildi; asistan gereksinimleri bir kontrol listesine dönüştürdü ve README'deki gereksinim tablosu bu listeye göre hazırlandı.
- **Kod:** HTML, CSS ve JavaScript kodu asistan tarafından yazıldı. Konuyu, kapsamı ve tasarım isteklerini ben belirledim: dizi, belgesel ve dergi kategorilerinin eklenmesi, Perde/Sayfa ana kategorileri, türlerin sıralı bölümler halinde gösterilmesi, puana göre sıralama, yaş grubu filtresi ve çocuk/genç içeriklerinin artırılması. Eksikleri ben fark ettim, hataların düzeltilmesini ve PDF kısıtlarına uygunluğun kontrol edilmesini ben istedim.
- **İçerik:** `data.json` içindeki 68 kaydın metinleri asistan tarafından taslak olarak hazırlandı. Mert Arık kitapları, "Zerdali: Dedemle Bir Yıl", Şeker Portakalı serisi ve Bilim Çocuk bilgileri asistanın web araştırmasıyla doğrulandı. [Diğer kayıtların yıl ve yazar bilgilerini ben kontrol ettim.]
- **Görseller:** Logo ve ana sayfa görseli asistan tarafından SVG olarak hazırlandı. Kartlarda fotoğraf kullanılmadı.
- **Test:** Asistan, kodu otomatik testlerle (tarayıcı simülasyonu) ve PDF gereksinim kontrolüyle denedi. [Siteyi ben de Live Server'da masaüstü ve telefon görünümünde denedim.]

[GitHub deposunu, commit'leri ve GitHub Pages yayınını kendim hazırladım.] Hazır şablon kullanılmamış, başka bir öğrencinin ya da internetteki bir projenin kodu kopyalanmamıştır.