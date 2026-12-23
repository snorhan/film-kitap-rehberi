'use strict';

/* ===== 1. Yardımcılar: localStorage ===== */
const TUR_ETIKET = { film: 'Film', kitap: 'Kitap', dizi: 'Dizi', belgesel: 'Belgesel', dergi: 'Dergi' };
const YAS_ETIKET = { cocuk: 'Çocuk', genc: 'Genç', yetiskin: 'Yetişkin' };
const STORAGE = { favoriler: 'favoriler', tema: 'tema', taslak: 'iletisimTaslagi' };

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (err) {
    return fallback; // localStorage kapalıysa site yine çalışır
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    /* kaydedilemezse sessizce devam et */
  }
}

/* ===== 2. Tema (karanlık mod) ===== */
function setupTheme() {
  const root = document.documentElement;
  const button = document.getElementById('theme-toggle');
  root.classList.toggle('dark', readStorage(STORAGE.tema, 'light') === 'dark');

  button.addEventListener('click', () => {
    const isDark = root.classList.toggle('dark');
    writeStorage(STORAGE.tema, isDark ? 'dark' : 'light');
  });
}

/* ===== 3. Mobil menü ===== */
function setupMenu() {
  const button = document.getElementById('menu-toggle');
  const nav = document.getElementById('site-nav');

  button.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    button.setAttribute('aria-expanded', String(isOpen));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      nav.classList.remove('open');
      button.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ===== 4. Veri çekme (fetch + async/await) ===== */
async function loadItems() {
  const response = await fetch('data.json');
  if (!response.ok) throw new Error('Sunucu yanıtı: ' + response.status + ' (' + (response.url || 'data.json') + ')');
  return response.json();
}

function showStatus(message, isError, retryFn) {
  const box = document.getElementById('status');
  box.replaceChildren();
  box.classList.toggle('error-box', isError);
  if (!message) return;
  box.textContent = message; // textContent: güvenli yazım
  if (isError && retryFn) {
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn';
    retry.textContent = 'Tekrar dene';
    retry.addEventListener('click', retryFn);
    box.append(retry);
  }
}

/* ===== 5. Favoriler ===== */
let favorites = new Set(readStorage(STORAGE.favoriler, []));
let yaratanlar = {}; // yazar, yönetmen ve kurucu bilgileri (data.json)

function toggleFavorite(id) {
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  writeStorage(STORAGE.favoriler, [...favorites]);
}

function updateFavButton(button, isFav) {
  button.textContent = isFav ? '♥ Favorilerde' : '♡ Favoriye ekle';
  button.setAttribute('aria-pressed', String(isFav));
  button.classList.toggle('active', isFav);
}

/* ===== 6. Kapak görseli ===== */
// Önce renkli zemin ve başlık görünür, resim yüklenince üstünü kaplar
function kapakOlustur(item, sinif) {
  const alan = document.createElement('div');
  alan.className = sinif;
  alan.style.setProperty('--h', item.renk); // zemin rengi (CSS değişkeni)

  const kapakBaslik = createElementWithText('p', 'kapak-baslik', item.baslik);
  kapakBaslik.setAttribute('aria-hidden', 'true');

  const resim = document.createElement('img');
  resim.className = 'kapak-resim';
  resim.alt = item.baslik + ' (' + TUR_ETIKET[item.tur] + ') kapak görseli';
  resim.loading = 'lazy'; // ekrana yaklaşınca yüklenir
  resim.referrerPolicy = 'no-referrer';
  resim.addEventListener('load', () => {
    alan.classList.add('resimli');
  });
  resim.addEventListener('error', () => {
    resim.remove(); // görsel açılmazsa renkli kapak kalır
  });
  resim.src = item.gorsel;

  alan.append(kapakBaslik, resim);
  return alan;
}

/* ===== 7. Kart oluşturma (createElement) ===== */
function createElementWithText(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.textContent = text;
  return el;
}

function createCard(item, onFavoriteChange) {
  const card = document.createElement('article');
  card.className = 'card card-' + item.tur;

  const cover = kapakOlustur(item, 'cover');

  // Tür ve yaş grubu etiketleri görselin altında, metin alanının en üstünde durur
  const etiketler = document.createElement('div');
  etiketler.className = 'kart-etiketler';
  etiketler.append(
    createElementWithText('span', 'kind', TUR_ETIKET[item.tur]),
    createElementWithText('span', 'rozet', YAS_ETIKET[item.yasGrubu])
  );

  const favButton = document.createElement('button');
  favButton.type = 'button';
  favButton.className = 'fav-btn';
  updateFavButton(favButton, favorites.has(item.id));
  favButton.addEventListener('click', () => {
    toggleFavorite(item.id);
    updateFavButton(favButton, favorites.has(item.id));
    if (onFavoriteChange) onFavoriteChange();
  });

  const bilgiButonu = createElementWithText('button', 'detay-btn', 'Bilgi kartı');
  bilgiButonu.type = 'button';

  const butonlar = document.createElement('div');
  butonlar.className = 'kart-butonlar';
  butonlar.append(bilgiButonu, favButton);

  const body = document.createElement('div');
  body.className = 'card-body';
  body.append(
    etiketler,
    createElementWithText('h3', '', item.baslik),
    createElementWithText('p', 'muted', item.yapimci),
    createElementWithText('p', 'muted', item.yil + ', ' + item.tur2),
    createElementWithText('p', 'rating', 'Puan: ' + item.puan.toFixed(1)),
    butonlar
  );
  card.append(cover, body);

  // Karta tıklayınca bilgi kartı açılır (favori düğmesi hariç)
  card.addEventListener('click', (event) => {
    if (event.target.closest('.fav-btn')) return;
    bilgiKartiAc(item);
  });
  return card;
}

/* ===== 8. Bilgi kartı (dialog) ===== */
const ROL_ETIKET = { dizi: 'Yaratıcı', film: 'Yönetmen', belgesel: 'Hazırlayan', kitap: 'Yazar', dergi: 'Kurucu' };
const KATEGORI_ETIKET = { perde: 'Perde', sayfa: 'Sayfa' };

function kunyeSatiriEkle(liste, etiket, deger) {
  liste.append(createElementWithText('dt', '', etiket), createElementWithText('dd', '', deger));
}

function bolumOlustur(baslik, metin) {
  const bolum = document.createElement('div');
  bolum.className = 'detay-bolum';
  bolum.append(createElementWithText('h3', '', baslik), createElementWithText('p', '', metin));
  return bolum;
}

function bilgiKartiAc(item) {
  const kutu = document.getElementById('detay-kutusu');
  const icerik = document.getElementById('detay-icerik');
  if (!kutu) return;
  icerik.replaceChildren();

  const bilgi = document.createElement('div');
  bilgi.className = 'detay-bilgi';

  const etiketler = document.createElement('div');
  etiketler.className = 'etiketler';
  etiketler.append(
    createElementWithText('span', 'etiket', KATEGORI_ETIKET[KATEGORI[item.tur]]),
    createElementWithText('span', 'etiket', TUR_ETIKET[item.tur]),
    createElementWithText('span', 'etiket', YAS_ETIKET[item.yasGrubu])
  );
  const baslik = createElementWithText('h2', '', item.baslik);
  baslik.id = 'detay-baslik';

  // Künye: yaratıcı, yıl, tür, puan
  const kunye = document.createElement('dl');
  kunyeSatiriEkle(kunye, ROL_ETIKET[item.tur], item.yapimci);
  kunyeSatiriEkle(kunye, 'Yıl', String(item.yil));
  kunyeSatiriEkle(kunye, 'Tür', item.tur2);
  kunyeSatiriEkle(kunye, 'Puan', item.puan.toFixed(1) + ' / 10');

  bilgi.append(etiketler, baslik, kunye, bolumOlustur('Özet', item.aciklama));
  if (item.detay) {
    bilgi.append(bolumOlustur('Biliyor muydunuz?', item.detay));
  }
  if (yaratanlar[item.yaratici]) {
    bilgi.append(bolumOlustur(item.yaratici + ' hakkında', yaratanlar[item.yaratici]));
  }
  if (item.wiki) {
    const baglanti = createElementWithText('a', 'wiki-link', "Wikipedia'da oku");
    baglanti.href = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(item.wiki.replace(/ /g, '_'));
    baglanti.target = '_blank';
    baglanti.rel = 'noopener';
    bilgi.append(baglanti);
  }

  icerik.append(kapakOlustur(item, 'detay-kapak'), bilgi);
  kutu.showModal();
}

function setupDetayKutusu() {
  const kutu = document.getElementById('detay-kutusu');
  if (!kutu) return; // bu sayfada bilgi kartı yok
  document.getElementById('detay-kapat').addEventListener('click', () => {
    kutu.close();
  });
  // Kutunun dışındaki koyu alana tıklayınca kapat
  kutu.addEventListener('click', (event) => {
    if (event.target === kutu) kutu.close();
  });
}

function renderCards(items, onFavoriteChange, grid) {
  if (!grid) grid = document.getElementById('card-grid'); // katalogda her türün kendi grid'i var
  grid.replaceChildren(...items.map((item) => createCard(item, onFavoriteChange)));
}

/* ===== 9. Sayfa başlatıcıları ===== */
function normalize(text) {
  return text.toLocaleLowerCase('tr');
}

// Her türün ana kategorisi (Perde veya Sayfa)
const KATEGORI = { dizi: 'perde', film: 'perde', belgesel: 'perde', kitap: 'sayfa', dergi: 'sayfa' };
// Katalogda türlerin gösterilme sırası
const TUR_SIRASI = ['dizi', 'film', 'belgesel', 'kitap', 'dergi'];

// Buton grubunda yalnızca tıklanan butonu seçili gösterir
function butonuSec(butonlar, secilen) {
  butonlar.forEach((buton) => {
    buton.classList.toggle('active', buton === secilen);
    buton.setAttribute('aria-pressed', String(buton === secilen));
  });
}

function setupCatalog(items) {
  const kategoriButonlari = document.querySelectorAll('.kategori-btn');
  const yasButonlari = document.querySelectorAll('.yas-btn');
  const searchInput = document.getElementById('search');
  let secilenKategori = 'tumu'; // tumu, perde veya sayfa
  let secilenYas = 'tumu'; // tumu, cocuk, genc veya yetiskin

  // Kategori, yaş grubu ve aramayı birlikte uygular
  function filtrele() {
    const aranan = normalize(searchInput.value.trim());
    const sonuclar = items.filter((item) => {
      const kategoriUygun = secilenKategori === 'tumu' || KATEGORI[item.tur] === secilenKategori;
      const yasUygun = secilenYas === 'tumu' || item.yasGrubu === secilenYas;
      const aramaUygun = normalize(item.baslik + ' ' + item.yapimci + ' ' + item.tur2).includes(aranan);
      return kategoriUygun && yasUygun && aramaUygun;
    });
    sonuclar.sort((a, b) => b.puan - a.puan); // yüksek puanlılar önce

    // Her türü kendi bölümünde göster, boş bölümü gizle
    TUR_SIRASI.forEach((tur) => {
      const turSonuclari = sonuclar.filter((item) => item.tur === tur);
      renderCards(turSonuclari, null, document.getElementById('grid-' + tur));
      document.getElementById('sayi-' + tur).textContent = turSonuclari.length + ' kayıt';
      document.getElementById('bolum-' + tur).hidden = turSonuclari.length === 0;
    });

    document.getElementById('result-count').textContent = sonuclar.length + ' sonuç';
    document.getElementById('empty').hidden = sonuclar.length > 0;
  }

  kategoriButonlari.forEach((buton) => {
    buton.addEventListener('click', () => {
      secilenKategori = buton.dataset.kategori;
      butonuSec(kategoriButonlari, buton);
      filtrele();
    });
  });
  yasButonlari.forEach((buton) => {
    buton.addEventListener('click', () => {
      secilenYas = buton.dataset.yas;
      butonuSec(yasButonlari, buton);
      filtrele();
    });
  });
  searchInput.addEventListener('input', filtrele);

  filtrele();
}

function setupFavorites(items) {
  const empty = document.getElementById('empty');
  function render() {
    const saved = items.filter((item) => favorites.has(item.id));
    renderCards(saved, render); // favoriden çıkarınca liste yenilenir
    empty.hidden = saved.length > 0;
  }
  render();
}

// Giriş bölümü: rastgele üç kapak ve "Bana bir öneri ver" düğmesi
function rastgeleSec(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function setupHero(items) {
  const alan = document.getElementById('hero-kapaklar');
  const button = document.getElementById('rastgele');

  // Dizi, film ve kitaplardan birer tane seç
  const secilenler = ['dizi', 'film', 'kitap'].map((tur) => rastgeleSec(items.filter((item) => item.tur === tur)));
  alan.replaceChildren(...secilenler.map((item) => {
    const kapak = document.createElement('button');
    kapak.type = 'button';
    kapak.className = 'hero-kapak';
    kapak.setAttribute('aria-label', item.baslik + ' bilgi kartını aç');
    kapak.append(kapakOlustur(item, 'cover'));
    kapak.addEventListener('click', () => bilgiKartiAc(item));
    return kapak;
  }));

  button.disabled = false;
  button.addEventListener('click', () => bilgiKartiAc(rastgeleSec(items)));
}

// En yüksek puanlı 10 kayıt
function setupFeatured(items) {
  const sirali = [...items].sort((a, b) => b.puan - a.puan);
  renderCards(sirali.slice(0, 10));
}

async function initDataPage() {
  const grid = document.getElementById('card-grid');
  if (!grid) return; // bu sayfada kart listesi yok
  showStatus('Yükleniyor…', false);
  try {
    const veri = await loadItems();
    yaratanlar = veri.yaratanlar;
    const items = veri.kayitlar;
    showStatus('', false);
    const mode = grid.dataset.mode;
    if (mode === 'catalog') setupCatalog(items);
    else if (mode === 'favorites') setupFavorites(items);
    else {
      setupHero(items);
      setupFeatured(items);
    }
  } catch (err) {
    showStatus('Veriler yüklenemedi: ' + err.message, true, initDataPage);
  }
}

/* ===== 10. İletişim formu ===== */
const FIELD_RULES = {
  ad: (v) => (v.trim().length < 2 ? 'Adın en az 2 karakter olmalı.' : ''),
  eposta: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Geçerli bir e-posta adresi gir.'),
  tur: (v) => (v === '' ? 'Bir öneri türü seç.' : ''),
  mesaj: (v) => (v.trim().length < 10 ? 'Önerin en az 10 karakter olmalı.' : ''),
};

function setupContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('form-status');

  function validateField(name) {
    const field = form.elements[name];
    const message = FIELD_RULES[name](field.value);
    document.getElementById('err-' + name).textContent = message; // alanın yanında göster
    field.classList.toggle('invalid', message !== '');
    field.setAttribute('aria-invalid', String(message !== ''));
    return message === '';
  }

  // Kayıtlı taslağı geri yükle
  const draft = readStorage(STORAGE.taslak, {});
  Object.keys(FIELD_RULES).forEach((name) => {
    if (typeof draft[name] === 'string') form.elements[name].value = draft[name];
  });

  // Yazdıkça taslağı kaydet
  form.addEventListener('input', (event) => {
    const data = {};
    Object.keys(FIELD_RULES).forEach((name) => { data[name] = form.elements[name].value; });
    writeStorage(STORAGE.taslak, data);
    if (event.target.name in FIELD_RULES && event.target.classList.contains('invalid')) {
      validateField(event.target.name);
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const results = Object.keys(FIELD_RULES).map(validateField);
    status.classList.remove('ok');
    if (results.includes(false)) {
      status.textContent = 'Formda düzeltilecek alanlar var.';
      return;
    }
    status.textContent = 'Teşekkürler ' + form.elements.ad.value.trim() + ', önerin alındı.';
    status.classList.add('ok');
    form.reset();
    localStorage.removeItem(STORAGE.taslak);
  });
}

/* ===== 11. Başlat ===== */
document.addEventListener('DOMContentLoaded', () => {
  setupTheme();
  setupMenu();
  setupContactForm();
  setupDetayKutusu();
  initDataPage();
});
