'use strict';

// ==========================================
// FÄRGPALETT FÖR FÄRGFILTER (Ljus bakgrund + ram)
// ==========================================
const COLOR_STYLES = {
    all:  { off: 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/70', on: 'bg-slate-900 text-white border-slate-900 shadow-sm' },
    gul:  { off: 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100/70',   on: 'bg-amber-100 text-amber-950 border-amber-500 ring-2 ring-amber-400/40 font-bold' },
    rosa: { off: 'bg-rose-50 text-rose-900 border-rose-200 hover:bg-rose-100/70',      on: 'bg-rose-100 text-rose-950 border-rose-500 ring-2 ring-rose-400/40 font-bold' },
    vit:  { off: 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50',         on: 'bg-slate-100 text-slate-950 border-slate-700 ring-2 ring-slate-400/40 font-bold' },
    bla:  { off: 'bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100/70', on: 'bg-indigo-100 text-indigo-950 border-indigo-500 ring-2 ring-indigo-400/40 font-bold' },
    gron: { off: 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100/70', on: 'bg-emerald-100 text-emerald-950 border-emerald-500 ring-2 ring-emerald-400/40 font-bold' }
};

const LEAF_FALLBACK_SVG = '<svg class="w-7 h-7 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path></svg>';

// ==========================================
// STATE & LOKAL LAGRING
// ==========================================
const LOG_STORAGE_KEY = 'invasiva_field_logs_v2';
const CUSTOM_IMG_KEY = 'invasiva_custom_imgs_v2';
const EXTRA_IMG_KEY = 'invasiva_extra_imgs_v2';

let activeFilter = 'all';
let activeColor = 'all';
let searchQuery = '';
let activeDetailPlantId = null;
let fieldLogs = [];
let customImages = {};
let embeddedImages = {};
let extraImages = {};
let embeddedExtraImages = {};
let inatPhotoCache = {};
let draftLogCoords = null;
let draftLogPhoto = '';
let toastTimer = null;
let liveStream = null;
let deferredInstallPrompt = null;
let openModalStack = [];
let pendingHistoryBack = false;


const lightboxState = {
    images: [],
    index: 0,
    touchStartX: 0
};

const scanState = {
    photo: '',
    colorProfile: null,
    traits: []
};

// ==========================================
// HJÄLPFUNKTIONER
// ==========================================
function esc(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function normalizeKey(str) {
    return String(str || '')
        .toLowerCase()
        .replace(/å|ä/g, 'a')
        .replace(/ö/g, 'o')
        .replace(/\.[^.]+$/, '')
        .replace(/[^a-z0-9]/g, '');
}

function showToast(msg) {
    const el = document.getElementById('toast');
    document.getElementById('toast-text').textContent = msg;
    el.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        el.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
    }, 2600);
}

function copyTextSafe(text, successMsg) {
    try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) {
            showToast(successMsg || 'Kopierat');
            return;
        }
    } catch (e) {}
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
            showToast(successMsg || 'Kopierat');
        }).catch(function () {
            showToast('Kunde inte kopiera automatiskt');
        });
    }
}

function hideModalDom(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add('hidden');
    m.classList.remove('flex');
    if (id === 'modal-scanner' && typeof stopLiveCamera === 'function') {
        stopLiveCamera();
    }
}

function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove('hidden');
    m.classList.add('flex');

    const existingIdx = openModalStack.indexOf(id);
    if (existingIdx !== -1) {
        openModalStack.splice(existingIdx, 1);
    }
    openModalStack.push(id);

    if (pendingHistoryBack) {
        pendingHistoryBack = false;
        window.history.replaceState({ modalId: id, modalDepth: openModalStack.length }, '');
    } else {
        window.history.pushState({ modalId: id, modalDepth: openModalStack.length }, '');
    }
}

function closeModal(id) {
    const idx = openModalStack.lastIndexOf(id);
    hideModalDom(id);
    if (idx === -1) return;

    const wasTop = idx === openModalStack.length - 1;
    openModalStack.splice(idx, 1);

    if (wasTop && window.history.state && window.history.state.modalId === id) {
        pendingHistoryBack = true;
        setTimeout(function () {
            if (pendingHistoryBack) {
                pendingHistoryBack = false;
                window.history.back();
            }
        }, 0);
    }
}

window.addEventListener('popstate', function () {
    if (openModalStack.length > 0) {
        const topId = openModalStack.pop();
        hideModalDom(topId);
    }
});


function isPublicRelease() {
    const isPub = document.documentElement.getAttribute('data-public-release') === '1';
    const forceAdmin = location.search.indexOf('admin=1') !== -1;
    return isPub && !forceAdmin;
}

// ==========================================
// PWA, SERVICE WORKER & INSTALLATIONSBANNER
// ==========================================
function createAppIconDataUrl(size) {
    try {
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        const r = Math.round(size * 0.22);

        ctx.fillStyle = '#2F6652';
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.lineTo(size - r, 0);
        ctx.quadraticCurveTo(size, 0, size, r);
        ctx.lineTo(size, size - r);
        ctx.quadraticCurveTo(size, size, size - r, size);
        ctx.lineTo(r, size);
        ctx.quadraticCurveTo(0, size, 0, size - r);
        ctx.lineTo(0, r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#7EC2A8';
        ctx.beginPath();
        ctx.ellipse(size * 0.5, size * 0.5, size * 0.23, size * 0.34, Math.PI / 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#FCFBF8';
        ctx.lineWidth = Math.max(3, Math.round(size * 0.025));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(size * 0.38, size * 0.72);
        ctx.quadraticCurveTo(size * 0.5, size * 0.5, size * 0.62, size * 0.28);
        ctx.stroke();

        return c.toDataURL('image/png');
    } catch (e) {
        return '';
    }
}

function dataUrlToUint8Array(dataUrl) {
    const base64 = dataUrl.split(',')[1] || '';
    const bin = atob(base64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
}

function initPwaAndBanner() {
    const isHttps = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

    // Dölj admin-knappen i den färdiga publika versionen
    if (isPublicRelease()) {
        const packBtn = document.getElementById('btn-open-mobile-pack');
        if (packBtn) packBtn.classList.add('hidden');
    }

    // Registrera Service Worker när appen ligger på Netlify / HTTPS
    if (isHttps && 'serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js').catch(function () {});
    }

    // Lägg in ikon för lokal visning om ingen statisk länk redan finns
    if (!document.querySelector('link[rel="icon"]')) {
        const icon192 = createAppIconDataUrl(192);
        if (icon192) {
            const il = document.createElement('link');
            il.rel = 'icon';
            il.type = 'image/png';
            il.href = icon192;
            il.setAttribute('data-runtime-pwa', '1');
            document.head.appendChild(il);
        }
    }

    const banner = document.getElementById('install-banner');
    const bannerText = document.getElementById('install-banner-text');
    const bannerBtn = document.getElementById('btn-banner-install');

    if (isHttps && !isStandalone && isIos) {
        bannerText.textContent = 'Lägg till på hemskärmen: tryck på Dela-knappen i Safari och välj "Lägg till på hemskärmen".';
        banner.classList.remove('hidden');
    }

    window.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        deferredInstallPrompt = e;
        if (!isStandalone) {
            bannerText.textContent = 'Installera Fälthandboken på mobilen för offline-läge i fält.';
            bannerBtn.classList.remove('hidden');
            banner.classList.remove('hidden');
        }
    });

    window.addEventListener('appinstalled', function () {
        deferredInstallPrompt = null;
        banner.classList.add('hidden');
        showToast('Fälthandboken är installerad på mobilen');
    });
}

// ==========================================
// LADDNING & BILDHANTERING
// ==========================================
function loadEmbeddedData() {
    if (window.EMBEDDED_PLANT_IMAGES && typeof window.EMBEDDED_PLANT_IMAGES === 'object') {
        embeddedImages = Object.assign({}, window.EMBEDDED_PLANT_IMAGES);
    }
    if (window.EMBEDDED_EXTRA_IMAGES && typeof window.EMBEDDED_EXTRA_IMAGES === 'object') {
        embeddedExtraImages = Object.assign({}, window.EMBEDDED_EXTRA_IMAGES);
    }
    try {
        const n1 = document.getElementById('embedded-plant-images');
        if (n1 && n1.textContent) {
            const p1 = JSON.parse(n1.textContent);
            if (p1 && typeof p1 === 'object' && Object.keys(p1).length > 0) {
                embeddedImages = Object.assign(embeddedImages, p1);
            }
        }
    } catch (e) {}
    try {
        const n2 = document.getElementById('embedded-extra-images');
        if (n2 && n2.textContent) {
            const p2 = JSON.parse(n2.textContent);
            if (p2 && typeof p2 === 'object' && Object.keys(p2).length > 0) {
                embeddedExtraImages = Object.assign(embeddedExtraImages, p2);
            }
        }
    } catch (e) {}
}

function loadLocalState() {
    try {
        const rawLogs = localStorage.getItem(LOG_STORAGE_KEY);
        if (rawLogs) fieldLogs = JSON.parse(rawLogs) || [];
    } catch (e) { fieldLogs = []; }
    try {
        const rawImgs = localStorage.getItem(CUSTOM_IMG_KEY);
        if (rawImgs) customImages = JSON.parse(rawImgs) || {};
    } catch (e) { customImages = {}; }
    try {
        const rawExtra = localStorage.getItem(EXTRA_IMG_KEY);
        if (rawExtra) extraImages = JSON.parse(rawExtra) || {};
    } catch (e) { extraImages = {}; }
}

function saveLogs() {
    try { localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(fieldLogs)); } catch (e) {}
    updateLogBadge();
}

function saveCustomImages() {
    try { localStorage.setItem(CUSTOM_IMG_KEY, JSON.stringify(customImages)); } catch (e) {}
}

function saveExtraImages() {
    try { localStorage.setItem(EXTRA_IMG_KEY, JSON.stringify(extraImages)); } catch (e) {}
}

function getMergedMainImages() {
    return Object.assign({}, embeddedImages, customImages);
}

function getMergedExtraImagesMap() {
    const out = {};
    PLANTS.forEach(function (p) {
        const a = Array.isArray(embeddedExtraImages[p.id]) ? embeddedExtraImages[p.id] : [];
        const b = Array.isArray(extraImages[p.id]) ? extraImages[p.id] : [];
        const combined = a.concat(b);
        if (combined.length > 0) out[p.id] = combined;
    });
    return out;
}

function getPlantExtraImages(plantId) {
    const a = Array.isArray(embeddedExtraImages[plantId]) ? embeddedExtraImages[plantId] : [];
    const b = Array.isArray(extraImages[plantId]) ? extraImages[plantId] : [];
    return a.map(function (item, idx) {
        return Object.assign({}, item, { isEmbedded: true, idx: idx });
    }).concat(b.map(function (item, idx) {
        return Object.assign({}, item, { isEmbedded: false, idx: idx });
    }));
}

function getPlantMainImageSrc(plant) {
    if (customImages[plant.id]) return customImages[plant.id];
    if (embeddedImages[plant.id]) return embeddedImages[plant.id];
    if (plant.image && plant.image.trim()) return plant.image.trim();
    return '';
}

function compressImageFile(file, maxSide, quality, callback) {
    const reader = new FileReader();
    reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
            let w = img.width;
            let h = img.height;
            if (w > maxSide || h > maxSide) {
                if (w >= h) { h = Math.round((h * maxSide) / w); w = maxSide; }
                else { w = Math.round((w * maxSide) / h); h = maxSide; }
            }
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            callback(c.toDataURL('image/jpeg', quality || 0.8), c);
        };
        img.onerror = function () { showToast('Kunde inte läsa bilden'); };
        img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
}

// ==========================================
// HELSKÄRMSVISNING (LIGHTBOX)
// ==========================================
function openLightbox(images, startIdx) {
    if (!images || images.length === 0) return;
    lightboxState.images = images;
    lightboxState.index = Math.max(0, Math.min(startIdx || 0, images.length - 1));
    renderLightbox();
    openModal('modal-lightbox');
}

function renderLightbox() {
    const list = lightboxState.images;
    const cur = list[lightboxState.index];
    if (!cur) return;

    document.getElementById('lightbox-img').src = cur.src;
    document.getElementById('lightbox-img').alt = cur.caption || '';
    document.getElementById('lightbox-caption').textContent = cur.caption || '';
    document.getElementById('lightbox-sub').textContent = cur.sub || '';
    document.getElementById('lightbox-counter').textContent = (lightboxState.index + 1) + ' / ' + list.length;

    const showNav = list.length > 1;
    document.getElementById('lightbox-prev').classList.toggle('hidden', !showNav);
    document.getElementById('lightbox-next').classList.toggle('hidden', !showNav);
}

function stepLightbox(delta) {
    const len = lightboxState.images.length;
    if (len <= 1) return;
    lightboxState.index = (lightboxState.index + delta + len) % len;
    renderLightbox();
}

// ==========================================
// FILTER & RENDERING AV HUVUDLISTAN
// ==========================================
function updateFilterChipStyles() {
    document.querySelectorAll('.filter-chip').forEach(function (btn) {
        const f = btn.getAttribute('data-filter');
        const on = f === activeFilter;
        if (f === 'warning') {
            btn.className = on
                ? 'filter-chip shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-700 text-white border border-rose-700 shadow-sm transition-all'
                : 'filter-chip shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100/80 transition-all';
        } else if (f === 'eu') {
            btn.className = on
                ? 'filter-chip shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-700 text-white border border-indigo-700 shadow-sm transition-all'
                : 'filter-chip shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100/80 transition-all';
        } else {
            btn.className = on
                ? 'filter-chip shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 text-white border border-slate-900 shadow-sm transition-all'
                : 'filter-chip shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200/80 transition-all';
        }
    });
}

function updateColorChipStyles() {
    document.querySelectorAll('.color-chip').forEach(function (btn) {
        const c = btn.getAttribute('data-color');
        const on = c === activeColor;
        const pair = COLOR_STYLES[c] || COLOR_STYLES.all;
        btn.className = 'color-chip shrink-0 px-3 py-1 rounded-full text-[11px] border transition-all ' + (on ? pair.on : pair.off);
    });
}

function getFilteredPlants() {
    const q = searchQuery.trim().toLowerCase();
    return PLANTS.filter(function (p) {
        if (activeFilter === 'warning' && !p.healthWarning) return false;
        if (activeFilter === 'eu' && !p.eu) return false;
        if (activeFilter === 'land' && p.type !== 'land') return false;
        if (activeFilter === 'water' && p.type !== 'water') return false;
        if (activeColor !== 'all' && p.colors.indexOf(activeColor) === -1) return false;

        if (!q) return true;
        const haystack = [
            p.sv, p.lat, p.regionText, p.healthWarning, p.spreadWarning,
            p.habitat, p.lookalikes, p.reportName, p.features.join(' ')
        ].join(' ').toLowerCase();
        return haystack.indexOf(q) !== -1;
    });
}

function buildBadgesHtml(p) {
    const parts = [];
    if (p.healthWarning) {
        parts.push('<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-200">HÄLSOVARNING</span>');
    }
    if (p.eu) {
        parts.push('<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">EU-LISTAD</span>');
    }
    if (p.type === 'water') {
        parts.push('<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">VATTENVÄXT</span>');
    }
    if (p.id === 'parkslide' || p.id === 'parksallat' || p.id === 'syrenslide') {
        parts.push('<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">ROT-SPRIDNING</span>');
    }
    return parts.join('');
}

function renderGrid() {
    const list = getFilteredPlants();
    const grid = document.getElementById('plants-grid');
    document.getElementById('result-count').textContent = 'Visar ' + list.length + ' av ' + PLANTS.length + ' arter';

    if (list.length === 0) {
        grid.innerHTML = '<div class="col-span-full bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">'
            + '<div class="text-sm font-bold text-slate-700">Inga arter matchade din sökning</div>'
            + '<p class="text-xs text-slate-500">Prova att rensa sökordet eller välj "Alla" i filtret.</p>'
            + '</div>';
        return;
    }

    grid.innerHTML = '';
    list.forEach(function (p) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'text-left bg-white hover:bg-slate-50/70 rounded-3xl border ' + (p.healthWarning ? 'border-rose-200' : 'border-slate-200') + ' shadow-sm hover:shadow-md p-4 flex flex-col gap-3 transition-all active:scale-[0.985]';

        const imgSrc = getPlantMainImageSrc(p);
        const topRow = document.createElement('div');
        topRow.className = 'flex items-center gap-3 w-full';

        const thumb = document.createElement('div');
        thumb.className = 'w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center';
        if (imgSrc) {
            const im = document.createElement('img');
            im.src = imgSrc;
            im.alt = p.sv;
            im.className = 'w-full h-full object-cover';
            im.onerror = function () { thumb.innerHTML = LEAF_FALLBACK_SVG; };
            thumb.appendChild(im);
        } else {
            thumb.innerHTML = LEAF_FALLBACK_SVG;
        }

        const info = document.createElement('div');
        info.className = 'min-w-0 flex-1';
        info.innerHTML = '<div class="text-base font-extrabold text-slate-800 tracking-tight leading-snug truncate">' + esc(p.sv) + '</div>'
            + '<div class="text-xs italic text-slate-500 truncate">' + esc(p.lat) + '</div>'
            + '<div class="text-[11px] text-slate-400 mt-0.5 truncate">' + esc(p.regionText) + '</div>';

        topRow.appendChild(thumb);
        topRow.appendChild(info);
        card.appendChild(topRow);

        const badgesHtml = buildBadgesHtml(p);
        if (badgesHtml) {
            const badgeRow = document.createElement('div');
            badgeRow.className = 'flex flex-wrap gap-1';
            badgeRow.innerHTML = badgesHtml;
            card.appendChild(badgeRow);
        }

        const bottom = document.createElement('div');
        bottom.className = 'text-xs text-slate-600 line-clamp-2 leading-relaxed';
        bottom.textContent = p.features[0] || '';
        card.appendChild(bottom);

        const footer = document.createElement('div');
        footer.className = 'w-full pt-2 mt-auto border-t border-slate-100 flex items-center justify-between text-[11px]';
        footer.innerHTML = '<span class="font-semibold text-slate-500 truncate">' + esc(p.reportName) + '</span><span class="font-bold text-slate-800 shrink-0">Öppna →</span>';
        card.appendChild(footer);

        card.onclick = function () { openPlantDetail(p.id); };
        grid.appendChild(card);
    });
}

// ==========================================
// FÖRVÄXLINGSARTER: GÖR ARTNAMN KLICKBARA FÖR KOPIERING
// ==========================================
function buildLookalikeHtml(plant) {
    let html = esc(plant.lookalikes || '');
    const list = Array.isArray(plant.lookalikeSpecies) ? plant.lookalikeSpecies : [];

    // Gör artnamn inuti själva förklaringstexten klickbara
    list.forEach(function (sp) {
        if (!sp.match) return;
        const safeMatch = esc(sp.match).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp('(' + safeMatch + ')', 'i');
        html = html.replace(re, '<button type="button" class="lookalike-inline" data-copy-species="' + esc(sp.query) + '" title="Tryck för att kopiera namnet">$1</button>');
    });

    let chips = '';
    if (list.length > 0) {
        chips = '<div class="pt-2.5 space-y-1.5">'
            + '<div class="text-[11px] font-semibold text-slate-400">Tryck på en liknande växt för att kopiera namnet (för snabb googling):</div>'
            + '<div class="flex flex-wrap gap-1.5">'
            + list.map(function (sp) {
                return '<button type="button" data-copy-species="' + esc(sp.query) + '" class="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-800 active:scale-95 transition-all">' + esc(sp.label) + '</button>';
            }).join('')
            + '</div></div>';
    }

    return '<p class="text-sm text-slate-700 leading-relaxed">' + html + '</p>' + chips;
}

// ==========================================
// DETALJVY FÖR EN VÄXT (Helskärm, egna extrabilder, icke-ersättande iNaturalist)
// ==========================================
function collectPlantLightboxImages(plant) {
    const list = [];
    const mainSrc = getPlantMainImageSrc(plant);
    const mainImgEl = document.getElementById('detail-main-img');
    if (mainSrc && mainImgEl && mainImgEl.dataset.loaded === '1') {
        list.push({ src: mainSrc, caption: plant.sv, sub: plant.lat + ' • Huvudbild' });
    }
    const extras = getPlantExtraImages(plant.id);
    extras.forEach(function (ex, idx) {
        list.push({ src: ex.src, caption: plant.sv, sub: ex.label || ('Egen extrabild ' + (idx + 1)) });
    });
    const inatList = inatPhotoCache[plant.id] || [];
    inatList.forEach(function (ph) {
        list.push({ src: ph.largeUrl, caption: plant.sv + ' (' + plant.lat + ')', sub: 'iNaturalist CC0 • ' + ph.photographer });
    });
    return list;
}

function openPlantLightboxBySrc(plant, src) {
    const all = collectPlantLightboxImages(plant);
    let idx = all.findIndex(function (x) { return x.src === src; });
    if (idx === -1) {
        all.unshift({ src: src, caption: plant.sv, sub: plant.lat });
        idx = 0;
    }
    openLightbox(all, idx);
}

function renderDetailExtraImages(plant) {
    const wrap = document.getElementById('detail-extra-gallery');
    if (!wrap) return;
    const extras = getPlantExtraImages(plant.id);
    if (extras.length === 0) {
        wrap.innerHTML = '<div class="text-xs text-slate-400 py-1">Inga egna extrabilder tillagda för denna växt ännu.</div>';
        return;
    }
    wrap.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-3 gap-2';
    extras.forEach(function (ex) {
        const cell = document.createElement('div');
        cell.className = 'relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full h-full block cursor-zoom-in';
        btn.innerHTML = '<img src="' + esc(ex.src) + '" alt="' + esc(plant.sv) + '" class="w-full h-full object-cover">';
        btn.onclick = function () { openPlantLightboxBySrc(plant, ex.src); };
        cell.appendChild(btn);

        if (!ex.isEmbedded || !isPublicRelease()) {
            const del = document.createElement('button');
            del.type = 'button';
            del.className = 'absolute top-1 right-1 w-6 h-6 rounded-full bg-slate-900/75 text-white text-[10px] font-bold flex items-center justify-center';
            del.textContent = '✕';
            del.setAttribute('aria-label', 'Ta bort bild');
            del.onclick = function (ev) {
                ev.stopPropagation();
                if (ex.isEmbedded) {
                    embeddedExtraImages[plant.id].splice(ex.idx, 1);
                } else {
                    extraImages[plant.id].splice(ex.idx, 1);
                    saveExtraImages();
                }
                renderDetailExtraImages(plant);
                showToast('Extrabild borttagen');
            };
            cell.appendChild(del);
        }
        grid.appendChild(cell);
    });
    wrap.appendChild(grid);
}

function renderDetailInatGallery(plant) {
    const wrap = document.getElementById('detail-inat-gallery');
    if (!wrap) return;
    const photos = inatPhotoCache[plant.id];
    if (!photos) {
        wrap.innerHTML = '';
        return;
    }
    if (photos.length === 0) {
        wrap.innerHTML = '<div class="text-xs text-slate-400 pt-1">Hittade inga CC0-foton på iNaturalist just nu.</div>';
        return;
    }

    wrap.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-3 gap-2 pt-2';
    photos.forEach(function (ph) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'relative aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100 cursor-zoom-in';
        btn.innerHTML = '<img src="' + esc(ph.mediumUrl) + '" alt="' + esc(plant.sv) + '" loading="lazy" class="w-full h-full object-cover">'
            + '<span class="absolute bottom-1 right-1 bg-slate-900/75 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">CC0</span>';
        btn.onclick = function () { openPlantLightboxBySrc(plant, ph.largeUrl); };
        grid.appendChild(btn);
    });
    wrap.appendChild(grid);
}

function openPlantDetail(plantId) {
    const p = PLANTS.find(function (x) { return x.id === plantId; });
    if (!p) return;
    activeDetailPlantId = p.id;

    document.getElementById('detail-region-tag').textContent = (p.type === 'water' ? 'Vattenväxt • ' : 'Landväxt • ') + p.regionText;
    document.getElementById('detail-title').textContent = p.sv;
    document.getElementById('detail-latin').textContent = p.lat;
    document.getElementById('detail-phonetic').textContent = p.phonetic;

    const reportLink = document.getElementById('detail-btn-report-link');
    const taxonId = p.taxonId || (typeof PLANT_TAXON_IDS !== 'undefined' ? PLANT_TAXON_IDS[p.id] : null);
    if (p.type === 'land' && taxonId) {
        reportLink.href = 'https://rapportera.artfakta.se/taxon/' + taxonId;
        reportLink.textContent = 'Artportalen ↗';
    } else {
        reportLink.href = p.reportUrl;
        reportLink.textContent = p.type === 'water' ? 'Rappen ↗' : 'invasivaarter.nu ↗';
    }

    const body = document.getElementById('detail-body');
    body.innerHTML = '';

    // 1. Hälsovarning
    if (p.healthWarning) {
        const warn = document.createElement('div');
        warn.className = 'bg-rose-50 border-2 border-rose-200 rounded-2xl p-4 space-y-2';
        warn.innerHTML = '<div class="text-xs font-extrabold uppercase tracking-wider text-rose-800">Hälsovarning</div>'
            + '<p class="text-sm font-bold text-rose-900 leading-snug">' + esc(p.healthWarning) + '</p>'
            + (p.healthLink ? '<a href="' + esc(p.healthLink) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-bold text-rose-700 underline">Sjukvårdsupplysningen 1177 ↗</a>' : '');
        body.appendChild(warn);
    }

    // 2. Huvudbild (klickbar för helskärm, ersätts ALDRIG av iNaturalist!)
    const imgCard = document.createElement('div');
    imgCard.className = 'bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm';
    const imgStage = document.createElement('div');
    imgStage.className = 'w-full h-56 bg-slate-100 flex flex-col items-center justify-center relative overflow-hidden';

    const mainSrc = getPlantMainImageSrc(p);
    if (mainSrc) {
        const im = document.createElement('img');
        im.id = 'detail-main-img';
        im.src = mainSrc;
        im.alt = p.sv;
        im.dataset.loaded = '1';
        im.className = 'w-full h-full object-cover cursor-zoom-in';
        im.onclick = function () { openPlantLightboxBySrc(p, mainSrc); };
        im.onerror = function () {
            im.dataset.loaded = '0';
            imgStage.innerHTML = LEAF_FALLBACK_SVG + '<span class="text-xs text-slate-400 mt-2">Ingen huvudbild inlagd ännu</span>';
        };
        imgStage.appendChild(im);
        const hintPill = document.createElement('span');
        hintPill.className = 'pointer-events-none absolute bottom-2 right-2 bg-slate-900/70 text-white text-[10px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-sm';
        hintPill.textContent = 'Tryck för helskärm';
        imgStage.appendChild(hintPill);
    } else {
        imgStage.innerHTML = LEAF_FALLBACK_SVG + '<span class="text-xs text-slate-400 mt-2">Ingen huvudbild inlagd ännu</span>';
    }

    // Egna extrabilder + separat iNaturalist-galleri under huvudbilden
    const galleryBox = document.createElement('div');
    galleryBox.className = 'p-3.5 bg-white border-t border-slate-100 space-y-3';
    galleryBox.innerHTML = ''
        + '<div class="space-y-2">'
        + '<div class="flex items-center justify-between gap-2">'
        + '<span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Egna bilder (visas bara här)</span>'
        + '<label class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer transition-colors">Lägg till bilder<input type="file" id="detail-extra-img-input" accept="image/*" multiple class="hidden"></label>'
        + '</div>'
        + '<div id="detail-extra-gallery"></div>'
        + '</div>'
        + '<div class="pt-3 border-t border-slate-100 space-y-1.5">'
        + '<div class="flex items-center justify-between gap-2">'
        + '<span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Fler referensfoton (iNaturalist CC0)</span>'
        + '<button type="button" id="btn-fetch-inat" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold transition-colors">Hämta foton</button>'
        + '</div>'
        + '<div id="detail-inat-gallery"></div>'
        + '</div>';

    imgCard.appendChild(imgStage);
    imgCard.appendChild(galleryBox);
    body.appendChild(imgCard);

    // 3. Snabbfakta
    const metaGrid = document.createElement('div');
    metaGrid.className = 'grid grid-cols-2 gap-2.5';
    metaGrid.innerHTML = ''
        + '<div class="bg-white rounded-2xl border border-slate-200 p-3"><div class="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Storlek</div><div class="text-sm font-bold text-slate-800 mt-0.5">' + esc(p.height) + '</div></div>'
        + '<div class="bg-white rounded-2xl border border-slate-200 p-3"><div class="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Blomning</div><div class="text-sm font-bold text-slate-800 mt-0.5">' + esc(p.bloom) + '</div></div>';
    body.appendChild(metaGrid);

    // 4. EU-status & rapportering
    const statusBox = document.createElement('div');
    statusBox.className = 'bg-white rounded-2xl border border-slate-200 p-4 space-y-2';
    const badges = buildBadgesHtml(p);
    statusBox.innerHTML = ''
        + (badges ? '<div class="flex flex-wrap gap-1.5">' + badges + '</div>' : '')
        + (p.euNote ? '<p class="text-xs font-semibold text-indigo-900 bg-indigo-50 border border-indigo-100 rounded-xl p-2.5">' + esc(p.euNote) + '</p>' : '')
        + '<div class="text-xs text-slate-600"><span class="font-bold text-slate-800">Rapporteras till: </span>' + esc(p.reportName) + '</div>'
        + (p.spreadWarning ? '<div class="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-2.5"><span class="font-bold">Spridningsrisk: </span>' + esc(p.spreadWarning) + '</div>' : '');
    body.appendChild(statusBox);

    // 5. Kännetecken
    const featBox = document.createElement('div');
    featBox.className = 'bg-white rounded-2xl border border-slate-200 p-4 space-y-2';
    featBox.innerHTML = '<div class="text-xs font-extrabold uppercase tracking-wider text-slate-400">Kännetecken</div>'
        + '<ul class="list-disc pl-4 space-y-1.5 text-sm text-slate-700">'
        + p.features.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('')
        + '</ul>';
    body.appendChild(featBox);

    // 6. Livsmiljö & Förväxlingsarter (klickbara för kopiering!)
    const envBox = document.createElement('div');
    envBox.className = 'bg-white rounded-2xl border border-slate-200 p-4 space-y-3';
    envBox.innerHTML = ''
        + '<div><div class="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-1">Livsmiljö</div><p class="text-sm text-slate-700 leading-relaxed">' + esc(p.habitat) + '</p></div>'
        + '<div class="pt-2.5 border-t border-slate-100"><div class="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-1">Förväxlingsarter</div>' + buildLookalikeHtml(p) + '</div>';
    body.appendChild(envBox);

    // Rendera befintliga extrabilder & ev. cachade iNaturalist-foton
    renderDetailExtraImages(p);
    renderDetailInatGallery(p);

    // Koppla knappar i detaljvyn
    document.getElementById('btn-fetch-inat').onclick = function () { fetchINaturalistGallery(p); };
    document.getElementById('detail-extra-img-input').onchange = function (e) {
        const files = Array.prototype.slice.call(e.target.files || []);
        if (files.length === 0) return;
        if (!Array.isArray(extraImages[p.id])) extraImages[p.id] = [];
        let done = 0;
        files.forEach(function (file) {
            compressImageFile(file, 900, 0.82, function (dataUrl) {
                extraImages[p.id].push({
                    src: dataUrl,
                    label: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') || 'Egen bild'
                });
                done++;
                if (done === files.length) {
                    saveExtraImages();
                    renderDetailExtraImages(p);
                    showToast(files.length === 1 ? 'Extrabild sparad på ' + p.sv : files.length + ' extrabilder sparade');
                }
            });
        });
        e.target.value = '';
    };

    openModal('modal-detail');
}

async function fetchINaturalistGallery(plant) {
    const wrap = document.getElementById('detail-inat-gallery');
    if (!wrap) return;
    wrap.innerHTML = '<div class="text-xs text-slate-500 animate-pulse pt-1">Hämtar CC0-foton från iNaturalist...</div>';
    try {
        const url = 'https://api.inaturalist.org/v1/observations?taxon_name=' + encodeURIComponent(plant.lat) + '&photo_license=cc0&photos=true&quality_grade=research&per_page=10&order_by=votes';
        const res = await fetch(url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const data = await res.json();
        const seen = {};
        const collected = [];

        for (const obs of (data.results || [])) {
            const photographer = (obs.user && (obs.user.name || obs.user.login)) || 'iNaturalist';
            for (const ph of (obs.photos || [])) {
                if (ph.url && String(ph.license_code || '').toLowerCase() === 'cc0') {
                    const med = ph.url.replace('/square.', '/medium.');
                    const lrg = ph.url.replace('/square.', '/large.');
                    if (seen[med]) continue;
                    seen[med] = true;
                    collected.push({ mediumUrl: med, largeUrl: lrg, photographer: photographer });
                    if (collected.length >= 6) break;
                }
            }
            if (collected.length >= 6) break;
        }
        inatPhotoCache[plant.id] = collected;
        renderDetailInatGallery(plant);
    } catch (err) {
        wrap.innerHTML = '<div class="text-xs text-amber-800 pt-1">Ingen nätkontakt – iNaturalist-foton kräver täckning.</div>';
    }
}

// ==========================================
// HÄNDELSEKOPPLINGAR
// ==========================================
document.getElementById('search-input').addEventListener('input', function (e) {
    searchQuery = e.target.value;
    document.getElementById('btn-clear-search').classList.toggle('hidden', !searchQuery);
    renderGrid();
});

document.getElementById('btn-clear-search').addEventListener('click', function () {
    searchQuery = '';
    document.getElementById('search-input').value = '';
    this.classList.add('hidden');
    renderGrid();
});

document.querySelectorAll('.filter-chip').forEach(function (btn) {
    btn.addEventListener('click', function () {
        activeFilter = btn.getAttribute('data-filter');
        updateFilterChipStyles();
        renderGrid();
    });
});

document.querySelectorAll('.color-chip').forEach(function (btn) {
    btn.addEventListener('click', function () {
        activeColor = btn.getAttribute('data-color');
        updateColorChipStyles();
        renderGrid();
    });
});

document.getElementById('btn-banner-install').addEventListener('click', function () {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then(function () {
        deferredInstallPrompt = null;
        document.getElementById('install-banner').classList.add('hidden');
    });
});

document.getElementById('btn-banner-dismiss').addEventListener('click', function () {
    document.getElementById('install-banner').classList.add('hidden');
});

// Lightbox-navigering & stängning
document.getElementById('lightbox-prev').addEventListener('click', function (e) { e.stopPropagation(); stepLightbox(-1); });
document.getElementById('lightbox-next').addEventListener('click', function (e) { e.stopPropagation(); stepLightbox(1); });
document.getElementById('modal-lightbox').addEventListener('click', function (e) {
    if (e.target.id === 'modal-lightbox' || e.target.id === 'lightbox-stage') {
        closeModal('modal-lightbox');
    }
});
document.getElementById('lightbox-stage').addEventListener('touchstart', function (e) {
    if (e.touches && e.touches[0]) lightboxState.touchStartX = e.touches[0].clientX;
}, { passive: true });
document.getElementById('lightbox-stage').addEventListener('touchend', function (e) {
    if (!e.changedTouches || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - lightboxState.touchStartX;
    if (Math.abs(dx) > 45) stepLightbox(dx < 0 ? 1 : -1);
}, { passive: true });

document.addEventListener('keydown', function (e) {
    const lb = document.getElementById('modal-lightbox');
    if (lb && !lb.classList.contains('hidden')) {
        if (e.key === 'Escape') closeModal('modal-lightbox');
        else if (e.key === 'ArrowLeft') stepLightbox(-1);
        else if (e.key === 'ArrowRight') stepLightbox(1);
    }
});

// Loggbok & GPS
document.getElementById('btn-open-log').addEventListener('click', function () { openLogModal('okand', ''); });
document.getElementById('detail-btn-log').addEventListener('click', function () {
    closeModal('modal-detail');
    openLogModal(activeDetailPlantId, '');
});
document.getElementById('btn-get-gps').addEventListener('click', captureGpsLocation);
document.getElementById('btn-clear-gps').addEventListener('click', function () {
    clearDraftGps();
    showToast('GPS-koordinater rensade');
});
document.getElementById('btn-save-log').addEventListener('click', saveFieldLog);

document.getElementById('log-photo-input').addEventListener('change', function (e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    compressImageFile(file, 900, 0.8, function (dataUrl) {
        draftLogPhoto = dataUrl;
        updateDraftPhotoPreview();
        showToast('Foto tillagt');
    });
    e.target.value = '';
});

document.getElementById('btn-log-clear-photo').addEventListener('click', function () {
    draftLogPhoto = '';
    updateDraftPhotoPreview();
});

document.getElementById('btn-copy-all-logs').addEventListener('click', function () {
    if (fieldLogs.length === 0) { showToast('Inga fynd att kopiera'); return; }
    const txt = fieldLogs.map(buildFindingShareText).join('\n\n---\n\n');
    copyTextSafe(txt, 'Alla fältfynd kopierade');
});

// Rapporteringsguide & Export
document.getElementById('btn-open-report-info').addEventListener('click', function () { openModal('modal-report'); });
document.getElementById('btn-open-mobile-pack').addEventListener('click', function () {
    renderMobileExportModal();
    openModal('modal-mobile-pack');
});
document.getElementById('btn-pick-folder').addEventListener('click', function () { document.getElementById('mobile-folder-input').click(); });
document.getElementById('mobile-folder-input').addEventListener('change', function (e) {
    matchFolderImagesForMobile(e.target.files);
    e.target.value = '';
});
document.getElementById('btn-download-netlify-zip').addEventListener('click', downloadNetlifyZipPackage);
document.getElementById('btn-download-mobile-html').addEventListener('click', function () {
    triggerBlobDownload(new Blob([buildExportedPublicHtml()], { type: 'text/html;charset=utf-8' }), 'index.html');
    showToast('index.html nedladdad');
});
document.getElementById('btn-download-manifest').addEventListener('click', function () {
    triggerBlobDownload(new Blob([buildManifestJsonString()], { type: 'application/json;charset=utf-8' }), 'manifest.json');
    showToast('manifest.json nedladdad');
});
document.getElementById('btn-download-sw').addEventListener('click', function () {
    triggerBlobDownload(new Blob([buildServiceWorkerString()], { type: 'application/javascript;charset=utf-8' }), 'sw.js');
    showToast('sw.js nedladdad');
});

// Skanner
// Mobilmeny
(function initMobileNav() {
    const toggle = document.getElementById('btn-mobile-nav');
    const panel = document.getElementById('mobile-nav-panel');
    if (!toggle || !panel) return;
    function setOpen(open) {
        if (open) {
            const badge = document.getElementById('log-count-badge');
            const count = document.getElementById('mobile-nav-log-count');
            if (badge && count) count.textContent = badge.textContent;
            const packBtn = document.getElementById('btn-open-mobile-pack');
            const packItem = document.getElementById('mobile-nav-pack-item');
            if (packItem) packItem.hidden = !packBtn || packBtn.classList.contains('hidden');
        }
        panel.hidden = !open;
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? 'Stäng meny' : 'Öppna meny');
    }
    toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        setOpen(panel.hidden);
    });
    panel.querySelectorAll('[data-mobile-nav-target]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            setOpen(false);
            const target = document.getElementById(btn.getAttribute('data-mobile-nav-target'));
            if (target) target.click();
        });
    });
    document.addEventListener('click', function (e) {
        if (!panel.hidden && !panel.contains(e.target) && e.target !== toggle) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !panel.hidden) { setOpen(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () {
        if (window.innerWidth >= 640 && !panel.hidden) setOpen(false);
    });
})();

document.getElementById('btn-open-scanner').addEventListener('click', function () {
    renderScanResults();
    openModal('modal-scanner');
});
document.getElementById('btn-close-scanner').addEventListener('click', function () {
    stopLiveCamera();
    closeModal('modal-scanner');
});
document.getElementById('scan-file-input').addEventListener('change', function (e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    stopLiveCamera();
    compressImageFile(file, 720, 0.82, function (dataUrl, canvas) {
        handleScannedCanvas(dataUrl, canvas);
    });
    e.target.value = '';
});
document.getElementById('btn-scan-camera').addEventListener('click', async function () {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast('Live-kamera kräver HTTPS – använd "Ta foto"');
        return;
    }
    try {
        liveStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        document.getElementById('scan-video').srcObject = liveStream;
        document.getElementById('scan-live-box').classList.remove('hidden');
    } catch (err) {
        showToast('Kunde inte starta live-kamera – använd "Ta foto"');
    }
});
document.getElementById('btn-scan-stop').addEventListener('click', stopLiveCamera);
document.getElementById('btn-scan-capture').addEventListener('click', function () {
    const video = document.getElementById('scan-video');
    if (!video.videoWidth) return;
    const c = document.createElement('canvas');
    const scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight));
    c.width = Math.round(video.videoWidth * scale);
    c.height = Math.round(video.videoHeight * scale);
    c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/jpeg', 0.82);
    stopLiveCamera();
    handleScannedCanvas(dataUrl, c);
});
document.getElementById('btn-scan-share').addEventListener('click', function () {
    if (!scanState.photo) return;
    openSharePhotoModal({
        title: 'Skannad växt från fält',
        photo: scanState.photo,
        note: 'Fotograferad via Fälthandboken för kontroll med kollega.'
    });
});
document.getElementById('btn-scan-save-log').addEventListener('click', function () {
    stopLiveCamera();
    closeModal('modal-scanner');
    openLogModal('okand', scanState.photo);
});
document.querySelectorAll('.trait-chip').forEach(function (btn) {
    btn.addEventListener('click', function () {
        const tr = btn.getAttribute('data-trait');
        const idx = scanState.traits.indexOf(tr);
        if (idx === -1) scanState.traits.push(tr);
        else scanState.traits.splice(idx, 1);

        const on = scanState.traits.indexOf(tr) !== -1;
        btn.className = on
            ? 'trait-chip px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 text-white border border-slate-900'
            : 'trait-chip px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200';
        renderScanResults();
    });
});

// Delegerade klick (kopiera förväxlingsarter, stäng modaler, fynd-åtgärder)
document.addEventListener('click', function (e) {
    const closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) {
        closeModal(closeBtn.getAttribute('data-close-modal'));
        return;
    }
    const copySpecies = e.target.closest('[data-copy-species]');
    if (copySpecies) {
        const q = copySpecies.getAttribute('data-copy-species');
        copyTextSafe(q, 'Kopierade "' + q + '" – redo att klistra in i Google');
        return;
    }
    const delLog = e.target.closest('[data-del-log]');
    if (delLog) {
        const id = delLog.getAttribute('data-del-log');
        if (!confirm('Radera hela fyndet? Detta går inte att ångra.')) return;
        fieldLogs = fieldLogs.filter(function (x) { return x.id !== id; });
        saveLogs();
        renderLogList();
        showToast('Fynd borttaget');
        return;
    }
    const delCoords = e.target.closest('[data-del-coords]');
    if (delCoords) {
        const item = fieldLogs.find(function (x) { return x.id === delCoords.getAttribute('data-del-coords'); });
        if (item) {
            item.coords = null;
            saveLogs();
            renderLogList();
            showToast('Koordinater borttagna från fyndet');
        }
        return;
    }
    const copyC = e.target.closest('[data-copy-coords]');
    if (copyC) {
        copyTextSafe(copyC.getAttribute('data-copy-coords'), 'Koordinater kopierade');
        return;
    }
    const sendLog = e.target.closest('[data-send-log]');
    if (sendLog) {
        const item = fieldLogs.find(function (x) { return x.id === sendLog.getAttribute('data-send-log'); });
        if (item) shareFinding(item);
        return;
    }
    const shareLog = e.target.closest('[data-share-log]');
    if (shareLog) {
        const item = fieldLogs.find(function (x) { return x.id === shareLog.getAttribute('data-share-log'); });
        if (item && item.photo) {
            openSharePhotoModal({
                title: item.plantName,
                latin: item.plantLatin,
                healthWarning: item.healthWarning,
                photo: item.photo,
                note: item.note,
                coords: item.coords,
                createdAt: item.createdAt
            });
        }
        return;
    }
    const openScan = e.target.closest('[data-open-from-scan]');
    if (openScan) {
        stopLiveCamera();
        closeModal('modal-scanner');
        openPlantDetail(openScan.getAttribute('data-open-from-scan'));
    }
});

document.addEventListener('change', function (e) {
    const rowUp = e.target.getAttribute && e.target.getAttribute('data-mobile-row-upload');
    if (rowUp) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        compressImageFile(file, 720, 0.8, function (dataUrl) {
            customImages[rowUp] = dataUrl;
            saveCustomImages();
            renderGrid();
            renderMobileExportModal();
            showToast('Huvudbild inbakad');
        });
    }
});

// ==========================================
// STARTA APPEN
// ==========================================
loadEmbeddedData();
loadLocalState();
initPwaAndBanner();
updateLogBadge();
updateFilterChipStyles();
updateColorChipStyles();
renderGrid();
