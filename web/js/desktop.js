// solOS: o desktop. Barra (o sol à esquerda; estado e hora à direita), o
// papel com o sol, a dock, o menu de estado e o aviso de boas-vindas.
import { APPS } from './apps.js';
import { t } from './textos.js';
import { hora } from './entrada.js';

export function definirTema(tema) {
  const html = document.documentElement;
  if (tema === 'escuro') html.setAttribute('data-theme', 'dark'); else html.removeAttribute('data-theme');
  try { localStorage.setItem('solos.tema', tema); } catch {}
  document.querySelectorAll('[data-tema]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tema === tema)));
  window.dispatchEvent(new CustomEvent('solos:tema', { detail: { tema } }));
}
export const temaAtual = () => (document.documentElement.dataset.theme === 'dark' ? 'escuro' : 'claro');

export function montarDesktop(raiz, { fluxo, vitrine, abrirApp, abrirGaveta }) {
  const dock = raiz.querySelector('#dock');
  const menu = raiz.querySelector('#menu-estado');
  const botaoEstado = raiz.querySelector('#barra-estado');
  const aviso = raiz.querySelector('#aviso-ola');

  // dock
  for (const app of APPS.filter((a) => !a.foraDaDock)) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'dock-app'; b.dataset.app = app.id;
    b.innerHTML = `<img src="${app.icone}" alt="" width="48" height="48" draggable="false"><span class="dock-ponto"></span>`;
    b.addEventListener('click', () => abrirApp(app.id));
    dock.append(b);
  }
  const rotular = () => dock.querySelectorAll('[data-app]').forEach((b) => b.setAttribute('aria-label', t(APPS.find((a) => a.id === b.dataset.app).nome, vitrine.lingua)));
  rotular();
  window.addEventListener('solos:lingua', rotular);
  window.addEventListener('solos:janelas', (e) => dock.querySelectorAll('[data-app]').forEach((b) => b.toggleAttribute('data-aberto', e.detail.abertas.includes(b.dataset.app))));

  // barra
  raiz.querySelector('#barra-sol').addEventListener('click', () => abrirGaveta());
  const elHora = raiz.querySelector('#barra-hora');
  const relogio = () => { elHora.textContent = hora(new Date(), vitrine.lingua); };
  relogio(); setInterval(relogio, 15000); window.addEventListener('solos:lingua', relogio);

  // menu de estado
  const abrirMenu = (sim) => { menu.toggleAttribute('data-aberto', sim); botaoEstado.setAttribute('aria-expanded', String(sim)); };
  botaoEstado.addEventListener('click', (e) => { e.stopPropagation(); abrirMenu(!menu.hasAttribute('data-aberto')); });
  menu.addEventListener('click', (e) => e.stopPropagation());
  raiz.addEventListener('click', () => abrirMenu(false));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrirMenu(false); });
  menu.querySelectorAll('[data-tema]').forEach((b) => b.addEventListener('click', () => definirTema(b.dataset.tema)));
  menu.querySelectorAll('[data-acao]').forEach((b) => b.addEventListener('click', () => { abrirMenu(false); fluxo.ir(b.dataset.acao); }));
  definirTema(temaAtual());

  // aviso de boas-vindas, uma vez por entrada
  let avisoTimer = 0;
  window.addEventListener('solos:estado', (e) => {
    clearTimeout(avisoTimer);
    if (e.detail.estado !== 'desktop') { aviso.removeAttribute('data-aberto'); abrirMenu(false); return; }
    setTimeout(() => aviso.setAttribute('data-aberto', ''), 400);
    avisoTimer = setTimeout(() => aviso.removeAttribute('data-aberto'), 6400);
  });
}
