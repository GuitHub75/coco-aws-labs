/**
 * copy-code.js — wraps <pre><code> blocks in a container with a copy button.
 * Detects the language from the class (`language-xyz`) and shows it.
 */
(function () {
  'use strict';

  function wrap(pre) {
    if (pre.closest('.code-block')) return;
    const code = pre.querySelector('code');
    if (!code) return;
    const lang = (Array.from(code.classList).find((c) => c.startsWith('language-')) || 'language-plain')
      .replace('language-', '');
    const container = document.createElement('div');
    container.className = 'code-block';
    container.innerHTML = `
      <div class="code-block__header">
        <span class="code-block__lang">${lang}</span>
        <button class="code-block__copy" type="button" aria-label="Copiar código">Copiar</button>
      </div>
    `;
    pre.parentNode.insertBefore(container, pre);
    container.appendChild(pre);

    const btn = container.querySelector('.code-block__copy');
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        btn.textContent = '¡Copiado!';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = 'Copiar'; btn.classList.remove('copied'); }, 1500);
      } catch (_) {
        btn.textContent = 'Error';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('pre').forEach(wrap);
  });
})();
