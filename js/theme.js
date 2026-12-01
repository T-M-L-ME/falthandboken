(function () {
    'use strict';

    const STORAGE_KEY = 'falthandbok-nordic-theme';
    const root = document.documentElement;
    const btn = document.getElementById('btn-toggle-theme');
    const metaTheme = document.getElementById('meta-theme-color');

    function applyTheme(theme) {
        const isDark = theme === 'dark';
        root.setAttribute('data-theme', isDark ? 'dark' : 'light');
        if (btn) {
            btn.textContent = isDark ? '☀️' : '🌙';
            btn.setAttribute('aria-pressed', String(isDark));
            btn.title = isDark ? 'Byt till ljust pappersläge' : 'Byt till mörkt skifferläge';
        }
        if (metaTheme) {
            metaTheme.setAttribute('content', isDark ? '#181A1D' : '#F6F4EE');
        }
    }

    const saved = localStorage.getItem(STORAGE_KEY);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));

    if (btn) {
        btn.addEventListener('click', function () {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            localStorage.setItem(STORAGE_KEY, next);
            applyTheme(next);
        });
    }
})();
