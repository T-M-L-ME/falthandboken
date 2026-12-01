'use strict';

// ==========================================
// NETLIFY PWA-EXPORT (ZIP + MANIFEST + SW)
// ==========================================
function buildManifestJsonString() {
    return JSON.stringify({
        name: 'Fälthandbok – Invasiva växter',
        short_name: 'Fälthandbok',
        description: 'Sökbar fälthandbok för 20 invasiva växter i Sverige med varningar, GPS och rapportering.',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait-primary',
        background_color: '#F6F4EE',
        theme_color: '#2F6652',
        icons: [
            { src: './icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
            { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
    }, null, 2);
}

function buildServiceWorkerString() {
    return [
        "const CACHE_NAME = 'falthandbok-v2';",
        "const CORE_ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './css/nordic-theme.css', './css/app.css', './js/plants-data.js', './js/embedded-images.js', './js/theme.js', './js/logbook.js', './js/scanner.js', './js/pwa-export.js', './js/app.js'];",
        "",
        "self.addEventListener('install', function (event) {",
        "  event.waitUntil(",
        "    caches.open(CACHE_NAME).then(function (cache) {",
        "      return cache.addAll(CORE_ASSETS);",
        "    }).then(function () { return self.skipWaiting(); })",
        "  );",
        "});",
        "",
        "self.addEventListener('activate', function (event) {",
        "  event.waitUntil(",
        "    caches.keys().then(function (keys) {",
        "      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));",
        "    }).then(function () { return self.clients.claim(); })",
        "  );",
        "});",
        "",
        "self.addEventListener('fetch', function (event) {",
        "  const req = event.request;",
        "  if (req.method !== 'GET') return;",
        "  if (req.url.indexOf('api.inaturalist.org') !== -1) return;",
        "",
        "  if (req.mode === 'navigate') {",
        "    event.respondWith(",
        "      fetch(req).then(function (res) {",
        "        const copy = res.clone();",
        "        caches.open(CACHE_NAME).then(function (c) { c.put('./index.html', copy); });",
        "        return res;",
        "      }).catch(function () {",
        "        return caches.match('./index.html') || caches.match('./');",
        "      })",
        "    );",
        "    return;",
        "  }",
        "",
        "  event.respondWith(",
        "    caches.match(req).then(function (cached) {",
        "      if (cached) return cached;",
        "      return fetch(req).then(function (res) {",
        "        if (res && (res.status === 200 || res.type === 'opaque')) {",
        "          const copy = res.clone();",
        "          caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });",
        "        }",
        "        return res;",
        "      });",
        "    })",
        "  );",
        "});"
    ].join('\n');
}

function buildExportedPublicHtml() {
    const mergedMain = getMergedMainImages();
    const mergedExtra = getMergedExtraImagesMap();
    const clone = document.documentElement.cloneNode(true);

    // Markera som publik version (döljer admin-knappen för kollegor)
    clone.setAttribute('data-public-release', '1');

    // Stäng öppna modaler i klonen
    clone.querySelectorAll('#modal-detail, #modal-lightbox, #modal-log, #modal-share-photo, #modal-scanner, #modal-report, #modal-mobile-pack').forEach(function (m) {
        m.classList.add('hidden');
        m.classList.remove('flex');
    });
    const banner = clone.querySelector('#install-banner');
    if (banner) banner.classList.add('hidden');
    const grid = clone.querySelector('#plants-grid');
    if (grid) grid.innerHTML = '';

    // Rensa runtime-genererade Tailwind/PWA-taggar
    clone.querySelectorAll('head style').forEach(function (st) {
        if (st.id !== 'app-styles') st.remove();
    });
    clone.querySelectorAll('[data-runtime-pwa="1"]').forEach(function (el) { el.remove(); });

    // Lägg in statiska PWA-länkar för Netlify
    const head = clone.querySelector('head');
    if (head) {
        const addLink = function (rel, href, extra) {
            if (head.querySelector('link[rel="' + rel + '"][href="' + href + '"]')) return;
            const l = document.createElement('link');
            l.rel = rel;
            l.href = href;
            if (extra) Object.keys(extra).forEach(function (k) { l.setAttribute(k, extra[k]); });
            head.appendChild(l);
        };
        addLink('manifest', './manifest.json');
        addLink('icon', './icon-192.png', { type: 'image/png' });
        addLink('apple-touch-icon', './icon-192.png');
    }

    const embMainNode = clone.querySelector('#embedded-plant-images');
    if (embMainNode) embMainNode.textContent = JSON.stringify(mergedMain).replace(/</g, '\\u003c');
    const embExtraNode = clone.querySelector('#embedded-extra-images');
    if (embExtraNode) embExtraNode.textContent = JSON.stringify(mergedExtra).replace(/</g, '\\u003c');

    return '<!DOCTYPE html>\n' + clone.outerHTML;
}

// Enkel, standardkompatibel ZIP-skapare (PKZIP STORE, utan externa beroenden)
function crc32Bytes(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
        crc ^= bytes[i];
        for (let j = 0; j < 8; j++) {
            crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
        }
    }
    return (crc ^ 0xffffffff) >>> 0;
}

function createZipBlob(files) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    files.forEach(function (f) {
        const nameBytes = enc.encode(f.name);
        const dataBytes = (f.data instanceof Uint8Array) ? f.data : enc.encode(String(f.data));
        const crc = crc32Bytes(dataBytes);

        const lh = new ArrayBuffer(30 + nameBytes.length);
        const lv = new DataView(lh);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0x0800, true);
        lv.setUint16(8, 0, true);
        lv.setUint16(10, 0, true);
        lv.setUint16(12, 0, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, dataBytes.length, true);
        lv.setUint32(22, dataBytes.length, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        new Uint8Array(lh, 30).set(nameBytes);

        localParts.push(new Uint8Array(lh), dataBytes);

        const ch = new ArrayBuffer(46 + nameBytes.length);
        const cv = new DataView(ch);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, 0, true);
        cv.setUint16(12, 0, true);
        cv.setUint16(14, 0, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, dataBytes.length, true);
        cv.setUint32(24, dataBytes.length, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        new Uint8Array(ch, 46).set(nameBytes);
        centralParts.push(new Uint8Array(ch));

        offset += 30 + nameBytes.length + dataBytes.length;
    });

    let cdSize = 0;
    centralParts.forEach(function (p) { cdSize += p.length; });

    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob(localParts.concat(centralParts, [new Uint8Array(eocd)]), { type: 'application/zip' });
}

function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
}

function downloadNetlifyZipPackage() {
    const html = buildExportedPublicHtml();
    const manifest = buildManifestJsonString();
    const sw = buildServiceWorkerString();
    const icon192 = dataUrlToUint8Array(createAppIconDataUrl(192));
    const icon512 = dataUrlToUint8Array(createAppIconDataUrl(512));

    const zipBlob = createZipBlob([
        { name: 'index.html', data: html },
        { name: 'manifest.json', data: manifest },
        { name: 'sw.js', data: sw },
        { name: 'icon-192.png', data: icon192 },
        { name: 'icon-512.png', data: icon512 }
    ]);
    triggerBlobDownload(zipBlob, 'falthandbok_netlify.zip');
    showToast('Netlify-paket (.zip) nedladdat');
}

function renderMobileExportModal() {
    const merged = getMergedMainImages();
    const readyCount = Object.keys(merged).length;
    document.getElementById('mobile-img-status').textContent = readyCount + ' av ' + PLANTS.length + ' växter har inbakad huvudbild';

    const listEl = document.getElementById('mobile-img-list');
    listEl.innerHTML = '';
    PLANTS.forEach(function (p) {
        const hasEmb = !!merged[p.id];
        const extraCount = getPlantExtraImages(p.id).length;
        const row = document.createElement('div');
        row.className = 'p-2.5 flex items-center justify-between gap-2.5 bg-white/80';
        row.innerHTML = ''
            + '<div class="flex items-center gap-2.5 min-w-0">'
            + '<div class="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center">'
            + (hasEmb ? '<img src="' + esc(merged[p.id]) + '" class="w-full h-full object-cover">' : LEAF_FALLBACK_SVG)
            + '</div>'
            + '<div class="min-w-0"><div class="text-xs font-bold text-slate-800 truncate">' + esc(p.sv) + '</div>'
            + '<div class="text-[10px] ' + (hasEmb ? 'text-emerald-700 font-semibold' : 'text-slate-400') + '">' + (hasEmb ? 'Inbakad' : 'Saknar inbakad bild') + (extraCount > 0 ? ' • +' + extraCount + ' extra' : '') + '</div></div>'
            + '</div>'
            + '<label class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer shrink-0">' + (hasEmb ? 'Byt' : 'Välj') + '<input type="file" accept="image/*" class="hidden" data-mobile-row-upload="' + esc(p.id) + '"></label>';
        listEl.appendChild(row);
    });
}

function matchFolderImagesForMobile(fileList) {
    const files = Array.prototype.slice.call(fileList || []).filter(function (f) {
        return /^image\//i.test(f.type) || /\.(jpe?g|png|webp|gif)$/i.test(f.name);
    });
    if (files.length === 0) {
        showToast('Hittade inga bildfiler i mappen');
        return;
    }

    const pairs = [];
    PLANTS.forEach(function (p) {
        const keys = [normalizeKey(p.sv), normalizeKey(p.id), normalizeKey(p.lat), normalizeKey(p.image.split('/').pop())];
        const match = files.find(function (f) {
            const fk = normalizeKey(f.name);
            return keys.some(function (k) { return k && (fk === k || fk.indexOf(k) !== -1 || k.indexOf(fk) !== -1); });
        });
        if (match) pairs.push({ plant: p, file: match });
    });

    if (pairs.length === 0) {
        showToast('Inga filnamn matchade – välj manuellt på raderna');
        return;
    }

    showToast('Komprimerar ' + pairs.length + ' bilder...');
    let idx = 0;
    function next() {
        if (idx >= pairs.length) {
            saveCustomImages();
            renderGrid();
            renderMobileExportModal();
            showToast(pairs.length + ' huvudbilder inbakade');
            return;
        }
        const cur = pairs[idx++];
        compressImageFile(cur.file, 720, 0.8, function (dataUrl) {
            customImages[cur.plant.id] = dataUrl;
            next();
        });
    }
    next();
}
