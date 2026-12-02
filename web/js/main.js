// solOS: liga as peças da vitrine.
import { aplicarTextos, guardarLingua, linguaSalva } from './textos.js';

export const vitrine = { lingua: linguaSalva() };

function trocarLingua(lingua) {
  vitrine.lingua = lingua;
  guardarLingua(lingua);
  aplicarTextos(document, lingua);
  document.querySelectorAll('[data-lingua]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lingua === lingua)));
  window.dispatchEvent(new CustomEvent('solos:lingua', { detail: { lingua } }));
}

document.querySelectorAll('[data-lingua]').forEach((b) => b.addEventListener('click', () => trocarLingua(b.dataset.lingua)));
trocarLingua(vitrine.lingua);
