'use strict';

// ==========================================
// FÄLTFYND: GPS, FOTO, KOLLEGAVISNING & DELA
// ==========================================
function updateLogBadge() {
    const count = fieldLogs.length;
    const desktopBadge = document.getElementById('log-count-badge');
    if (desktopBadge) desktopBadge.textContent = count;
    const mobileListBadge = document.getElementById('mobile-nav-log-count');
    if (mobileListBadge) mobileListBadge.textContent = count;
    const mobileBtnBadge = document.getElementById('mobile-nav-badge');
    if (mobileBtnBadge) {
        mobileBtnBadge.textContent = count > 99 ? '99+' : String(count);
        mobileBtnBadge.classList.toggle('hidden', count === 0);
    }
}

function mapUrlForCoords(lat, lng) {
    return 'https://www.google.com/maps?q=' + encodeURIComponent(lat + ',' + lng);
}

function buildFindingShareText(item) {
    const lines = [
        'Fältfynd: ' + item.plantName + (item.plantLatin ? ' (' + item.plantLatin + ')' : ''),
        'Tid: ' + (item.createdAt || new Date().toLocaleString('sv-SE'))
    ];
    if (item.healthWarning) lines.push('VARNING: ' + item.healthWarning);
    if (item.note) lines.push('Anteckning: ' + item.note);
    if (item.coords) {
        lines.push('GPS: ' + item.coords.lat + ', ' + item.coords.lng);
        lines.push('Karta: ' + mapUrlForCoords(item.coords.lat, item.coords.lng));
    }
    if (item.reportName) lines.push('Rapporteras till: ' + item.reportName);
    return lines.join('\n');
}

async function shareFinding(item) {
    const text = buildFindingShareText(item);
    if (navigator.share) {
        try {
            if (item.photo && item.photo.indexOf('data:image/') === 0) {
                const bytes = dataUrlToUint8Array(item.photo);
                const file = new File([bytes], 'faltfynd.jpg', { type: 'image/jpeg' });
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                    await navigator.share({ title: 'Fältfynd: ' + item.plantName, text: text, files: [file] });
                    return;
                }
            }
            await navigator.share({ title: 'Fältfynd: ' + item.plantName, text: text });
            return;
        } catch (e) {
            if (e && e.name === 'AbortError') return;
        }
    }
    copyTextSafe(text, 'Fyndtext kopierad – klistra in i SMS eller mejl');
}

function populateLogPlantSelect(selectedId) {
    const sel = document.getElementById('log-plant-select');
    sel.innerHTML = '<option value="okand">Okänd / misstänkt invasiv växt</option>'
        + PLANTS.map(function (p) {
            return '<option value="' + esc(p.id) + '">' + esc(p.sv + ' (' + p.lat + ')') + '</option>';
        }).join('');
    if (selectedId) sel.value = selectedId;
}

function openLogModal(prefillPlantId, prefillPhoto) {
    populateLogPlantSelect(prefillPlantId || 'okand');
    clearDraftGps();
    draftLogPhoto = prefillPhoto || '';
    document.getElementById('log-note-input').value = '';
    updateDraftPhotoPreview();
    renderLogList();
    openModal('modal-log');
}

function updateDraftPhotoPreview() {
    const box = document.getElementById('log-photo-preview');
    const clr = document.getElementById('btn-log-clear-photo');
    if (draftLogPhoto) {
        box.innerHTML = '<img src="' + esc(draftLogPhoto) + '" alt="Förhandsvisning" class="max-h-44 w-full object-contain">';
        box.classList.remove('hidden');
        clr.classList.remove('hidden');
    } else {
        box.innerHTML = '';
        box.classList.add('hidden');
        clr.classList.add('hidden');
    }
}

let gpsRequestId = 0;

function clearDraftGps() {
    gpsRequestId++; // ignorera eventuellt pågående GPS-svar
    draftLogCoords = null;
    document.getElementById('log-gps-status').textContent = 'Inga koordinater markerade ännu.';
}

function captureGpsLocation() {
    const statusEl = document.getElementById('log-gps-status');
    const reqId = ++gpsRequestId;
    if (!navigator.geolocation) {
        statusEl.textContent = 'GPS stöds inte i denna webbläsare.';
        return;
    }
    statusEl.textContent = 'Hämtar din GPS-position...';
    navigator.geolocation.getCurrentPosition(
        function (pos) {
            if (reqId !== gpsRequestId) return;
            const lat = Number(pos.coords.latitude.toFixed(6));
            const lng = Number(pos.coords.longitude.toFixed(6));
            const acc = Math.round(pos.coords.accuracy || 0);
            draftLogCoords = { lat: lat, lng: lng, accuracy: acc };
            statusEl.innerHTML = '<span class="text-emerald-700 font-bold">' + lat + ', ' + lng + '</span> (±' + acc + ' m) • <a href="' + mapUrlForCoords(lat, lng) + '" target="_blank" rel="noopener noreferrer" class="underline text-slate-700">Karta ↗</a>';
            showToast('GPS-koordinater markerade');
        },
        function () {
            if (reqId !== gpsRequestId) return;
            statusEl.textContent = 'Kunde inte hämta GPS (kontrollera platsbehörighet).';
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 10000 }
    );
}

function saveFieldLog() {
    const pid = document.getElementById('log-plant-select').value;
    const plant = PLANTS.find(function (p) { return p.id === pid; });
    const note = document.getElementById('log-note-input').value.trim();

    const entry = {
        id: 'log_' + Date.now(),
        plantId: pid,
        plantName: plant ? plant.sv : 'Okänd misstänkt växt',
        plantLatin: plant ? plant.lat : '',
        healthWarning: plant ? plant.healthWarning : '',
        reportName: plant ? plant.reportName : 'invasivaarter.nu',
        reportUrl: plant ? plant.reportUrl : 'https://www.invasivaarter.nu/',
        coords: draftLogCoords,
        photo: draftLogPhoto,
        note: note,
        createdAt: new Date().toLocaleString('sv-SE', { dateStyle: 'short', timeStyle: 'short' })
    };

    fieldLogs.unshift(entry);
    saveLogs();
    clearDraftGps();
    draftLogPhoto = '';
    document.getElementById('log-note-input').value = '';
    updateDraftPhotoPreview();
    renderLogList();
    showToast('Fältfynd sparat i mobilen');
}

function openSharePhotoModal(data) {
    document.getElementById('share-photo-title').textContent = data.title || 'Fältfoto';
    const body = document.getElementById('share-photo-body');
    const coordsHtml = data.coords
        ? '<div class="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center justify-between gap-2 text-xs"><span class="font-mono-tech text-slate-700">' + data.coords.lat + ', ' + data.coords.lng + '</span><a href="' + mapUrlForCoords(data.coords.lat, data.coords.lng) + '" target="_blank" rel="noopener noreferrer" class="font-bold text-slate-900 underline">Karta ↗</a></div>'
        : '';

    body.innerHTML = ''
        + (data.healthWarning ? '<div class="bg-rose-100 border-2 border-rose-300 text-rose-900 rounded-2xl p-3 text-xs font-extrabold">HÄLSOVARNING: ' + esc(data.healthWarning) + '</div>' : '')
        + '<div class="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">'
        + '<img src="' + esc(data.photo) + '" alt="' + esc(data.title || 'Foto') + '" class="w-full max-h-[50vh] object-contain">'
        + '</div>'
        + (data.latin ? '<div class="text-xs italic text-slate-500 text-center">' + esc(data.latin) + '</div>' : '')
        + (data.note ? '<div class="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-700">' + esc(data.note) + '</div>' : '')
        + coordsHtml
        + '<div class="grid grid-cols-2 gap-2">'
        + '<button type="button" id="btn-modal-native-share" class="btn-clean text-xs py-3">Skicka fynd</button>'
        + '<a href="' + esc(data.photo) + '" download="faltfynd.jpg" class="btn-secondary text-xs py-3">Spara foto</a>'
        + '</div>';

    document.getElementById('btn-modal-native-share').onclick = function () {
        shareFinding({
            plantName: data.title || 'Fältfynd',
            plantLatin: data.latin || '',
            healthWarning: data.healthWarning || '',
            note: data.note || '',
            coords: data.coords || null,
            photo: data.photo || '',
            createdAt: data.createdAt || new Date().toLocaleString('sv-SE', { dateStyle: 'short', timeStyle: 'short' })
        });
    };

    openModal('modal-share-photo');
}

function renderLogList() {
    const container = document.getElementById('log-list');
    if (fieldLogs.length === 0) {
        container.innerHTML = '<div class="bg-white rounded-2xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">Inga sparade fältfynd ännu.</div>';
        return;
    }

    container.innerHTML = '';
    fieldLogs.forEach(function (item) {
        const card = document.createElement('div');
        card.className = 'bg-white rounded-2xl border border-slate-200 p-3.5 space-y-2.5 shadow-sm';

        const coordsLine = item.coords
            ? '<div class="flex flex-wrap items-center gap-2 text-[11px] font-mono-tech text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">'
              + '<span>' + item.coords.lat + ', ' + item.coords.lng + '</span>'
              + '<button type="button" data-copy-coords="' + item.coords.lat + ', ' + item.coords.lng + '" class="font-sans font-bold text-slate-800 hover:underline">Kopiera</button>'
              + '<a href="' + mapUrlForCoords(item.coords.lat, item.coords.lng) + '" target="_blank" rel="noopener noreferrer" class="font-sans font-bold text-slate-800 hover:underline">Karta ↗</a>'
              + '<button type="button" data-del-coords="' + esc(item.id) + '" class="font-sans font-bold text-rose-600 hover:underline ml-auto">Ta bort</button>'
              + '</div>'
            : '';

        card.innerHTML = ''
            + '<div class="flex items-start justify-between gap-2">'
            + '<div><div class="text-sm font-extrabold text-slate-800">' + esc(item.plantName) + '</div><div class="text-[11px] text-slate-400">' + esc(item.createdAt) + ' • ' + esc(item.reportName) + '</div></div>'
            + '<button type="button" data-del-log="' + esc(item.id) + '" class="shrink-0 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold active:scale-95 transition-all">Radera fynd</button>'
            + '</div>'
            + (item.note ? '<p class="text-xs text-slate-700">' + esc(item.note) + '</p>' : '')
            + coordsLine
            + '<div class="flex items-center gap-2 pt-1">'
            + (item.photo ? '<img src="' + esc(item.photo) + '" class="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"><button type="button" data-share-log="' + esc(item.id) + '" class="btn-secondary text-xs py-2 flex-1">Visa för kollega</button>' : '')
            + '<button type="button" data-send-log="' + esc(item.id) + '" class="btn-clean text-xs py-2 ' + (item.photo ? 'px-3.5' : 'flex-1') + '">Skicka fynd</button>'
            + '</div>';

        container.appendChild(card);
    });
}
