// solOS: a gaveta de apps (a grade do GNOME) com a busca em cima.
// Abre pelo sol da barra, pela tecla Super (ao soltar, como no GNOME) ou por
// Ctrl+Espaço, o atalho que sobra quando o sistema de quem visita fica com a
// Super. A grade entra com a mola da gota.
import { APPS } from './apps.js';
import { buscar } from './busca.js';
import { t } from './textos.js';
import { criarMola } from './mola.js';

export function montarGaveta(raiz, { vitrine, fluxo, abrirApp }) {
  const gaveta = raiz.querySelector('#gaveta');
  const grade = gaveta.querySelector('.gaveta-grade');
  const campo = gaveta.querySelector('#gaveta-busca');
  const nada = gaveta.querySelector('.gaveta-nada');
  let raf = 0;

  for (const app of APPS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'gaveta-app'; b.dataset.app = app.id;
    b.innerHTML = `<img src="${app.icone}" alt="" width="64" height="64" draggable="false"><span></span>`;
    b.addEventListener('click', () => { fecharGaveta(); abrirApp(app.id); });
    grade.append(b);
  }
  const rotular = () => grade.querySelectorAll('[data-app]').forEach((b) => { b.querySelector('span').textContent = t(APPS.find((a) => a.id === b.dataset.app).nome, vitrine.lingua); });
  rotular();
  window.addEventListener('solos:lingua', () => { rotular(); filtrar(); });

  function filtrar() {
    const ordem = buscar(campo.value, APPS, vitrine.lingua).map((a) => a.id);
    grade.querySelectorAll('[data-app]').forEach((b) => { const i = ordem.indexOf(b.dataset.app); b.hidden = i < 0; b.style.order = i; });
    nada.hidden = ordem.length > 0;
  }
  campo.addEventListener('input', filtrar);
  campo.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const primeiro = buscar(campo.value, APPS, vitrine.lingua)[0];
    if (primeiro) { fecharGaveta(); abrirApp(primeiro.id); }
  });

  function entrar() {
    cancelAnimationFrame(raf);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { grade.style.transform = ''; return; }
    const m = criarMola({ pos: 0.96 }); m.alvo = 1;
    let antes = performance.now();
    const quadro = (agora) => {
      const mexe = m.passo(Math.min(0.05, (agora - antes) / 1000)); antes = agora;
      grade.style.transform = `scale(${m.pos})`;
      if (mexe) raf = requestAnimationFrame(quadro); else grade.style.transform = '';
    };
    raf = requestAnimationFrame(quadro);
  }

  function abrirGaveta({ foco = 'grade' } = {}) {
    if (fluxo.estado !== 'desktop') return;
    campo.value = ''; filtrar();
    gaveta.setAttribute('data-aberta', '');
    entrar();
    if (foco === 'busca') campo.focus({ preventScroll: true });
  }
  function fecharGaveta() { gaveta.removeAttribute('data-aberta'); campo.blur(); }
  const aberta = () => gaveta.hasAttribute('data-aberta');

  gaveta.addEventListener('click', (e) => { if (e.target === gaveta || e.target === grade) fecharGaveta(); });

  // teclado: Super sozinha (ao soltar) alterna; Ctrl+Espaço abre na busca; Esc fecha
  let superSozinha = false;
  window.addEventListener('keydown', (e) => {
    if (fluxo.estado !== 'desktop') return;
    if (e.key === 'Meta' || e.key === 'OS') { superSozinha = true; return; }
    superSozinha = false;
    if (e.ctrlKey && e.code === 'Space') { e.preventDefault(); abrirGaveta({ foco: 'busca' }); return; }
    if (e.key === 'Escape' && aberta()) fecharGaveta();
  });
  window.addEventListener('keyup', (e) => {
    if ((e.key === 'Meta' || e.key === 'OS') && superSozinha && fluxo.estado === 'desktop') {
      superSozinha = false;
      if (aberta()) fecharGaveta(); else abrirGaveta({ foco: 'busca' });
    }
  });
  window.addEventListener('solos:estado', fecharGaveta);

  return { abrirGaveta, fecharGaveta };
}
