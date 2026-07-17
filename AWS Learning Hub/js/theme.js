/**
 * theme.js — dark/light mode toggle with localStorage persistence.
 * Applied early via inline script in <head> to avoid FOUC.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'awslh:theme';
  const root = document.documentElement;

  function getPreferred() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(theme === 'dark'));
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    });
  }

  function toggle() {
    const current = root.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
    // Re-render Mermaid diagrams on theme change (if present)
    if (window.mermaid && typeof window.mermaid.run === 'function') {
      requestAnimationFrame(() => {
        document.querySelectorAll('.mermaid').forEach((el) => {
          if (el.dataset.source) el.textContent = el.dataset.source;
          delete el.dataset.processed;
        });
        try { window.mermaid.run(); } catch (_) { /* noop */ }
      });
    }
  }

  // Apply preferred immediately (before DOM ready is fine here)
  applyTheme(getPreferred());

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', toggle);
    });
    // Respect system pref changes when user hasn't chosen explicitly
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem(STORAGE_KEY)) applyTheme(e.matches ? 'dark' : 'light');
    });
  });
})();
