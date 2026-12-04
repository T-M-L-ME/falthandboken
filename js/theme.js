(function () {
    'use strict';

    const THEME_KEY = 'falthandbok-nordic-theme';
    const COLS_KEY = 'falthandbok-nordic-cols';
    const DYSLEXIA_KEY = 'falthandbok-nordic-dyslexia';
    const TEXT_SIZE_KEY = 'falthandbok-nordic-text-size';

    const root = document.documentElement;
    const btnTheme = document.getElementById('btn-toggle-theme');
    const metaTheme = document.getElementById('meta-theme-color');

    const SUN_SVG = '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
    const MOON_SVG = '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

    function applyTheme(theme) {
        const isDark = theme === 'dark';
        root.setAttribute('data-theme', isDark ? 'dark' : 'light');
        if (btnTheme) {
            btnTheme.innerHTML = isDark ? SUN_SVG : MOON_SVG;
            btnTheme.setAttribute('aria-pressed', String(isDark));
            btnTheme.title = isDark ? 'Byt till ljust pappersläge' : 'Byt till mörkt skifferläge';
        }
        if (metaTheme) {
            metaTheme.setAttribute('content', isDark ? '#181A1D' : '#F6F4EE');
        }
        document.querySelectorAll('[data-setting-theme]').forEach(function (el) {
            const active = el.getAttribute('data-setting-theme') === (isDark ? 'dark' : 'light');
            el.classList.toggle('is-active', active);
            el.setAttribute('aria-pressed', String(active));
        });
    }

    function applyColumns(cols) {
        const valid = ['auto', '1', '2', '3', '4'];
        const val = valid.indexOf(String(cols)) !== -1 ? String(cols) : 'auto';
        const grid = document.getElementById('plants-grid');
        if (grid) grid.setAttribute('data-cols', val);
        const mainWrap = document.getElementById('main-container');
        if (mainWrap) mainWrap.setAttribute('data-cols', val);

        document.querySelectorAll('[data-setting-cols]').forEach(function (el) {
            const active = el.getAttribute('data-setting-cols') === val;
            el.classList.toggle('is-active', active);
            el.setAttribute('aria-pressed', String(active));
        });
    }

    function applyDyslexia(enabled) {
        const on = enabled === true || enabled === '1';
        if (on) root.setAttribute('data-dyslexia', '1');
        else root.removeAttribute('data-dyslexia');

        document.querySelectorAll('[data-setting-dyslexia]').forEach(function (el) {
            const active = (el.getAttribute('data-setting-dyslexia') === '1') === on;
            el.classList.toggle('is-active', active);
            el.setAttribute('aria-pressed', String(active));
        });
    }

    function applyTextSize(size) {
        const valid = ['normal', 'large', 'xlarge'];
        const val = valid.indexOf(String(size)) !== -1 ? String(size) : 'normal';
        if (val === 'normal') root.removeAttribute('data-text-size');
        else root.setAttribute('data-text-size', val);

        document.querySelectorAll('[data-setting-text-size]').forEach(function (el) {
            const active = el.getAttribute('data-setting-text-size') === val;
            el.classList.toggle('is-active', active);
            el.setAttribute('aria-pressed', String(active));
        });
    }

    // Ladda sparade val vid start
    const savedTheme = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));
    applyColumns(localStorage.getItem(COLS_KEY) || 'auto');
    applyDyslexia(localStorage.getItem(DYSLEXIA_KEY) === '1');
    applyTextSize(localStorage.getItem(TEXT_SIZE_KEY) || 'normal');

    if (btnTheme) {
        btnTheme.addEventListener('click', function () {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            localStorage.setItem(THEME_KEY, next);
            applyTheme(next);
        });
    }

    document.querySelectorAll('[data-setting-theme]').forEach(function (el) {
        el.addEventListener('click', function () {
            const next = el.getAttribute('data-setting-theme');
            localStorage.setItem(THEME_KEY, next);
            applyTheme(next);
        });
    });

    document.querySelectorAll('[data-setting-cols]').forEach(function (el) {
        el.addEventListener('click', function () {
            const next = el.getAttribute('data-setting-cols');
            localStorage.setItem(COLS_KEY, next);
            applyColumns(next);
        });
    });

    document.querySelectorAll('[data-setting-dyslexia]').forEach(function (el) {
        el.addEventListener('click', function () {
            const next = el.getAttribute('data-setting-dyslexia');
            localStorage.setItem(DYSLEXIA_KEY, next);
            applyDyslexia(next === '1');
        });
    });

    document.querySelectorAll('[data-setting-text-size]').forEach(function (el) {
        el.addEventListener('click', function () {
            const next = el.getAttribute('data-setting-text-size');
            localStorage.setItem(TEXT_SIZE_KEY, next);
            applyTextSize(next);
        });
    });
})();
