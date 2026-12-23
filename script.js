const WHATSAPP_NUMBER = "5491166553748";

const grid = document.getElementById('grid');
const searchInput = document.getElementById('searchInput');
const itemCount = document.getElementById('itemCount');
const emptyState = document.getElementById('emptyState');
const categoryBar = document.getElementById('categoryBar');
const brandBar = document.getElementById('brandBar');
const categorySections = document.getElementById('categorySections');
const sortSelect = document.getElementById('sortSelect');

const modalOverlay = document.getElementById('modalOverlay');
const modalImage = document.getElementById('modalImage');
const modalTitle = document.getElementById('modalTitle');
const modalCategory = document.getElementById('modalCategory');
const modalPrice = document.getElementById('modalPrice');
const modalCode = document.getElementById('modalCode');
const modalDesc = document.getElementById('modalDesc');
const modalWhatsapp = document.getElementById('modalWhatsapp');
const galleryDots = document.getElementById('galleryDots');
const galleryPrev = document.getElementById('galleryPrev');
const galleryNext = document.getElementById('galleryNext');
const modalClose = document.getElementById('modalClose');

const aboutBtn = document.getElementById('aboutBtn');
const aboutOverlay = document.getElementById('aboutOverlay');
const aboutModalClose = document.getElementById('aboutModalClose');
const buyBtn = document.getElementById('buyBtn');
const buyOverlay = document.getElementById('buyOverlay');
const buyModalClose = document.getElementById('buyModalClose');
const giftBtn = document.getElementById('giftBtn');
const GIFT_CARD_ID = 306;
const infoBtn = document.getElementById('infoBtn');
const infoOverlay = document.getElementById('infoOverlay');
const infoModalClose = document.getElementById('infoModalClose');
const infoPanel = document.getElementById('infoPanel');

let currentItem = null;
let currentPhotoIndex = 0;
let currentCategories = new Set(); // vacio = 'Todas'
let currentSort = 'default';

const CATALOG_ITEMS = ITEMS.filter(i => !i.pinned);

// Primera hilera: estilo / tipo de cámara
const STYLE_ORDER = [
  'Nuevos ingresos',
  'Cámaras analógicas',
  'Cámaras point and shoot',
  'Cámaras digitales',
  'Cámaras nuevas en caja sin uso',
  'Lentes',
  'Flashes',
  'Raras/coleccionables',
  'TLR',
  'Micro 4/3',
  'Cámaras de fuelle',
  'Filmadoras a cuerda',
  'Otros',
  'Para deco o restauración'
];

// Segunda hilera: marcas
const BRAND_ORDER = [
  'Nikon',
  'Canon',
  'Pentax',
  'Olympus',
  'Yashica',
  'Fuji',
  'Soviéticas / M42',
  'Minolta',
  'Kodak',
  'Sony'
];

const CATEGORY_ORDER = [...STYLE_ORDER, ...BRAND_ORDER];

const CATEGORY_ICONS = {
  'Nuevos ingresos': 'images/brand/icon-nuevoingresos.png',
  'Cámaras analógicas': 'images/brand/icon-reflex.png',
  'Cámaras point and shoot': 'images/brand/icon-compacta.png',
  'Cámaras digitales': 'images/brand/icon-digitales.png',
  'Cámaras nuevas en caja sin uso': 'images/brand/icon-cajasinuso.png',
  'Lentes': 'images/brand/icon-lentes.png',
  'Flashes': 'images/brand/icon-flash.png',
  'Raras/coleccionables': 'images/brand/icon-raras.png',
  'TLR': 'images/brand/icon-tlr.png',
  'Micro 4/3': 'images/brand/icon-micro43.png',
  'Cámaras de fuelle': 'images/brand/icon-fuelles.png',
  'Filmadoras a cuerda': 'images/brand/icon-acuerda.png',
  'Otros': 'images/brand/icon-tripode.png',
  'Para deco o restauración': 'images/brand/icon-decoyrestauracion.png'
};

function renderCategoryBar() {
  fillBar(categoryBar, ['Todas', ...STYLE_ORDER]);
  fillBar(brandBar, BRAND_ORDER);
}

function fillBar(bar, categories) {
  bar.innerHTML = '';
  categories.forEach(cat => {
    const isActive = cat === 'Todas' ? currentCategories.size === 0 : currentCategories.has(cat);
    const btn = document.createElement('button');
    btn.className = 'category-pill' + (isActive ? ' active' : '');
    if (CATEGORY_ICONS[cat]) {
      const icon = document.createElement('img');
      icon.src = CATEGORY_ICONS[cat];
      icon.alt = '';
      icon.className = 'category-icon';
      btn.appendChild(icon);
    }
    btn.appendChild(document.createTextNode(cat));
    btn.addEventListener('click', () => {
      if (cat === 'Todas') {
        currentCategories.clear();
      } else if (currentCategories.has(cat)) {
        currentCategories.delete(cat);
      } else {
        currentCategories.add(cat);
      }
      renderCategoryBar();
      applyFilter();
    });
    bar.appendChild(btn);
  });
}

function renderPreviewRow(item) {
  const row = document.createElement('div');
  row.className = 'preview-row';
  row.innerHTML = `
    <img class="preview-thumb" src="images/${item.thumb}" alt="${escapeHtml(item.title)}" loading="lazy">
    <div class="preview-info">
      <div class="preview-title">${escapeHtml(item.title)}</div>
      <div class="preview-price">${escapeHtml(item.price)}</div>
    </div>
  `;
  row.addEventListener('click', () => openModal(item));
  return row;
}

// Orden propio de cada carpeta (lo arma Jenny desde el panel). Lo nuevo, que todavía no está en la lista, va primero.
function sortByCatOrder(list, cat) {
  const ids = (typeof CAT_ORDER !== 'undefined' && CAT_ORDER[cat]) || null;
  if (!ids || !ids.length) return list;
  const pos = new Map(ids.map((id, i) => [id, i]));
  const rest = list.filter(i => !pos.has(i.id));
  const listed = list.filter(i => pos.has(i.id)).sort((a, b) => pos.get(a.id) - pos.get(b.id));
  return rest.concat(listed);
}

function renderSections() {
  categorySections.innerHTML = '';
  CATEGORY_ORDER.forEach(cat => {
    const items = sortByCatOrder(CATALOG_ITEMS.filter(i => Array.isArray(i.category) && i.category.includes(cat)), cat);
    if (items.length === 0) return;

    const section = document.createElement('div');
    section.className = 'category-section';

    const header = document.createElement('div');
    header.className = 'category-section-header';

    const title = document.createElement('div');
    title.className = 'category-section-title';
    if (CATEGORY_ICONS[cat]) {
      const icon = document.createElement('img');
      icon.src = CATEGORY_ICONS[cat];
      icon.alt = '';
      title.appendChild(icon);
    }
    title.appendChild(document.createTextNode(cat));
    header.appendChild(title);

    const verTodo = document.createElement('button');
    verTodo.className = 'ver-todo-btn';
    verTodo.textContent = 'Ver todo';
    verTodo.addEventListener('click', () => {
      currentCategories = new Set([cat]);
      renderCategoryBar();
      applyFilter();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    header.appendChild(verTodo);

    section.appendChild(header);

    const list = document.createElement('div');
    list.className = 'category-section-list';
    items.slice(0, 3).forEach(item => list.appendChild(renderPreviewRow(item)));
    section.appendChild(list);

    categorySections.appendChild(section);
  });
}

function renderGrid(items) {
  grid.innerHTML = '';
  items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <div class="card-photo-wrap">
        <img src="images/${item.thumb}" alt="${escapeHtml(item.title)}" loading="lazy">
      </div>
      <div class="card-body">
        <div class="card-title">${escapeHtml(item.title)}</div>
        <div class="card-price">${escapeHtml(item.price)}</div>
      </div>
    `;
    card.addEventListener('click', () => openModal(item));
    grid.appendChild(card);
  });
  emptyState.hidden = items.length > 0;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function updateCount(n) {
  itemCount.textContent = n === CATALOG_ITEMS.length
    ? `${n} productos`
    : `${n} de ${CATALOG_ITEMS.length} productos`;
}

function parsePriceValue(priceStr) {
  if (!priceStr) return null;
  if (/U\$S|USD|US\$/i.test(priceStr)) return null; // precio en otra moneda, no comparable
  const digits = priceStr.replace(/[^\d]/g, '');
  if (!digits) return null;
  return parseInt(digits, 10);
}

function sortItems(items) {
  const arr = items.slice();
  function byPrice(dir) {
    return (a, b) => {
      const pa = parsePriceValue(a.price);
      const pb = parsePriceValue(b.price);
      if (pa === null && pb === null) return 0;
      if (pa === null) return 1;
      if (pb === null) return -1;
      return dir * (pa - pb);
    };
  }
  switch (currentSort) {
    case 'price-asc':
      arr.sort(byPrice(1));
      break;
    case 'price-desc':
      arr.sort(byPrice(-1));
      break;
    case 'newest':
      arr.sort((a, b) => (b.id || 0) - (a.id || 0));
      break;
    case 'oldest':
      arr.sort((a, b) => (a.id || 0) - (b.id || 0));
      break;
    default:
      break;
  }
  return arr;
}

function applyFilter() {
  const q = searchInput.value.trim().toLowerCase();
  const showSections = currentCategories.size === 0 && !q && currentSort === 'default';

  if (showSections) {
    categorySections.hidden = false;
    grid.hidden = true;
    emptyState.hidden = true;
    renderSections();
    updateCount(CATALOG_ITEMS.length);
    return;
  }

  categorySections.hidden = true;
  grid.hidden = false;

  let filtered = CATALOG_ITEMS;
  if (currentCategories.size > 0) {
    filtered = filtered.filter(i => Array.isArray(i.category) && [...currentCategories].every(c => i.category.includes(c)));
  }
  if (q) {
    const isNumericCode = /^\d+$/.test(q);
    if (isNumericCode) {
      // Si escribe solo numeros, se asume que es el codigo propio de la camara
      // y se busca una coincidencia EXACTA (no parcial) para evitar resultados confusos.
      filtered = filtered.filter(i => i.code && i.code.trim() === q);
    } else if (q.startsWith('#')) {
      const codeQuery = q.slice(1).trim();
      filtered = filtered.filter(i => i.code && i.code.toLowerCase().includes(codeQuery));
    } else {
      filtered = filtered.filter(i => i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q));
    }
  }
  if (currentCategories.size === 1 && !q && currentSort === 'default') {
    filtered = sortByCatOrder(filtered, [...currentCategories][0]);
  }
  filtered = sortItems(filtered);
  renderGrid(filtered);
  updateCount(filtered.length);
}

searchInput.addEventListener('input', applyFilter);
sortSelect.addEventListener('change', () => {
  currentSort = sortSelect.value;
  applyFilter();
});

let currentShareUrl = '';
const shareWhatsapp = document.getElementById('shareWhatsapp');
const shareCopy = document.getElementById('shareCopy');
const shareCopyText = document.getElementById('shareCopyText');

// Link para compartir: la página propia del producto (con foto y precio al pegarla en WhatsApp);
// si todavía no existe, el link directo al catálogo.
function shareUrlFor(item) {
  const slug = window.SLUGS && window.SLUGS[item.id];
  return slug ? `${location.origin}/producto/${encodeURIComponent(slug)}/` : `${location.origin}${location.pathname}#producto-${item.id}`;
}

shareCopy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(currentShareUrl);
  } catch (e) {
    const t = document.createElement('textarea');
    t.value = currentShareUrl;
    document.body.appendChild(t);
    t.select();
    try { document.execCommand('copy'); } catch (_) {}
    t.remove();
  }
  shareCopyText.textContent = '¡Link copiado!';
  setTimeout(() => { shareCopyText.textContent = 'Copiar link'; }, 2000);
});

// Al abrir una publicación se suma un paso al historial, así el botón "atrás"
// del celular la cierra y vuelve al catálogo en vez de salir de la página.
let modalPushedHistory = false;
let modalShownId = null;

function openModal(item, fromHash) {
  modalShownId = item.id;
  currentItem = item;
  currentPhotoIndex = 0;
  modalCategory.textContent = Array.isArray(item.category) ? item.category.join(' · ') : (item.category || '');
  modalTitle.textContent = item.title;
  modalPrice.textContent = item.price;
  if (item.code) {
    modalCode.textContent = `Código: ${item.code}`;
    modalCode.hidden = false;
  } else {
    modalCode.hidden = true;
  }
  modalDesc.textContent = item.description;
  const directUrl = `${location.origin}${location.pathname}#producto-${item.id}`;
  const codeText = item.code ? ` (Código: ${item.code})` : '';
  const msg = encodeURIComponent(`Hola! Te consulto por: ${item.title}${codeText}\n${directUrl}`);
  modalWhatsapp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
  currentShareUrl = shareUrlFor(item);
  const shareText = encodeURIComponent(`${item.title}${item.price ? ' - ' + item.price : ''}\n${currentShareUrl}`);
  shareWhatsapp.href = `https://wa.me/?text=${shareText}`;
  shareCopyText.textContent = 'Copiar link';
  renderDots();
  showPhoto(0);
  modalOverlay.hidden = false;
  document.body.style.overflow = 'hidden';
  const hash = `#producto-${item.id}`;
  if (fromHash === true || location.hash === hash) {
    modalPushedHistory = false;
  } else {
    history.pushState({ modal: item.id }, '', hash);
    modalPushedHistory = true;
  }
}

function hideModal() {
  modalOverlay.hidden = true;
  document.body.style.overflow = '';
}

function closeModal() {
  if (modalOverlay.hidden) return;
  hideModal();
  if (modalPushedHistory) {
    modalPushedHistory = false;
    history.back();
  } else if (location.hash.startsWith('#producto-')) {
    history.replaceState(null, '', location.pathname + location.search);
  }
}

function renderDots() {
  galleryDots.innerHTML = '';
  currentItem.photos.forEach((_, i) => {
    const dot = document.createElement('span');
    if (i === currentPhotoIndex) dot.classList.add('active');
    galleryDots.appendChild(dot);
  });
}

function showPhoto(i) {
  const photos = currentItem.photos;
  currentPhotoIndex = (i + photos.length) % photos.length;
  modalImage.src = `images/${photos[currentPhotoIndex]}`;
  modalImage.alt = currentItem.title;
  [...galleryDots.children].forEach((dot, idx) => {
    dot.classList.toggle('active', idx === currentPhotoIndex);
  });
}

galleryPrev.addEventListener('click', () => showPhoto(currentPhotoIndex - 1));
galleryNext.addEventListener('click', () => showPhoto(currentPhotoIndex + 1));
modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (modalOverlay.hidden) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'ArrowLeft') showPhoto(currentPhotoIndex - 1);
  if (e.key === 'ArrowRight') showPhoto(currentPhotoIndex + 1);
});

function openAbout() {
  aboutOverlay.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeAbout() {
  aboutOverlay.hidden = true;
  document.body.style.overflow = '';
}

aboutBtn.addEventListener('click', openAbout);
aboutModalClose.addEventListener('click', closeAbout);
aboutOverlay.addEventListener('click', (e) => {
  if (e.target === aboutOverlay) closeAbout();
});
document.addEventListener('keydown', (e) => {
  if (aboutOverlay.hidden) return;
  if (e.key === 'Escape') closeAbout();
});

function openBuy() {
  buyOverlay.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeBuy() {
  buyOverlay.hidden = true;
  document.body.style.overflow = '';
}

buyBtn.addEventListener('click', openBuy);
buyModalClose.addEventListener('click', closeBuy);
buyOverlay.addEventListener('click', (e) => {
  if (e.target === buyOverlay) closeBuy();
});
document.addEventListener('keydown', (e) => {
  if (buyOverlay.hidden) return;
  if (e.key === 'Escape') closeBuy();
});

function closeInfoPanel() {
  infoPanel.hidden = true;
  infoPanel.innerHTML = '';
  infoOverlay.querySelectorAll('.info-icon').forEach(b => b.setAttribute('aria-expanded', 'false'));
}

function openInfo() {
  closeInfoPanel();
  infoOverlay.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeInfo() {
  infoOverlay.hidden = true;
  document.body.style.overflow = '';
  closeInfoPanel();
}

infoBtn.addEventListener('click', openInfo);
infoModalClose.addEventListener('click', closeInfo);
infoOverlay.addEventListener('click', (e) => {
  if (e.target === infoOverlay) closeInfo();
});
infoOverlay.querySelectorAll('.info-icon').forEach(btn => {
  btn.addEventListener('click', () => {
    const wasOpen = btn.getAttribute('aria-expanded') === 'true';
    closeInfoPanel();
    if (wasOpen) return;
    btn.setAttribute('aria-expanded', 'true');
    infoPanel.appendChild(document.getElementById('info-' + btn.dataset.info).content.cloneNode(true));
    infoPanel.hidden = false;
  });
});
document.addEventListener('keydown', (e) => {
  if (infoOverlay.hidden) return;
  if (e.key === 'Escape') closeInfo();
});

giftBtn.addEventListener('click', () => {
  const item = ITEMS.find(i => i.id === GIFT_CARD_ID);
  if (item) openModal(item);
});

function openFromHash() {
  const m = location.hash.match(/^#producto-(\d+)$/);
  if (!m) return;
  const id = Number(m[1]);
  const item = ITEMS.find(i => i.id === id);
  if (item) openModal(item, true);
}

// Botón "atrás": si la publicación está abierta y ya no hay #producto, se cierra.
function onHistoryChange() {
  const m = location.hash.match(/^#producto-(\d+)$/);
  const item = m ? ITEMS.find(i => i.id === Number(m[1])) : null;
  if (item) {
    if (modalOverlay.hidden || modalShownId !== item.id) openModal(item, true);
  } else if (!modalOverlay.hidden) {
    modalPushedHistory = false;
    hideModal();
  }
}

window.addEventListener('hashchange', onHistoryChange);
window.addEventListener('popstate', onHistoryChange);

// init
renderCategoryBar();
applyFilter();
openFromHash();

// En celular la cruz se saca de la ventana que scrollea y se pone directo en el
// fondo oscuro: Safari de iPhone recorta lo que queda fijo dentro de una ventana
// con scroll, y por eso la cruz no se veía. En la compu queda como siempre.
(function () {
  const mqMobile = window.matchMedia('(max-width: 720px)');
  const pairs = [...document.querySelectorAll('.modal-overlay')].map(overlay => {
    const btn = overlay.querySelector('.modal-close');
    return btn ? { overlay, btn, box: btn.parentElement } : null;
  }).filter(Boolean);
  function placeCloseButtons() {
    pairs.forEach(({ overlay, btn, box }) => {
      if (mqMobile.matches) { if (btn.parentElement !== overlay) overlay.prepend(btn); }
      else if (btn.parentElement !== box) box.prepend(btn);
    });
  }
  placeCloseButtons();
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', placeCloseButtons);
  else if (mqMobile.addListener) mqMobile.addListener(placeCloseButtons);
})();
