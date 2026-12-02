// solOS: liga as peças da vitrine.
import { aplicarTextos, guardarLingua, linguaSalva } from './textos.js';
import { criarFluxo } from './fluxo.js';
import { ligar, temWebGL2 } from './abertura.js';
import { montarEntrada } from './entrada.js';
import { montarDesktop, definirTema } from './desktop.js';
import { montarJanelas } from './janelas.js';
import { montarGaveta } from './gaveta.js';
import { montarEscala } from './escala.js';

export const vitrine = { lingua: linguaSalva(), escala: 1 };
montarEscala(document.getElementById('tela'), document.getElementById('virar'), vitrine);

function trocarLingua(lingua) {
  vitrine.lingua = lingua;
  guardarLingua(lingua);
  aplicarTextos(document, lingua);
  document.querySelectorAll('[data-lingua]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lingua === lingua)));
  window.dispatchEvent(new CustomEvent('solos:lingua', { detail: { lingua } }));
}
document.querySelectorAll('[data-lingua]').forEach((b) => b.addEventListener('click', () => trocarLingua(b.dataset.lingua)));
trocarLingua(vitrine.lingua);

// as telas seguem o fluxo
export const fluxo = criarFluxo((estado) => {
  document.querySelectorAll('#tela > .camada').forEach((c) => c.toggleAttribute('data-ativa', c.id === `tela-${estado}`));
  window.dispatchEvent(new CustomEvent('solos:estado', { detail: { estado } }));
});
vitrine.fluxo = fluxo;

document.getElementById('ligar').addEventListener('click', async () => {
  if (!fluxo.ir('ligar')) return;
  await ligar({
    movimentoReduzido: matchMedia('(prefers-reduced-motion: reduce)').matches,
    webgl2: temWebGL2(),
    tela: document.getElementById('tela-abertura'),
  });
  fluxo.ir('abertura-fim');
});

montarEntrada(document.getElementById('tela-entrada'), fluxo, vitrine);
montarDesktop(document.getElementById('tela-desktop'), {
  fluxo, vitrine,
  abrirApp: (id) => vitrine.abrirApp?.(id),
  abrirGaveta: () => vitrine.abrirGaveta?.(),
});

const janelas = montarJanelas(document.getElementById('janelas'), { vitrine, definirTema });
vitrine.abrirApp = janelas.abrirJanela;
vitrine.janelas = janelas;
const gaveta = montarGaveta(document.getElementById('tela-desktop'), { vitrine, fluxo, abrirApp: (id) => janelas.abrirJanela(id) });
vitrine.abrirGaveta = gaveta.abrirGaveta;
