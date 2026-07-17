/**
 * sidebar.js — mobile drawer toggle + active link highlight + progress tracking.
 * Progress is derived from `data-page` attributes visited (stored in localStorage).
 */
(function () {
  'use strict';

  const PROGRESS_KEY = 'awslh:progress';

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || []; }
    catch { return []; }
  }

  function saveProgress(list) {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(list));
  }

  function markVisited(page) {
    if (!page) return;
    const list = loadProgress();
    if (!list.includes(page)) {
      list.push(page);
      saveProgress(list);
    }
  }

  function renderProgress() {
    const bar = document.querySelector('[data-progress-fill]');
    const label = document.querySelector('[data-progress-label]');
    if (!bar) return;
    const total = Number(bar.dataset.total || 20);
    const visited = loadProgress().length;
    const pct = Math.min(100, Math.round((visited / total) * 100));
    bar.style.width = pct + '%';
    if (label) label.textContent = `${visited}/${total} · ${pct}%`;
  }

  function highlightActive() {
    const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.sidebar__nav a').forEach((a) => {
      const href = (a.getAttribute('href') || '').toLowerCase();
      if (href.endsWith(path)) a.classList.add('is-active');
    });
  }

  function setupDrawer() {
    const sidebar = document.querySelector('.sidebar');
    const toggle  = document.querySelector('[data-menu-toggle]');
    if (!sidebar || !toggle) return;

    let backdrop = document.querySelector('.backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'backdrop';
      document.body.appendChild(backdrop);
    }
    const close = () => { sidebar.classList.remove('is-open'); backdrop.classList.remove('is-visible'); };
    const open  = () => { sidebar.classList.add('is-open');    backdrop.classList.add('is-visible'); };

    toggle.addEventListener('click', () => {
      sidebar.classList.contains('is-open') ? close() : open();
    });
    backdrop.addEventListener('click', close);
    sidebar.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupDrawer();
    highlightActive();
    const page = document.body.dataset.page;
    if (page && page.startsWith('module:')) markVisited(page);
    renderProgress();
  });
})();
