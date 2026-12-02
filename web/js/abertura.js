// solOS: a abertura. O toque em "Ligar" é o único caminho até aqui, e é ele
// que destrava o áudio no navegador. Com WebGL2, toca a abertura de vidro do
// grbrands.com.br (vendor/glass-intro.js); sem ele, uma versão em CSS com o
// mesmo símbolo. Com movimento reduzido, não há abertura nem som.
const SOM = 'som/entrada.mp3';
const SOM_EM_MS = 2000;         // a marca assenta perto de 1,9 s de cena
const REDE_MS = 8000;           // se algo travar, a abertura sai sozinha

export function temWebGL2() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

// prepara o som dentro do gesto; tocar() nunca lança
function prepararSom() {
  const html = document.documentElement;
  let ctx, buffer;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    buffer = fetch(SOM)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((b) => ctx.decodeAudioData(b))
      .catch(() => { html.dataset.som = 'falhou'; return null; });
  } catch { html.dataset.som = 'falhou'; buffer = Promise.resolve(null); }
  return {
    tocar() {
      buffer.then((b) => {
        if (!b) return;
        const fonte = ctx.createBufferSource();
        fonte.buffer = b;
        fonte.connect(ctx.destination);
        fonte.start();
        html.dataset.som = 'tocou';
      }).catch(() => { html.dataset.som = 'falhou'; });
    },
  };
}

function aberturaDeVidro() {
  return new Promise((pronto) => {
    const html = document.documentElement;
    const box = document.createElement('div');
    box.id = 'glassIntro';
    box.className = 'glass-intro';
    box.setAttribute('aria-hidden', 'true');
    document.body.prepend(box);
    html.classList.add('is-intro');
    const rede = setTimeout(() => { html.classList.remove('is-intro'); box.remove(); pronto(); }, REDE_MS);
    window.addEventListener('grb:intro-saindo', () => { clearTimeout(rede); pronto(); }, { once: true });
    const s = document.createElement('script');
    s.src = 'vendor/glass-intro.js';      // cada <script> novo roda de novo, a cada ligar
    s.onerror = () => { clearTimeout(rede); html.classList.remove('is-intro'); box.remove(); pronto(); };
    document.body.append(s);
    s.addEventListener('load', () => s.remove());
  });
}

function aberturaEmCss(tela) {
  return new Promise((pronto) => {
    tela.classList.add('abrindo');
    setTimeout(() => { tela.classList.remove('abrindo'); pronto(); }, 1800);
  });
}

export async function ligar({ movimentoReduzido, webgl2, tela }) {
  const html = document.documentElement;
  delete html.dataset.som;
  if (movimentoReduzido) { html.dataset.abertura = 'nenhuma'; return; }
  const som = prepararSom();
  setTimeout(() => som.tocar(), webgl2 ? SOM_EM_MS : 900);
  if (webgl2) { html.dataset.abertura = 'vidro'; await aberturaDeVidro(); }
  else { html.dataset.abertura = 'css'; await aberturaEmCss(tela); }
}
