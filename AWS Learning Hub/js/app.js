/**
 * app.js — page-level entry point. Kicks off Prism highlighting after the DOM
 * (and any injected code blocks) are ready. Loaded after copy-code.js so that
 * the <pre> elements are already wrapped when highlighting runs.
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    // Re-run Prism after our copy-code wrapping (which moves nodes around).
    if (window.Prism && typeof window.Prism.highlightAll === 'function') {
      // Give the DOM a tick so wrappers land first.
      requestAnimationFrame(() => window.Prism.highlightAll());
    }

    // Smooth scroll for in-page anchors, respecting sticky topbar.
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href').slice(1);
        if (!id) return;
        const target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: 'smooth' });
        history.replaceState(null, '', '#' + id);
      });
    });

    // Add fade-in to main content on load
    const main = document.querySelector('.content');
    if (main) main.classList.add('fade-in');
  });
})();
