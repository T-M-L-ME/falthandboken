'use strict';

// ==========================================
// FRISTÅENDE PWA-EXPORT (ZIP + MANIFEST + SW)
// Slår ihop lokala CSS- och JS-filer samt inbakade bilder
// till en helt fristående index.html för Netlify / delning.
// ==========================================
function buildManifestJsonString() {
    return JSON.stringify({
        name: 'Fälthandbok – Invasiva växter',
        short_name: 'Fälthandbok',
        description: 'Sökbar fälthandbok för ' + PLANTS.length + ' invasiva växter i Sverige med varningar, GPS och rapportering.',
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
    // Fristående export: all CSS, JS och alla bilder ligger inuti index.html
    return [
        "const CACHE_NAME = 'falthandbok-standalone-v3';",
        "const CORE_ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];",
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

function isLocalAssetUrl(url) {
    if (!url) return false;
    const trimmed = String(url).trim();
    if (!trimmed) return false;
    if (/^(?:https?:|\/\/|data:|blob:)/i.test(trimmed)) return false;
    return true;
}

async function fetchLocalTextAsset(url) {
    let res;
    try {
        res = await fetch(url, { cache: 'no-store' });
    } catch (e) {
        res = await fetch(url);
    }
    if (!res || !res.ok) {
        throw new Error('Kunde inte läsa ' + url + ' (status ' + (res ? res.status : 'nätverksfel') + ')');
    }
    return await res.text();
}

function stripLeadingUseStrict(code) {
    return String(code || '').replace(/^\s*(['"])use strict\1;\s*/i, '');
}

async function buildExportedPublicHtml() {
    const mergedMain = getMergedMainImages();
    const mergedExtra = getMergedExtraImagesMap();
    const clone = document.documentElement.cloneNode(true);

    // Markera som publik version (döljer admin-knappen för kollegor)
    clone.setAttribute('data-public-release', '1');
    // Låt mottagarens eget systemtema/val gälla vid start
    clone.removeAttribute('data-theme');
    clone.removeAttribute('data-dyslexia');
    clone.removeAttribute('data-text-size');
    clone.classList.remove('is-scroll-locked');
    const cloneBody = clone.querySelector('body');
    if (cloneBody) {
        cloneBody.classList.remove('is-scroll-locked');
        cloneBody.style.paddingRight = '';
    }

    // Stäng öppna modaler och rensa dynamiskt innehåll i klonen
    clone.querySelectorAll('#modal-detail, #modal-lightbox, #modal-log, #modal-share-photo, #modal-scanner, #modal-report, #modal-mobile-pack, #modal-settings').forEach(function (m) {
        m.classList.add('hidden');
        m.classList.remove('flex');
    });
    const banner = clone.querySelector('#install-banner');
    if (banner) banner.classList.add('hidden');
    ['#plants-grid', '#mobile-img-list', '#detail-body', '#log-list', '#scan-results', '#share-photo-body'].forEach(function (sel) {
        const node = clone.querySelector(sel);
        if (node) node.innerHTML = '';
    });

    // Rensa runtime-genererade Tailwind/PWA-taggar
    clone.querySelectorAll('head style').forEach(function (st) {
        if (st.id !== 'app-styles') st.remove();
    });
    clone.querySelectorAll('[data-runtime-pwa="1"]').forEach(function (el) { el.remove(); });

    const head = clone.querySelector('head');

    // 1. Slå ihop alla lokala CSS-filer (<link rel="stylesheet" href="./...">) till <style id="app-styles">
    const localCssLinks = Array.prototype.slice.call(
        clone.querySelectorAll('head link[rel="stylesheet"]')
    ).filter(function (link) {
        return isLocalAssetUrl(link.getAttribute('href'));
    });

    if (localCssLinks.length > 0 && head) {
        const cssParts = [];
        for (let i = 0; i < localCssLinks.length; i++) {
            const href = localCssLinks[i].getAttribute('href');
            const cssText = await fetchLocalTextAsset(href);
            cssParts.push('/* === ' + href + ' === */\n' + cssText.trim());
        }
        const safeStyleRe = new RegExp('<' + '/style', 'gi');
        const combinedCss = cssParts.join('\n\n').replace(safeStyleRe, '<' + '\\/style');

        let styleTag = clone.querySelector('head style#app-styles');
        if (!styleTag) {
            styleTag = document.createElement('style');
            styleTag.id = 'app-styles';
            head.insertBefore(styleTag, localCssLinks[0]);
        }
        styleTag.textContent = (styleTag.textContent ? styleTag.textContent + '\n\n' : '') + combinedCss;
        localCssLinks.forEach(function (link) { link.remove(); });
    }

    // 2. Lägg in statiska PWA-länkar för Netlify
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

    // 3. Baka in alla huvudbilder och extrabilder (inkl. nytillagda växter) i JSON-taggarna
    const embMainNode = clone.querySelector('#embedded-plant-images');
    if (embMainNode) embMainNode.textContent = JSON.stringify(mergedMain).replace(/</g, '\\u003c');
    const embExtraNode = clone.querySelector('#embedded-extra-images');
    if (embExtraNode) embExtraNode.textContent = JSON.stringify(mergedExtra).replace(/</g, '\\u003c');

    // 4. Slå ihop alla lokala JS-filer (<script src="./...">) till en enda inline <script>
    //    (hoppar över embedded-images.js eftersom alla bilder redan bakats in i #embedded-plant-images)
    const localScripts = Array.prototype.slice.call(
        clone.querySelectorAll('script[src]')
    ).filter(function (sc) {
        return isLocalAssetUrl(sc.getAttribute('src'));
    });

    if (localScripts.length > 0) {
        const jsParts = [];
        for (let i = 0; i < localScripts.length; i++) {
            const src = localScripts[i].getAttribute('src');
            if (/embedded-images\.js(?:\?|$)/i.test(src)) {
                continue;
            }
            const jsText = await fetchLocalTextAsset(src);
            jsParts.push('// === ' + src + ' ===\n' + stripLeadingUseStrict(jsText).trim());
        }

        const safeScriptRe = new RegExp('<' + '/script', 'gi');
        const bundledCode = '(function () {\n\'use strict\';\n\n'
            + jsParts.join('\n\n').replace(safeScriptRe, '<' + '\\/script')
            + '\n})();';

        const inlineScript = document.createElement('script');
        inlineScript.id = 'app-bundle';
        inlineScript.textContent = bundledCode;

        const firstLocalScript = localScripts[0];
        firstLocalScript.parentNode.insertBefore(inlineScript, firstLocalScript);
        localScripts.forEach(function (sc) { sc.remove(); });
    }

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

function handleExportError(err) {
    if (location.protocol === 'file:') {
        alert(
            'Webbläsaren blockerar läsning av externa CSS- och JS-filer när index.html öppnas direkt från hårddisken (file://).\n\n'
            + 'Öppna projektet via GitHub Pages / Netlify med ?admin=1 eller via en lokal webbserver (t.ex. tillägget Live Server i VS Code) så slås allt ihop automatiskt till en fristående fil.'
        );
        showToast('Öppna via lokal server eller HTTPS (?admin=1) för fristående export');
        return;
    }
    showToast('Exporten misslyckades: ' + (err && err.message ? err.message : 'okänt fel'));
}

async function downloadNetlifyZipPackage() {
    const btn = document.getElementById('btn-download-netlify-zip');
    const prevText = btn ? btn.textContent : '';
    try {
        if (btn) {
            btn.disabled = true;
            btn.textContent = 'Slår ihop filer och bilder...';
        }
        const html = await buildExportedPublicHtml();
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
        showToast('Fristående Netlify-paket (.zip) nedladdat');
    } catch (err) {
        handleExportError(err);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.textContent = prevText;
        }
    }
}

async function downloadStandaloneHtmlFile() {
    const btn = document.getElementById('btn-download-mobile-html');
    const prevText = btn ? btn.textContent : '';
    try {
        if (btn) {
            btn.disabled = true;
            btn.textContent = 'Slår ihop...';
        }
        const html = await buildExportedPublicHtml();
        triggerBlobDownload(new Blob([html], { type: 'text/html;charset=utf-8' }), 'index.html');
        showToast('Fristående index.html nedladdad');
    } catch (err) {
        handleExportError(err);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.textContent = prevText;
        }
    }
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
