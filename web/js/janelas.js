// solOS: as janelas. No desenho do libadwaita, com os tokens da solOS:
// superfície opaca, raio 14, título centralizado, fechar à direita.
// Abrir: cresce de 0,96 em 200 ms; fechar: 150 ms. Arrasta pela barra de
// título com Pointer Events (mouse e dedo). Cada app tem uma janela só.
import { appPorId } from './apps.js';
import { t } from './textos.js';

const CENAS = {
  arquivos: () => import('./cenas/arquivos.js'),
  navegador: () => import('./cenas/navegador.js'),
  terminal: () => import('./cenas/terminal.js'),
  escritor: () => import('./cenas/escritor.js'),
  programas: () => import('./cenas/programas.js'),
  configuracoes: () => import('./cenas/configuracoes.js'),
  editor: () => import('./cenas/editor.js'),
};
const TAMANHO = { terminal: [640, 400], escritor: [620, 460], editor: [560, 420], navegador: [820, 520] };

export function montarJanelas(camada, { vitrine, definirTema }) {
  const abertas = new Map();      // id -> { el, x, y }
  let z = 10, cascata = 0;

  const avisar = () => window.dispatchEvent(new CustomEvent('solos:janelas', { detail: { abertas: [...abertas.keys()] } }));
  const escala = () => vitrine.escala || 1;
  const posicionar = (j) => { j.el.style.setProperty('--x', `${j.x}px`); j.el.style.setProperty('--y', `${j.y}px`); };
  const focar = (j) => { j.el.style.zIndex = ++z; abertas.forEach((o) => o.el.toggleAttribute('data-foco', o === j)); };

  async function preencher(id, j) {
    const app = appPorId(id);
    j.el.querySelector('.janela-nome').textContent = t(app.nome, vitrine.lingua);
    j.el.querySelector('[data-fechar]').setAttribute('aria-label', t('fechar', vitrine.lingua));
    const corpo = j.el.querySelector('.janela-corpo');
    const cena = await CENAS[app.cena]();
    corpo.replaceChildren();
    cena.montar(corpo, { t: (k) => t(k, vitrine.lingua), vitrine, definirTema });
  }

  function arrastavel(j) {
    const barra = j.el.querySelector('.janela-titulo');
    barra.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || e.button !== 0) return;
      e.preventDefault();
      barra.setPointerCapture(e.pointerId);
      j.el.classList.add('arrastando');
      const ini = { px: e.clientX, py: e.clientY, x: j.x, y: j.y };
      const mover = (ev) => { j.x = ini.x + (ev.clientX - ini.px) / escala(); j.y = Math.max(32, ini.y + (ev.clientY - ini.py) / escala()); posicionar(j); };
      const soltar = () => { j.el.classList.remove('arrastando'); barra.removeEventListener('pointermove', mover); barra.removeEventListener('pointerup', soltar); barra.removeEventListener('pointercancel', soltar); };
      barra.addEventListener('pointermove', mover);
      barra.addEventListener('pointerup', soltar);
      barra.addEventListener('pointercancel', soltar);
    });
  }

  function abrirJanela(id) {
    if (abertas.has(id)) { focar(abertas.get(id)); return abertas.get(id).el; }
    const [w, h] = TAMANHO[id] || [760, 480];
    const el = document.createElement('section');
    el.className = 'janela abrindo';
    el.dataset.app = id;
    el.style.width = `${w}px`; el.style.height = `${h}px`;
    el.innerHTML = `<header class="janela-titulo"><span class="janela-nome"></span><button type="button" class="janela-fechar" data-fechar><i class="sim sim-fechar"></i></button></header><div class="janela-corpo"></div>`;
    const j = { el, x: Math.round((1280 - w) / 2 - 120 + cascata * 36), y: 80 + cascata * 30 };
    cascata = (cascata + 1) % 6;
    posicionar(j);
    abertas.set(id, j);
    camada.append(el);
    el.addEventListener('pointerdown', () => focar(j));
    el.querySelector('[data-fechar]').addEventListener('click', () => fecharJanela(id));
    arrastavel(j);
    focar(j);
    preencher(id, j);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('abrindo')));
    avisar();
    return el;
  }

  function fecharJanela(id) {
    const j = abertas.get(id);
    if (!j) return;
    abertas.delete(id);
    j.el.classList.add('fechando');
    setTimeout(() => j.el.remove(), 160);
    avisar();
  }

  window.addEventListener('solos:lingua', () => abertas.forEach((j, id) => preencher(id, j)));
  window.addEventListener('solos:estado', (e) => { if (e.detail.estado !== 'desktop') [...abertas.keys()].forEach(fecharJanela); });

  return { abrirJanela, fecharJanela, janelasAbertas: () => [...abertas.keys()] };
}
