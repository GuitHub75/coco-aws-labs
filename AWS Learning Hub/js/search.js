/**
 * search.js — client-side fuzzy(ish) search over the static index.
 * Ranks results by weighted score across title/tags with token matching.
 */
(function () {
  'use strict';

  function normalize(s) {
    return (s || '').toString().toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  function tokenize(q) {
    return normalize(q).split(/\s+/).filter(Boolean);
  }

  function score(entry, tokens) {
    const t = normalize(entry.title);
    const g = normalize(entry.tags || '');
    let s = 0;
    tokens.forEach((tok) => {
      if (t === tok) s += 20;
      else if (t.startsWith(tok)) s += 12;
      else if (t.includes(tok)) s += 8;
      if (g.includes(tok)) s += 4;
    });
    return s;
  }

  function highlight(text, tokens) {
    let out = text;
    tokens.forEach((tok) => {
      if (!tok) return;
      const re = new RegExp('(' + tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  function relPrefix() {
    // If the current page is under /pages/, links from index need '../'
    return location.pathname.toLowerCase().includes('/pages/') ? '../' : '';
  }

  function render(results, tokens) {
    const box = document.querySelector('[data-search-results]');
    if (!box) return;
    if (!results.length) {
      box.innerHTML = '<div class="search-empty">Sin resultados. Probá con otro término.</div>';
      box.classList.add('is-open');
      return;
    }
    const prefix = relPrefix();
    box.innerHTML = results.slice(0, 10).map((r) => {
      const t = highlight(r.title, tokens);
      return `<a href="${prefix}${r.url}">
        <div>${t}</div>
        <div style="font-size: var(--fs-xs); color: var(--text-muted); margin-top: 2px;">${r.kind}</div>
      </a>`;
    }).join('');
    box.classList.add('is-open');
  }

  document.addEventListener('DOMContentLoaded', function () {
    const input = document.querySelector('[data-search-input]');
    const box   = document.querySelector('[data-search-results]');
    const index = window.AWS_LH_SEARCH_INDEX || [];
    if (!input || !box) return;

    let latest = 0;
    input.addEventListener('input', function () {
      const q = input.value.trim();
      const req = ++latest;
      if (q.length < 2) { box.classList.remove('is-open'); box.innerHTML = ''; return; }
      const tokens = tokenize(q);
      const results = index
        .map((e) => ({ e, s: score(e, tokens) }))
        .filter((r) => r.s > 0)
        .sort((a, b) => b.s - a.s)
        .map((r) => r.e);
      if (req !== latest) return;
      render(results, tokens);
    });

    input.addEventListener('focus', () => {
      if (input.value.trim().length >= 2 && box.innerHTML) box.classList.add('is-open');
    });

    document.addEventListener('click', (e) => {
      if (!box.contains(e.target) && e.target !== input) box.classList.remove('is-open');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== input) {
        e.preventDefault();
        input.focus();
      }
      if (e.key === 'Escape') { box.classList.remove('is-open'); input.blur(); }
    });
  });
})();
