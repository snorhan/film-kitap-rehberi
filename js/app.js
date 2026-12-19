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
  if (!response.ok) throw new Error('Sunucu yanıtı: ' + response.status);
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

/* ===== 6. Kart oluşturma (createElement) ===== */
function createElementWithText(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.textContent = text;
  return el;
}

function createCard(item, onFavoriteChange) {
  const card = document.createElement('article');
  card.className = 'card card-' + item.tur;

  const cover = document.createElement('div');
  cover.className = 'cover';
  cover.style.setProperty('--h', item.renk);
  // Üst satır: tür adı ve yaş grubu rozeti
  const ustSatir = document.createElement('div');
  ustSatir.className = 'cover-ust';
  ustSatir.append(
    createElementWithText('span', 'kind', TUR_ETIKET[item.tur]),
    createElementWithText('span', 'rozet', YAS_ETIKET[item.yasGrubu])
  );
  cover.append(ustSatir, createElementWithText('h3', '', item.baslik));

  const body = document.createElement('div');
  body.className = 'card-body';

  const favButton = document.createElement('button');
  favButton.type = 'button';
  favButton.className = 'fav-btn';
  updateFavButton(favButton, favorites.has(item.id));
  favButton.addEventListener('click', () => {
    toggleFavorite(item.id);
    updateFavButton(favButton, favorites.has(item.id));
    if (onFavoriteChange) onFavoriteChange();
  });

  body.append(
    createElementWithText('p', '', item.yapimci),
    createElementWithText('p', 'muted', item.yil + ', ' + item.tur2),
    createElementWithText('p', 'rating', 'Puan: ' + item.puan.toFixed(1)),
    createElementWithText('p', '', item.aciklama),
    favButton
  );
  card.append(cover, body);
  return card;
}

function renderCards(items, onFavoriteChange, grid) {
  if (!grid) grid = document.getElementById('card-grid'); // katalogda her türün kendi grid'i var
  grid.replaceChildren(...items.map((item) => createCard(item, onFavoriteChange)));
}

/* ===== 7. Sayfa başlatıcıları ===== */
function normalize(text) {
  return text.toLocaleLowerCase('tr');
}

// Her türün ana kategorisi (Perde veya Sayfa)
const KATEGORI = { dizi: 'perde', film: 'perde', belgesel: 'perde', kitap: 'sayfa', dergi: 'sayfa' };
// Katalogda türlerin gösterilme sırası
const TUR_SIRASI = ['dizi', 'film', 'belgesel', 'kitap', 'dergi'];

// Açılır listeye seçenek ekler
function secenekEkle(select, deger, yazi) {
  const secenek = document.createElement('option');
  secenek.value = deger;
  secenek.textContent = yazi;
  select.append(secenek);
}

// Seçili kategorideki türleri sırayla döndürür ('tumu' ise hepsi)
function kategorideTurleriBul(kategori) {
  const liste = [];
  TUR_SIRASI.forEach((tur) => {
    if (kategori === 'tumu' || KATEGORI[tur] === kategori) {
      liste.push(tur);
    }
  });
  return liste;
}

function setupCatalog(items) {
  const kategoriButonlari = document.querySelectorAll('.kategori-btn');
  const yasButonlari = document.querySelectorAll('.yas-btn');
  const searchInput = document.getElementById('search');
  const typeSelect = document.getElementById('filter-type'); // alt tür: dizi, film...
  const genreSelect = document.getElementById('filter-genre'); // tür (konu): dram, doğa...
  const counter = document.getElementById('result-count');
  const empty = document.getElementById('empty');
  let secilenKategori = 'tumu';
  let secilenYas = 'tumu'; // tumu, cocuk, genc veya yetiskin

  // Alt tür listesini seçili kategoriye göre doldurur
  function altTurleriDoldur() {
    const eskiSecim = typeSelect.value;
    const turler = kategorideTurleriBul(secilenKategori);
    typeSelect.replaceChildren();
    secenekEkle(typeSelect, 'hepsi', 'Tümü');
    turler.forEach((tur) => {
      secenekEkle(typeSelect, tur, TUR_ETIKET[tur]);
    });
    // Eski seçim yeni listede yoksa Tümü'ne dön
    if (turler.includes(eskiSecim)) {
      typeSelect.value = eskiSecim;
    } else {
      typeSelect.value = 'hepsi';
    }
  }

  // Tür (konu) listesini, kategori + alt tür + yaş grubundaki kayıtlarda geçen türlerle doldurur
  function konulariDoldur() {
    const eskiSecim = genreSelect.value;
    let turler;
    if (typeSelect.value === 'hepsi') {
      turler = kategorideTurleriBul(secilenKategori);
    } else {
      turler = [typeSelect.value];
    }
    const konular = [];
    items.forEach((item) => {
      const yasUygun = secilenYas === 'tumu' || item.yasGrubu === secilenYas;
      if (turler.includes(item.tur) && yasUygun && !konular.includes(item.tur2)) {
        konular.push(item.tur2);
      }
    });
    konular.sort();
    genreSelect.replaceChildren();
    secenekEkle(genreSelect, 'hepsi', 'Tüm türler');
    konular.forEach((konu) => {
      secenekEkle(genreSelect, konu, konu);
    });
    if (konular.includes(eskiSecim)) {
      genreSelect.value = eskiSecim;
    } else {
      genreSelect.value = 'hepsi';
    }
  }

  // Beş filtreyi (kategori, alt tür, yaş grubu, tür, arama) birlikte uygular ve her türü kendi bölümünde gösterir
  function filtrele() {
    const aranan = normalize(searchInput.value.trim());
    const kategoriTurleri = kategorideTurleriBul(secilenKategori);
    let toplam = 0;

    TUR_SIRASI.forEach((tur) => {
      const bolum = document.getElementById('bolum-' + tur);
      const sayiYazisi = document.getElementById('sayi-' + tur);
      const grid = document.getElementById('grid-' + tur);
      const sonuclar = [];

      // Bu tür seçili kategoride ve seçili alt türde mi?
      let turGorunsun = kategoriTurleri.includes(tur);
      if (typeSelect.value !== 'hepsi' && typeSelect.value !== tur) {
        turGorunsun = false;
      }

      if (turGorunsun) {
        items.forEach((item) => {
          if (item.tur !== tur) return;
          const konuUygun = genreSelect.value === 'hepsi' || item.tur2 === genreSelect.value;
          const aramaUygun = normalize(item.baslik + ' ' + item.yapimci).includes(aranan);
          const yasUygun = secilenYas === 'tumu' || item.yasGrubu === secilenYas;
          if (konuUygun && aramaUygun && yasUygun) {
            sonuclar.push(item);
          }
        });
      }

      // Her tür kendi içinde puana göre yüksekten düşüğe sıralanır
      sonuclar.sort((a, b) => b.puan - a.puan);
      renderCards(sonuclar, null, grid);
      sayiYazisi.textContent = sonuclar.length + ' kayıt';
      bolum.hidden = sonuclar.length === 0; // kayıt yoksa bölüm gizlenir
      toplam = toplam + sonuclar.length;
    });

    counter.textContent = toplam + ' sonuç';
    empty.hidden = toplam > 0;
  }

  // Kategori butonları: seçileni classList ile belirgin yap
  kategoriButonlari.forEach((buton) => {
    buton.addEventListener('click', () => {
      secilenKategori = buton.dataset.kategori;
      kategoriButonlari.forEach((diger) => {
        const secili = diger === buton;
        diger.classList.toggle('active', secili);
        diger.setAttribute('aria-pressed', String(secili));
      });
      altTurleriDoldur();
      konulariDoldur();
      filtrele();
    });
  });

  // Yaş grubu butonları: seçileni classList ile belirgin yap
  yasButonlari.forEach((buton) => {
    buton.addEventListener('click', () => {
      secilenYas = buton.dataset.yas;
      yasButonlari.forEach((diger) => {
        const secili = diger === buton;
        diger.classList.toggle('active', secili);
        diger.setAttribute('aria-pressed', String(secili));
      });
      konulariDoldur(); // tür listesi yeni yaş grubuna göre daralır
      filtrele();
    });
  });

  typeSelect.addEventListener('change', () => {
    konulariDoldur();
    filtrele();
  });
  genreSelect.addEventListener('change', filtrele);
  searchInput.addEventListener('input', filtrele);

  altTurleriDoldur();
  konulariDoldur();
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

function setupFeatured(items) {
  const KART_SAYISI = 8;
  const secilenler = [];

  // 1) Her türün en yüksek puanlı kaydı
  TUR_SIRASI.forEach((tur) => {
    let enIyi = null;
    items.forEach((item) => {
      if (item.tur === tur && (enIyi === null || item.puan > enIyi.puan)) {
        enIyi = item;
      }
    });
    if (enIyi !== null) {
      secilenler.push(enIyi);
    }
  });

  // 2) Kalan kayıtlar arasından en yüksek puanlılarla 8'e tamamla
  const kalanlar = [];
  items.forEach((item) => {
    if (!secilenler.includes(item)) {
      kalanlar.push(item);
    }
  });
  kalanlar.sort((a, b) => b.puan - a.puan);
  let sira = 0;
  while (secilenler.length < KART_SAYISI && sira < kalanlar.length) {
    secilenler.push(kalanlar[sira]);
    sira = sira + 1;
  }

  // 3) Tür sırasına göre diz; aynı türde puanı yüksek olan önce gelsin
  secilenler.sort((a, b) => {
    if (a.tur !== b.tur) {
      return TUR_SIRASI.indexOf(a.tur) - TUR_SIRASI.indexOf(b.tur);
    }
    return b.puan - a.puan;
  });
  renderCards(secilenler);
}

async function initDataPage() {
  const grid = document.getElementById('card-grid');
  if (!grid) return; // bu sayfada kart listesi yok
  showStatus('Yükleniyor…', false);
  try {
    const items = await loadItems();
    showStatus('', false);
    const mode = grid.dataset.mode;
    if (mode === 'catalog') setupCatalog(items);
    else if (mode === 'favorites') setupFavorites(items);
    else setupFeatured(items);
  } catch (err) {
    showStatus('Veriler yüklenemedi: ' + err.message, true, initDataPage);
  }
}

/* ===== 8. İletişim formu ===== */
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

/* ===== 9. Başlat ===== */
document.addEventListener('DOMContentLoaded', () => {
  setupTheme();
  setupMenu();
  setupContactForm();
  initDataPage();
});
