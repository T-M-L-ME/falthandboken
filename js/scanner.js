'use strict';

// ==========================================
// KAMERASKANNER (Offline-färganalys + kännetecken)
// ==========================================
function stopLiveCamera() {
    if (liveStream) {
        liveStream.getTracks().forEach(function (t) { t.stop(); });
        liveStream = null;
    }
    document.getElementById('scan-live-box').classList.add('hidden');
}

function analyzeCanvasColors(canvas) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const data = ctx.getImageData(0, 0, w, h).data;
    const buckets = { gul: 0, rosa: 0, bla: 0, vit: 0, gron: 0 };
    let total = 0;

    for (let y = 0; y < h; y += 3) {
        for (let x = 0; x < w; x += 3) {
            const i = (y * w + x) * 4;
            const r = data[i], g = data[i + 1], b = data[i + 2];
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            const delta = max - min;
            const lum = (r + g + b) / 3;
            const inCenter = (x > w * 0.2 && x < w * 0.8 && y > h * 0.2 && y < h * 0.8);
            const weight = inCenter ? 2 : 1;
            total += weight;

            if (lum > 205 && delta < 38) {
                buckets.vit += weight;
            } else if (delta > 28) {
                let hue = 0;
                if (max === r) hue = ((g - b) / delta) % 6;
                else if (max === g) hue = (b - r) / delta + 2;
                else hue = (r - g) / delta + 4;
                hue = Math.round(hue * 60);
                if (hue < 0) hue += 360;

                if (hue >= 38 && hue <= 72 && lum > 95) buckets.gul += weight;
                else if (hue >= 73 && hue <= 165) buckets.gron += weight;
                else if (hue >= 195 && hue <= 280) buckets.bla += weight;
                else if (hue >= 281 || hue <= 20) buckets.rosa += weight;
            }
        }
    }

    const ratios = {};
    Object.keys(buckets).forEach(function (k) {
        ratios[k] = total > 0 ? buckets[k] / total : 0;
    });
    return ratios;
}

function renderScanResults() {
    const container = document.getElementById('scan-results');
    const profile = scanState.colorProfile;
    const traits = scanState.traits;

    if (!profile && traits.length === 0) {
        container.innerHTML = '<div class="text-center py-6 text-xs text-slate-400">Ta ett foto eller välj kännetecken ovan för att få förslag.</div>';
        return;
    }

    const summaryEl = document.getElementById('scan-color-summary');
    if (profile) {
        const labels = [
            { k: 'gul',  t: 'Gult',       cls: 'bg-amber-50 text-amber-900 border-amber-200' },
            { k: 'rosa', t: 'Rosa / Rött', cls: 'bg-rose-50 text-rose-900 border-rose-200' },
            { k: 'bla',  t: 'Blått / Lila', cls: 'bg-indigo-50 text-indigo-900 border-indigo-200' },
            { k: 'vit',  t: 'Vitt',       cls: 'bg-white text-slate-800 border-slate-300' },
            { k: 'gron', t: 'Grönt',      cls: 'bg-emerald-50 text-emerald-900 border-emerald-200' }
        ];
        const detected = labels.filter(function (x) { return profile[x.k] > 0.04; });
        summaryEl.innerHTML = '<span class="font-bold text-slate-500">Färger i bilden:</span>'
            + (detected.length
                ? detected.map(function (x) { return '<span class="px-2 py-0.5 rounded-full border font-semibold ' + x.cls + '">' + x.t + '</span>'; }).join('')
                : '<span class="text-slate-400">Neutrala toner</span>');
    }

    const scored = PLANTS.map(function (p) {
        let score = 0;
        if (profile) {
            ['gul', 'rosa', 'bla', 'vit'].forEach(function (c) {
                if (profile[c] > 0.035 && p.colors.indexOf(c) !== -1) {
                    score += Math.min(40, Math.round(profile[c] * 180) + 14);
                }
            });
            if (profile.gron > 0.25 && p.colors.indexOf('gron') !== -1) {
                score += 16;
            }
        }
        traits.forEach(function (tr) {
            if (p.traits.indexOf(tr) !== -1) score += 28;
            else score -= 8;
        });
        return { plant: p, score: score };
    }).sort(function (a, b) { return b.score - a.score; }).slice(0, 5);

    container.innerHTML = '<div class="text-xs font-extrabold text-slate-700 uppercase tracking-wider px-1">Liknar mest i fälthandboken</div>';
    scored.forEach(function (row) {
        const p = row.plant;
        const card = document.createElement('div');
        card.className = 'bg-white rounded-2xl border ' + (p.healthWarning ? 'border-rose-200' : 'border-slate-200') + ' p-3 flex items-center gap-3 shadow-sm';
        const src = getPlantMainImageSrc(p);
        const thumbWrap = document.createElement('div');
        thumbWrap.className = 'w-14 h-14 rounded-xl bg-slate-100 border border-slate-200 shrink-0 overflow-hidden flex items-center justify-center';
        if (src) {
            const im = document.createElement('img');
            im.src = src;
            im.className = 'w-full h-full object-cover';
            im.onerror = function () { thumbWrap.innerHTML = LEAF_FALLBACK_SVG; };
            thumbWrap.appendChild(im);
        } else {
            thumbWrap.innerHTML = LEAF_FALLBACK_SVG;
        }

        const mid = document.createElement('div');
        mid.className = 'min-w-0 flex-1';
        mid.innerHTML = '<div class="flex items-center gap-1.5"><span class="text-sm font-extrabold text-slate-800 truncate">' + esc(p.sv) + '</span>' + (p.healthWarning ? '<span class="text-[9px] font-extrabold text-rose-800 bg-rose-100 border border-rose-200 px-1.5 py-0.5 rounded-full">VARNING</span>' : '') + '</div>'
            + '<div class="text-[11px] italic text-slate-500 truncate">' + esc(p.lat) + '</div>';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-open-from-scan', p.id);
        btn.className = 'btn-secondary text-xs py-2 px-3 shrink-0';
        btn.textContent = 'Jämför →';

        card.appendChild(thumbWrap);
        card.appendChild(mid);
        card.appendChild(btn);
        container.appendChild(card);
    });
}

function handleScannedCanvas(dataUrl, canvas) {
    scanState.photo = dataUrl;
    scanState.colorProfile = analyzeCanvasColors(canvas);
    document.getElementById('scan-preview-img').src = dataUrl;
    document.getElementById('scan-preview-box').classList.remove('hidden');
    renderScanResults();
}
