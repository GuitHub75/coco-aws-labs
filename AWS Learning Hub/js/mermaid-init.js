/**
 * mermaid-init.js — configures Mermaid with theme-aware settings.
 * Requires mermaid loaded before this script.
 */
(function () {
  'use strict';

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'default';
  }

  function initMermaid() {
    if (!window.mermaid) return;
    // Save original source for re-renders (theme swap)
    document.querySelectorAll('.mermaid').forEach((el) => {
      if (!el.dataset.source) el.dataset.source = el.textContent.trim();
    });
    window.mermaid.initialize({
      startOnLoad: false,
      theme: currentTheme(),
      securityLevel: 'loose',
      themeVariables: {
        primaryColor: '#ff9900',
        primaryTextColor: currentTheme() === 'dark' ? '#f2f4f7' : '#16191f',
        primaryBorderColor: '#ec7211',
        lineColor: currentTheme() === 'dark' ? '#8b95a3' : '#414d5c',
        fontFamily: 'Inter, sans-serif'
      },
      flowchart: { curve: 'basis', htmlLabels: true, useMaxWidth: true }
    });
    try { window.mermaid.run(); } catch (_) { /* noop */ }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMermaid);
  } else {
    initMermaid();
  }
})();
